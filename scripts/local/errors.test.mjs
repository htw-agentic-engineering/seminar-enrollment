// Tests für die Fehlercodes des Startskripts (#92). Ausführen: node --test scripts/local/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approvePlanText, checkResult, fixCommand, formatError, parsePr, RunError, toolNote } from './errors.mjs';

const check = (over) => checkResult({ agent: 'implementer', text: '', cause: '', failed: false, ...over });

test('E1: Modellfehler aus echten Läufen werden erkannt', () => {
  for (const cause of [
    "AI_APICallError: All instances of service 'glm-5.3' are at max capacity. Try again later.",
    'AI_APICallError: SAIA gateways unavailable (saia.gwdg.de: first-chunk timeout)',
    'AI_RetryError: Failed after 3 attempts. Last error: Free usage limit reached.',
    'ProviderModelNotFoundError: Model not found: saia/gibt-es-nicht.',
  ]) assert.equal(check({ cause, failed: true }).code, 'E1', cause);
});

test('E2: leeres, nur aus Leerzeichen bestehendes oder abgebrochenes Ergebnis ist ungültig', () => {
  assert.equal(check({}).code, 'E2');
  assert.equal(check({ text: ' \n ' }).code, 'E2');
  assert.equal(check({ text: 'halbe Antwort', failed: true }).code, 'E2');
});

test('ein Text ohne Fehler ist gültig', () => assert.equal(check({ text: 'Fertig.' }), null));

test('jede Meldung nennt Code, Ursache und nächsten Schritt', () => {
  const text = formatError(new RunError('E3', 'plan.md fehlt.', 'Datei anlegen.'));
  assert.match(text, /E3 · Erwartete Datei fehlt/);
  assert.match(text, /Ursache: plan\.md fehlt\./);
  assert.match(text, /Nächster Schritt: Datei anlegen\./);
});

test('E4: blockierte Zugriffe sind ein Hinweis, echte Fehler nennen ihre Meldung', () => {
  assert.match(toolNote('The user has specified a rule which prevents you from using this specific tool call.'), /Hinweis E4/);
  assert.match(toolNote('[implementer-guard] Shell-Befehl "ls" ist nicht erlaubt.'), /Hinweis E4/);
  assert.match(toolNote('The user rejected permission to use this specific tool call.'), /Hinweis E4.*kann hier enden/);
  assert.match(toolNote('File not found: a.ts'), /fehlgeschlagen: File not found: a\.ts/);
});

test('E5: zur fehlenden Board-Berechtigung gibt es den passenden Befehl', () => {
  assert.match(fixCommand("your authentication token is missing required scopes [read:project]", 'x'), /gh auth refresh -s project/);
  assert.match(fixCommand('Could not resolve to a ProjectV2 with the number 2.', 'x'), /gh auth refresh -s project/);
  assert.equal(fixCommand('HTTP 401: Bad credentials', 'x'), 'gh auth login');
  assert.equal(fixCommand('etwas anderes', 'gh auth status'), 'gh auth status');
});

const plan = (ak2) => `Status: Entwurf\n\n| AK1 | a | Domain | testbar | 2 |\n| AK2 | b | Oberfläche | ${ak2} | 0 |\n\n## Umfang dieses Durchlaufs\n- [ ] AK1\n- [ ] AK2\n`;
const approval = { file: 'plan.md', by: 'Sim', at: '18.12.2026' };

test('Freigabe gilt immer für alle AK der User Story, auch für „Mensch prüft“', () => {
  const text = approvePlanText(plan('Mensch prüft'), approval);
  assert.match(text, /^Status: freigegeben von Sim am 18\.12\.2026, alle 2 AK$/m);
  assert.match(text, /- \[x\] AK1\n- \[x\] AK2/);
});

test('E3: keine Freigabe, solange ein AK an einer offenen Frage hängt oder der Umfang fehlt', () => {
  assert.throws(() => approvePlanText(plan('blockiert durch Q1, Q3'), approval), (e) => e.code === 'E3' && e.message.includes('AK2 (Q1, Q3)') && e.next.includes('klären'));
  assert.throws(() => approvePlanText('Status: Entwurf', approval), (e) => e.code === 'E3' && e.message.includes('plan.md'));
});

test('PR-Text wird in Titel und Beschreibung zerlegt', () => {
  assert.deepEqual(parsePr('TITEL: feat: add "choice"\n---\n## Umgesetzt\n- AK1'), { title: "feat: add 'choice'", body: '## Umgesetzt\n- AK1' });
});

test('PR-Text: Abbruch mit E2 statt Ersatztitel oder leerer Beschreibung', () => {
  for (const text of ['Hier ist der Text', 'TITEL: Neue Funktion\n---\nText', 'TITEL: feat: add x\n---\n', 'TITEL:\n---\nText']) {
    assert.throws(() => parsePr(text), (e) => e instanceof RunError && e.code === 'E2', text);
  }
});
