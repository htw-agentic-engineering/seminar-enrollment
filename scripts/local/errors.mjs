// Fehlercodes des lokalen Durchlaufs (#92). Beschreibung für Menschen: docs/workflow/fehlercodes.md
export const CODES = {
  E1: 'Modell nicht erreichbar oder Limit erschöpft',
  E2: 'Schritt liefert kein brauchbares Ergebnis',
  E3: 'Erwartete Datei fehlt oder ist unvollständig',
  E4: 'Zugriff durch Regel blockiert',
  E5: 'Git oder GitHub schlägt fehl',
};

/** Fehler mit Code, Ursache und nächstem Schritt. */
export class RunError extends Error {
  constructor(code, cause, next) {
    super(cause);
    this.code = code;
    this.next = next;
  }
}

export const formatError = ({ code, message, next }) =>
  `\n${code} · ${CODES[code]}\n  Ursache: ${message}\n  Nächster Schritt: ${next}\n  Mehr dazu: docs/workflow/fehlercodes.md`;

const MODEL_PROBLEM = /max capacity|unavailable|usage limit|rate.?limit|too many requests|quota|timeout|timed out|APICallError|RetryError|Model ?Not ?Found|keine Antwort|\b(429|5\d\d)\b/i;

/** Bewertet einen OpenCode-Aufruf: null, wenn das Ergebnis gültig ist, sonst E1 oder E2. */
export function checkResult({ agent, text, cause, failed, toolError }) {
  if (!failed && text.trim()) return null;
  const reason = cause || (failed ? 'OpenCode ist mit einem Fehler abgebrochen.' : 'Der Agent hat keinen Text geliefert.');
  return MODEL_PROBLEM.test(reason)
    ? new RunError('E1', `${agent}: ${reason}`, '„wiederholen“ oder mit „stopp“ beenden und es später nochmal versuchen. Gespeichert wurde nichts. '
      + `Das Modell steht in .opencode/agents/${agent}.md.`)
    : new RunError('E2', `${agent}: ${reason}${toolError ? ` Davor: ${oneLine(toolError)}` : ''}`, '„wiederholen“. Kommt der Fehler wieder, mit „stopp“ beenden und den Verlauf ansehen. Gespeichert wurde nichts.');
}

const BLOCKED = /rule which prevents|implementer-guard|ist nicht erlaubt/i;
// Zugriffe, für die OpenCode nachfragen müsste (z. B. Ordner außerhalb des Repos): Es lehnt ab und beendet den Schritt.
const REJECTED = /rejected permission/i;
const oneLine = (text) => String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);

/** Zusatz hinter einer Werkzeug-Zeile: gewollt blockiert (E4) oder wirklich fehlgeschlagen. */
export function toolNote(error) {
  const text = oneLine(error);
  if (BLOCKED.test(text)) return ' (Hinweis E4: durch Regel blockiert, kein Abbruch)';
  if (REJECTED.test(text)) return ' (Hinweis E4: nicht vorgesehener Zugriff abgelehnt, der Schritt kann hier enden)';
  return ` (fehlgeschlagen: ${text || 'ohne Meldung'})`;
}

/**
 * Gibt die Plan-Übersicht frei: Eine User Story wird nur als Ganzes umgesetzt, deshalb gelten immer alle AK.
 * Hängt ein AK an einer offenen Frage, gibt es keine Freigabe (E3).
 */
export function approvePlanText(text, { file, by, at }) {
  const stop = (cause, next) => { throw new RunError('E3', cause, `Nicht freigegeben. ${next}`); };
  const aks = [...text.matchAll(/^- \[[ x]\] AK(\d+)/gm)].map((m) => m[1]);
  if (!aks.length) stop(`${file} hat keinen Abschnitt „Umfang dieses Durchlaufs“ mit AK-Kästchen.`, 'Mit „abgelehnt“ den test-writer bitten, ihn zu ergänzen.');
  const blocked = [...text.matchAll(/^\|\s*AK(\d+)\s*\|.*blockiert durch([^|]*)/gim)];
  if (blocked.length) {
    const list = blocked.map((m) => `AK${m[1]} (${m[2].trim()})`).join(', ');
    stop(`Die User Story ist noch nicht bereit. Offene Fragen blockieren: ${list}.`,
      'Eine User Story wird nur als Ganzes umgesetzt. Mit „klären“ beantworten oder mit „stopp“ beenden und zuerst klären.');
  }
  return text.replace(/^- \[ \] AK/gm, '- [x] AK').replace(/^Status:.*$/m, `Status: freigegeben von ${by} am ${at}, alle ${aks.length} AK`);
}

/** Zerlegt die Antwort des Abschluss-Agenten in Titel und Text. Kein Ersatztitel: Unvollständiges ist E2. */
export function parsePr(text) {
  const bad = (cause) => { throw new RunError('E2', `PR-Text: ${cause}`, 'Nochmal „fertig“ eingeben. Es wurde kein PR-Text geschrieben.'); };
  const match = /^TITEL:[ \t]*(.*)$/m.exec(text) ?? bad('Die Zeile „TITEL: …“ fehlt.');
  const title = match[1].trim().replaceAll('"', "'");
  if (!/^(feat|fix|test|docs|chore|refactor|ci)(\(.+\))?: .+/.test(title)) bad(`Der Titel „${title}“ folgt nicht Conventional Commits.`);
  const body = text.slice(match.index + match[0].length).replace(/^---[ \t]*$/m, '').trim();
  return { title, body: body || bad('Die Beschreibung ist leer.') };
}

/** Passender Befehl zu einer Fehlermeldung von gh oder git. */
export function fixCommand(message, command) {
  if (/scope|read:project|projectV2|ProjectV2|Could not resolve to a Project/i.test(message)) return 'gh auth refresh -s project (hilft das nicht, fehlt der Zugriff auf das Board)';
  if (/gh auth login|not logged|HTTP 401|Bad credentials/i.test(message)) return 'gh auth login';
  return command;
}
