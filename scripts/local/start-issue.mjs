#!/usr/bin/env node
// Führt ein Issue Schritt für Schritt mit den Agenten durch, alles im Terminal.
//
//   npm run start-issue -- 25             startet oder setzt fort
//   npm run start-issue -- 25 umsetzung   springt zu einem Schritt zurück
//
// Nach jedem Schritt antwortest du mit:
//   freigegeben           → der nächste Agent startet. Eine User Story wird nur als Ganzes umgesetzt:
//                           Hängt ein AK an einer offenen Frage, lässt sich der Testfall-Plan nicht freigeben
//   klären                → nur beim Testfall-Plan: offene Fragen im Dialog beantworten
//   abgelehnt             → du schreibst dem aktuellen Agenten, was er ändern soll
//   an <agent>: <text>    → geht an einen früheren Agenten, z. B. „an test-writer: AK2-G1 anders“
//   verlauf               → zeigt alles, was bisher passiert ist
//   stopp                 → später mit demselben Befehl weitermachen
//
// Am Schluss liest der Agent „abschluss“ den kompletten Verlauf, sucht Konflikte zwischen den Agenten
// und gleicht jedes AK mit der User Story ab. Du fragst ihn so lange, wie du willst. Änderungswünsche
// leitet er an den betroffenen Agenten weiter, wenn du zustimmst. Mit „fertig“ bekommst du PR-Text,
// Commit-Nachricht und Befehle. Committen, pushen und den PR anlegen macht ein Mensch.
//
// Prüfungen macht das Skript nicht: Tests und Typprüfung laufen in ci.yml bei jedem PR.
// Stand und Verlauf liegen in .agent-run/ (nicht im Repo). Fehlercodes E1 bis E5: docs/workflow/fehlercodes.md
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { gh, setStatus, STATUS } from './board.mjs';
import { approvePlanText, fixCommand, formatError, parsePr, RunError } from './errors.mjs';
import { opencodeArgs } from './opencode-args.mjs';
import { runOpencode } from './opencode-run.mjs';

const STEPS = [
  { id: 'testplan', name: 'Testfall-Plan', agent: 'test-writer', command: 'test-plan' },
  { id: 'tests', name: 'Tests', agent: 'test-writer', command: 'test-write' },
  { id: 'plan', name: 'Umsetzungsplan', agent: 'implementer', command: 'implement' },
  { id: 'umsetzung', name: 'Umsetzung', agent: 'implementer', session: 'plan',
    message: 'Der Umsetzungsplan ist von einem Menschen freigegeben. Setze ihn jetzt um (Schritt 3 bis 5).' },
  { id: 'review', name: 'Review', agent: 'reviewer', command: 'review' }, // ruft review-check selbst auf
  { id: 'abschluss', name: 'Abschluss', agent: 'abschluss' },
];

// Jeder nicht abgefangene Fehler mit Code endet hier lesbar statt mit einem Stacktrace.
process.on('uncaughtException', (error) => exit(error instanceof RunError ? formatError(error) : error.stack));

const [N, jumpTo] = process.argv.slice(2);
if (!/^\d+$/.test(N ?? '')) exit('Aufruf: npm run start-issue -- <Issue-Nummer> [Schritt]');
const PLAN = `docs/plans/issue-${N}-testfaelle.md`;
const PLAN_FULL = `docs/plans/issue-${N}-testfaelle_ausfuehrlich.md`;
const REVIEWS = `docs/reviews/issue-${N}`;
const REPORT = `docs/plans/issue-${N}-umsetzung.md`;
const DIR = '.agent-run';
const STATE = join(DIR, `issue-${N}.json`);
const LOG = join(DIR, `issue-${N}-verlauf.md`);
const BRANCH = `feat/issue-${N}`;
const RESUME = `npm run start-issue -- ${N}`;
function git(...args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (error) {
    const command = `git ${args.join(' ')}`;
    throw new RunError('E5', `${command}: ${String(error.stderr || error.message).trim()}`, `Meldung beheben, „${command}“ selbst ausführen, dann: ${RESUME}`);
  }
}
const me = git('config', 'user.name');
const today = new Date().toLocaleDateString('de-DE');
const rl = createInterface({ input: process.stdin, output: process.stdout });

function exit(text) {
  console.error(text);
  process.exit(1);
}
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 2));
const log = (text) => appendFileSync(LOG, `${text}\n`);
const ask = async (q) => (await rl.question(q)).trim();
const yes = async (q) => (await ask(`${q} (ja/nein) `)).toLowerCase() === 'ja';
/** Setzt den Board-Status. Schlägt das fehl, steht E5 mit dem Befehl zur Behebung im Terminal. */
function tryBoard(status) {
  try {
    setStatus(N, status);
    return true;
  } catch (error) {
    console.log(formatError(new RunError('E5', `Board nicht aktualisiert: ${error.message.split('\n')[0]}`,
      `${fixCommand(error.message, 'gh auth status')}. Karte #${N} sonst von Hand auf „${status}“ schieben.`)));
    return false;
  }
}

// --- Stand laden oder neu anlegen --------------------------------------------------------------
mkdirSync(DIR, { recursive: true });
const state = existsSync(STATE)
  ? JSON.parse(readFileSync(STATE, 'utf8'))
  : { issue: Number(N), step: 0, sessions: {}, results: {}, approvals: [] };

if (!existsSync(STATE)) {
  const branch = git('branch', '--show-current');
  if (branch === 'main') {
    git('pull', '--ff-only');
    const exists = git('branch', '--list', BRANCH) !== '';
    git('switch', ...(exists ? [BRANCH] : ['-c', BRANCH]));
  } else if (branch !== BRANCH && !(await yes(`Du bist auf ${branch}, nicht auf ${BRANCH}. Hier arbeiten?`))) {
    exit('Abgebrochen. Wechsle auf main oder den Branch des Issues und starte neu.');
  }
  try { gh(['issue', 'edit', N, '--add-assignee', '@me']); } catch { /* schon zugewiesen oder offline */ }
  if (!tryBoard(STATUS.working) && !(await yes('Ohne Board weitermachen?'))) exit(`Gestoppt. Nach der Behebung: ${RESUME}`);
  log(`# Verlauf zu #${N}\n\nGestartet von ${me} am ${today} auf ${git('branch', '--show-current')}.`);
  save();
}

if (jumpTo) {
  const index = STEPS.findIndex((s) => s.id === jumpTo);
  if (index < 0) exit(`Unbekannter Schritt „${jumpTo}“. Möglich: ${STEPS.map((s) => s.id).join(', ')}`);
  const later = STEPS.slice(index);
  for (const s of later.slice(1)) delete state.results[s.id];
  state.approvals = state.approvals.filter((a) => !later.some((s) => s.name === a.step));
  state.step = index;
  // Zurück beim Testfall-Plan gilt die alte Freigabe nicht mehr, sonst lehnt /test-clarify ab.
  if (jumpTo === 'testplan' && existsSync(PLAN)) writeFileSync(PLAN, readFileSync(PLAN, 'utf8').replace(/^Status: freigegeben.*$/m, 'Status: Entwurf'));
  log(`\n> Zurück zu „${STEPS[index].name}“ (${me}).`);
  save();
}

// --- OpenCode aufrufen, lesbar ausgeben und alles mitschreiben -------------------------------------
function opencodeBin() {
  if (process.env.OPENCODE_BIN) return process.env.OPENCODE_BIN;
  if (process.platform !== 'win32') return 'opencode';
  let shim;
  try {
    shim = execFileSync('where', ['opencode.cmd'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split(/\r?\n/)[0].trim();
  } catch {
    throw new RunError('E3', 'opencode.cmd wurde nicht gefunden.', `npm install -g opencode-ai@1.19.6, dann: ${RESUME}`);
  }
  return join(dirname(shim), 'node_modules', 'opencode-ai', 'bin', 'opencode.exe');
}

/** Ruft einen Agenten auf. Bei E1 oder E2 wird nichts gespeichert, der Mensch wiederholt oder stoppt. */
async function opencode({ agent, command, session, message, files = [], label, human }) {
  const args = opencodeArgs({ agent, command, session, title: `#${N} ${label}`, message, files });
  const print = (line) => { console.log(line); log(line); };
  for (;;) {
    log(`\n## ${new Date().toLocaleTimeString('de-DE')} · ${label} · ${agent}${command ? ` · /${command}` : ''}`);
    if (human) log(`\n**${me}:** ${human}`);
    try {
      return await runOpencode({ bin: opencodeBin(), args, agent, session, print });
    } catch (error) {
      if (!(error instanceof RunError)) throw error;
      print(formatError(error));
      if (!['E1', 'E2'].includes(error.code)) process.exit(1);
      let word;
      do word = (await ask('\nwiederholen / stopp: ')).toLowerCase(); while (!['wiederholen', 'stopp'].includes(word));
      if (word === 'stopp') stop();
    }
  }
}

function stop() {
  console.log(`Gespeichert. Weiter mit: ${RESUME}`);
  process.exit(0);
}

// --- Eingaben je Schritt -----------------------------------------------------------------------------
/** Die neuesten zwei Berichte: das letzte Review und seine Nachprüfung. */
function reviewReports() {
  if (!existsSync(REVIEWS)) return [];
  return readdirSync(REVIEWS).filter((f) => f.endsWith('.md')).map((f) => `${REVIEWS}/${f}`)
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs).slice(0, 2);
}

function input(step) {
  if (step.id === 'abschluss') {
    let issue;
    try {
      issue = gh(['issue', 'view', N, '--json', 'title,body', '--jq', '"# " + .title + "\n\n" + .body']);
    } catch (error) {
      throw new RunError('E5', `Issue #${N} nicht lesbar: ${error.message}`, `${fixCommand(error.message, 'gh auth status')}, dann: ${RESUME}`);
    }
    return {
      files: [LOG, PLAN, PLAN_FULL, join(DIR, `issue-${N}-umsetzung.md`), ...reviewReports()].filter(existsSync),
      message: [
        `User Story #${N} (Issue-Text):\n\n${issue}`,
        `Geänderte Dateien:\n${git('status', '--short', '-uall')}`,
        `Freigaben bisher:\n${state.approvals.map((a) => `- ${a.step}: ${a.by}, ${a.at}`).join('\n') || '- keine'}`,
        'Im Anhang: der komplette Verlauf aller Agenten, der Testfall-Plan, der Umsetzungsbericht und die letzten Review-Berichte.',
        'Erstelle jetzt den Rückblick.',
      ].join('\n\n'),
    };
  }
  return { message: step.message ?? N };
}

// --- Agenten wechseln --------------------------------------------------------------------------------
/** Letzte Sitzung eines Agenten, z. B. implementer → Sitzung aus „Umsetzung“. */
function sessionOf(agent) {
  const step = [...STEPS].reverse().find((s) => s.agent === agent && state.sessions[s.id]);
  return step && { step, id: state.sessions[step.id] };
}

async function sendTo(agent, text) {
  const target = sessionOf(agent);
  if (!target) {
    console.log(`Mit „${agent}“ gibt es noch keine Sitzung. Möglich: ${[...new Set(STEPS.filter((s) => state.sessions[s.id]).map((s) => s.agent))].join(', ')}`);
    return null;
  }
  console.log(`\n--- an ${agent} (${target.step.name}) ---`);
  return opencode({ agent, session: target.id, message: text, label: `Nachfrage an ${agent}`, human: text });
}

const TO_AGENT = /^an\s+([\w-]+)\s*:\s*([\s\S]+)$/i;

// --- Was nach einer Freigabe passiert ----------------------------------------------------------------
async function afterApproval(step) {
  if (step.id === 'testplan') approvePlan();
  if (step.id === 'umsetzung') {
    const moved = join(DIR, `issue-${N}-umsetzung.md`); // liegt nach einem Rücksprung schon hier
    if (existsSync(REPORT)) renameSync(REPORT, moved);
    else if (!existsSync(moved)) throw missing(REPORT, step.agent);
  }
}

const missing = (file, agent) =>
  new RunError('E3', `${file} fehlt.`, `Nicht freigegeben. Mit „abgelehnt“ den ${agent} bitten, die Datei anzulegen.`);

function approvePlan() {
  for (const file of [PLAN, PLAN_FULL]) if (!existsSync(file)) throw missing(file, 'test-writer');
  writeFileSync(PLAN, approvePlanText(readFileSync(PLAN, 'utf8'), { file: PLAN, by: me, at: today }));
  log(`\n> Umfang: alle AK der User Story (${me}).`);
}

// --- Schritte bis zum Review -------------------------------------------------------------------------
const NEEDS_PLAN = ['tests', 'plan', 'umsetzung'];

async function runStep(step) {
  for (const file of NEEDS_PLAN.includes(step.id) ? [PLAN, PLAN_FULL] : []) {
    if (!existsSync(file)) throw new RunError('E3', `${file} fehlt.`, `${RESUME} testplan`);
  }
  const session = step.session ? state.sessions[step.session] : undefined;
  const result = await opencode({ agent: step.agent, command: step.command, session, label: step.name, ...input(step) });
  state.sessions[step.id] = result.id;
  state.results[step.id] = result.text;
  save();
  return result;
}

/** Offene Fragen zum Testfall-Plan im Dialog klären (/test-clarify), in der Sitzung des test-writer. */
async function clarify(step) {
  const talk = (args) => opencode({ agent: step.agent, session: state.sessions[step.id], label: 'Fragen klären', ...args });
  await talk({ command: 'test-clarify', message: N });
  for (;;) {
    const text = await ask('\nDeine Antworten, z. B. „Q1: …; Q2: Rückfrage: …; Q3: später“, am Ende „fertig“: ');
    if (!text) continue;
    const result = await talk({ message: text, human: text });
    if (text.toLowerCase() !== 'fertig') continue;
    state.results[step.id] = result.text;
    save();
    return;
  }
}

let shown = false; // Ausgabe dieses Schritts steht schon im Terminal
while (state.step < STEPS.length - 1) {
  const step = STEPS[state.step];
  const next = STEPS[state.step + 1];

  if (!shown) {
    console.log(`\n=== #${N} · ${step.name} (${step.agent}) ===`);
    if (!state.results[step.id]?.trim()) await runStep(step);
    else console.log(`\n${state.results[step.id]}`);
    shown = true;
  }

  console.log(`\nNächster Schritt: ${next.name} (${next.agent})`);
  const answer = await ask(`freigegeben / ${step.id === 'testplan' ? 'klären / ' : ''}abgelehnt / an <agent>: … / verlauf / stopp: `);
  const word = answer.toLowerCase();
  if (word === 'freigegeben') {
    try {
      await afterApproval(step);
    } catch (error) {
      if (error.code !== 'E3') throw error;
      console.log(formatError(error));
      continue;
    }
    state.approvals.push({ step: step.name, by: me, at: today });
    log(`\n> Freigegeben: ${step.name} (${me}, ${today}).`);
    state.step += 1;
    shown = false;
    save();
  } else if (word === 'klären' && step.id === 'testplan') {
    await clarify(step);
  } else if (word === 'abgelehnt') {
    const text = await ask(`Deine Nachricht an ${step.agent}: `);
    if (!text) continue;
    log(`\n> Abgelehnt: ${step.name} (${me}).`);
    const result = await opencode({ agent: step.agent, session: state.sessions[step.id], message: text, label: `${step.name}, Änderung`, human: text });
    state.results[step.id] = result.text;
    save();
  } else if (TO_AGENT.test(answer)) {
    const [, agent, text] = answer.match(TO_AGENT);
    await sendTo(agent, text);
  } else if (word === 'verlauf') {
    console.log(readFileSync(LOG, 'utf8'));
  } else if (word === 'stopp') {
    stop();
  }
}

// --- Abschluss: nachhaken, weiterleiten, PR vorbereiten ----------------------------------------------
if (state.step >= STEPS.length) {
  console.log(`#${N} ist abgeschlossen. PR-Text: ${join(DIR, `issue-${N}-pr.md`)}. Nochmal nachhaken: npm run start-issue -- ${N} abschluss`);
  process.exit(0);
}
const FINAL = STEPS.at(-1);
console.log(`\n=== #${N} · Abschluss (abschluss) ===`);
if (!state.results.abschluss?.trim()) await runStep(FINAL);
else console.log(`\n${state.results.abschluss}`);

/** Der Abschluss-Agent schlägt Weitergaben so vor: „WEITERGEBEN an implementer: …“. */
async function offerHandoffs(text) {
  for (const [, agent, task] of text.matchAll(/^WEITERGEBEN an ([\w-]+):\s*(.+)$/gm)) {
    if (!(await yes(`\nAn ${agent} weitergeben: „${task.trim()}“?`))) continue;
    const result = await sendTo(agent, task.trim());
    if (result) await tellFinal(`${agent} hat den Auftrag bearbeitet. Seine Antwort:\n\n${result.text}`);
  }
}

async function tellFinal(text, human) {
  const result = await opencode({ agent: 'abschluss', session: state.sessions.abschluss, message: text, label: 'Abschluss', human });
  state.results.abschluss = result.text;
  save();
  await offerHandoffs(result.text);
}

const GUIDE = `
──────────────────────────────────────────────────────────────────────────────
So geht es weiter: nachfragen und ändern
──────────────────────────────────────────────────────────────────────────────
Der Abschluss-Agent kennt den kompletten Verlauf aller Agenten und die User Story.
Der Verlauf steht auch in ${LOG}.

1. Nachfragen: einfach eine Frage tippen, z. B.
     Wie ist AK2 umgesetzt?
     Warum weicht der Code vom Umsetzungsplan ab?
     Welche Tests prüfen den Grenzfall mit null Wünschen?
   Er antwortet mit Fundstellen (Datei, Funktion, Testfall-ID).

2. Ändern lassen: sag, was anders sein soll, z. B.
     AK2 soll auch einen leeren Drittwunsch erlauben.
   Er nennt den betroffenen Agenten und schlägt einen Auftrag vor.
   Du bestätigst mit „ja“, dann arbeitet dieser Agent in seiner Sitzung.
   Danach prüft der Abschluss-Agent, ob damit alles passt.

3. Direkt an einen Agenten:
     an test-writer: <text>    Testfall-Plan und Tests
     an implementer: <text>    Code in src/
     an reviewer: <text>       Review-Funde erklären
   Die ausführlichen Review-Berichte stehen in ${REVIEWS}/.

4. Weitere Befehle:
     review    Review mit Nachprüfung neu laufen lassen, z. B. nach Code-Änderungen
     verlauf   alles zeigen, was bisher passiert ist
     hilfe     diese Anleitung nochmal zeigen
     fertig    PR-Text, Commit-Nachricht und Befehle ausgeben (committen und pushen machst du)
     stopp     später weitermachen mit: npm run start-issue -- ${N}
──────────────────────────────────────────────────────────────────────────────`;

await offerHandoffs(state.results.abschluss);
console.log(GUIDE);

for (;;) {
  const answer = await ask('\n(Frage, Änderungswunsch, an <agent>: …, review, verlauf, hilfe, fertig, stopp)\n> ');
  const word = answer.toLowerCase();
  if (!answer) continue;
  if (word === 'hilfe') {
    console.log(GUIDE);
    continue;
  }
  if (word === 'stopp') stop();
  if (word === 'verlauf') {
    console.log(readFileSync(LOG, 'utf8'));
  } else if (word === 'review') {
    const step = STEPS.find((s) => s.id === 'review');
    console.log(`\n--- ${step.name} (${step.agent}) ---`);
    await runStep(step);
    await tellFinal(`Das Review ist neu gelaufen. Ergebnis:\n\n${state.results.review}\n\nAusführliche Berichte: ${reviewReports().join(', ') || 'keine'}`);
  } else if (TO_AGENT.test(answer)) {
    const [, agent, text] = answer.match(TO_AGENT);
    const result = await sendTo(agent, text);
    if (result) await tellFinal(`Der Mensch hat ${agent} direkt geschrieben: „${text}“. Antwort von ${agent}:\n\n${result.text}`);
  } else if (word === 'fertig') {
    if (await finish()) break;
  } else {
    await tellFinal(answer, answer);
  }
}
rl.close();

/** Gibt false zurück, wenn noch ein AK fehlt oder der PR-Text unvollständig ist (E2). Dann bleibt der Abschluss offen. */
async function finish() {
  if (!(await yes(`\nSind alle AK von #${N} umgesetzt, und hast du die AK mit „Mensch prüft“ selbst geprüft?`))) {
    console.log('Eine User Story wird nur als Ganzes abgeschlossen. Lass das Fehlende hier ändern oder beende mit „stopp“.');
    return false;
  }
  const pr = await opencode({ agent: 'abschluss', session: state.sessions.abschluss,
    message: 'Schreibe jetzt die PR-Beschreibung im festgelegten Aufbau (TITEL-Zeile, ---, Text).', label: 'PR-Text' });
  let parsed;
  try {
    parsed = parsePr(pr.text);
  } catch (error) {
    console.log(formatError(error));
    return false;
  }
  const { title, body } = parsed;
  const ref = `Closes #${N}`;
  const approvals = [...state.approvals, { step: 'Abschluss', by: me, at: today }]
    .map((a) => `- ${a.step}: ${a.by}, ${a.at}`).join('\n');
  const bodyFile = join(DIR, `issue-${N}-pr.md`);
  writeFileSync(bodyFile, `${body}\n\n## Freigaben\n${approvals}\n\n${ref}\n`);
  state.step = STEPS.length;
  save();
  log(`\n> Abschluss: PR-Text in ${bodyFile} (${me}, ${today}).`);
  tryBoard(STATUS.ready);

  console.log(`
PR-Text: ${bodyFile}
Verlauf: ${LOG}

Geänderte Dateien:
${git('status', '--short', '-uall')}

Commit-Nachricht: ${title}

Befehle, wenn alles passt:
  git add -A
  git commit -m "${title}" -m "${ref}"
  git push -u origin ${BRANCH}
  gh pr create --base main --title "${title}" --body-file ${bodyFile}

Noch etwas nachfragen oder ändern, auch nach „fertig“:
  npm run start-issue -- ${N} abschluss
`);
  return true;
}
