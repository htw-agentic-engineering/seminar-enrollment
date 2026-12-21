// Startet OpenCode, gibt die Ereignisse lesbar weiter und erkennt, wenn kein brauchbares Ergebnis kommt (#92).
import { spawn } from 'node:child_process';
import { checkResult, RunError, toolNote } from './errors.mjs';

const MINUTE = 60_000;

/**
 * Liefert { id, text } oder wirft E1, E2 bzw. E3.
 * silenceMs: so lange darf gar nichts kommen. Ein echter, erfolgreicher Schritt war schon 8 Minuten still.
 * errorMs: so lange darf es nach einem gemeldeten Modellfehler ohne Fortschritt dauern (OpenCode versucht es selbst erneut).
 */
export function runOpencode({ bin, args, agent, session, print, silenceMs = 12 * MINUTE, errorMs = 3 * MINUTE }) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let id = session;
    let text = '';
    let cause = '';
    let toolError;
    let failed = false;
    let retrying = false;
    let done = false;
    let timer;

    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      const error = checkResult({ agent, text, cause, failed, toolError });
      if (error) reject(error);
      else resolve({ id, text });
    };
    const wait = (ms, reason) => {
      clearTimeout(timer);
      if (done) return;
      timer = setTimeout(() => {
        failed = true;
        cause = reason();
        child.kill();
        finish();
      }, ms);
    };
    const minutes = (ms) => `${Math.round(ms / MINUTE)} Minuten`;
    const progress = () => {
      cause = '';
      retrying = false;
      wait(silenceMs, () => `Seit ${minutes(silenceMs)} keine Antwort.`);
    };
    progress();

    onLines(child.stdout, (raw) => {
      let event;
      try { event = JSON.parse(raw); } catch { return; }
      id ??= event.sessionID;
      const part = event.part ?? {};
      if (event.type === 'error') {
        failed = true;
        cause ||= event.error?.data?.message ?? event.error?.name ?? 'Unbekannter Fehler';
        return;
      }
      progress();
      if (event.type === 'text' && part.text) {
        text = part.text;
        print(`\n${part.text}`);
      } else if (event.type === 'tool_use') {
        toolError = part.state?.status === 'error' ? part.state.error : undefined;
        const what = part.state?.input?.command ?? part.state?.title ?? part.state?.input?.filePath ?? '';
        print(`  · ${part.tool} ${what}${part.state?.status === 'error' ? toolNote(part.state.error) : ''}`);
      }
    });

    // Mit --print-logs steht hier das Log. Nur dort nennt OpenCode die echte Ursache eines Modellfehlers.
    onLines(child.stderr, (line) => {
      if (!line.startsWith('timestamp=')) {
        if (line.trim()) print(line);
        return;
      }
      if (!line.includes('level=ERROR')) return;
      const reason = /\berror(?:\.error)?="((?:[^"\\]|\\.)*)"/.exec(line)?.[1].replaceAll('\\"', '"');
      if (!reason) return;
      if (line.includes('message="stream error"')) {
        print(`  · Modell antwortet nicht: ${reason} (OpenCode versucht es erneut)`);
        if (!retrying) wait(errorMs, () => `${cause} (seit ${minutes(errorMs)} keine Antwort)`);
      }
      retrying ||= line.includes('message="stream error"');
      cause = reason;
    });

    child.on('error', () => {
      done = true;
      clearTimeout(timer);
      reject(new RunError('E3', `OpenCode lässt sich nicht starten (${bin}).`, 'npm install -g opencode-ai@1.19.6, dann neu starten.'));
    });
    child.on('close', (code) => {
      if (code !== 0) failed = true;
      finish();
    });
  });
}

function onLines(stream, handle) {
  let buffer = '';
  stream.setEncoding('utf8');
  stream.on('data', (chunk) => {
    const lines = (buffer + chunk).split('\n');
    buffer = lines.pop();
    for (const line of lines) handle(line);
  });
  stream.on('end', () => { if (buffer) handle(buffer); });
}
