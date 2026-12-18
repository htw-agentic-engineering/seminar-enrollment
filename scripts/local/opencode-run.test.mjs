// Tests für den OpenCode-Aufruf mit einem nachgestellten Prozess (#92). Kein Modell, kein Netz.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runOpencode } from './opencode-run.mjs';

const HELPERS = `
const out = (e) => console.log(JSON.stringify({ sessionID: 'ses_1', ...e }));
const err = (reason) => console.error('timestamp=1 level=ERROR message="stream error" error.error="' + reason + '"');
const hang = () => setInterval(() => {}, 1000);
`;
function run(code, over = {}) {
  const printed = [];
  const promise = runOpencode({ bin: process.execPath, args: ['-e', HELPERS + code], agent: 'implementer', print: (l) => printed.push(l), silenceMs: 20_000, errorMs: 20_000, ...over });
  return { promise, printed };
}
const code = (expected) => (e) => e.code === expected;

test('gültiges Ergebnis: letzter Text und Sitzung', async () => {
  const { promise } = run(`out({ type: 'text', part: { text: 'eins' } }); out({ type: 'text', part: { text: 'größer' } });`);
  assert.deepEqual(await promise, { id: 'ses_1', text: 'größer' });
});

test('E1: Modell bleibt still, der Aufruf wird beendet', async () => {
  await assert.rejects(run('hang();', { silenceMs: 300 }).promise, code('E1'));
});

test('E1: nach einem Modellfehler gilt die kürzere Wartezeit, die Ursache steht in der Meldung', async () => {
  const { promise, printed } = run(`err('AI_APICallError: at max capacity'); hang();`, { errorMs: 300 });
  await assert.rejects(promise, (e) => e.code === 'E1' && e.message.includes('at max capacity'));
  assert.match(printed.join('\n'), /Modell antwortet nicht/);
});

test('ein Modellfehler, von dem sich OpenCode erholt, bricht nicht ab', async () => {
  const { promise } = run(`err('AI_APICallError: at max capacity');
    setTimeout(() => out({ type: 'step_start', part: {} }), 100);
    setTimeout(() => { out({ type: 'text', part: { text: 'doch noch' } }); }, 2500);`, { errorMs: 2000 });
  assert.equal((await promise).text, 'doch noch');
});

test('E1: die echte Ursache kommt aus dem Log, auch wenn das Ereignis nichts sagt', async () => {
  const { promise } = run(`console.error('timestamp=1 level=ERROR message=failed error="ProviderModelNotFoundError: Model not found: x"');
    setTimeout(() => { out({ type: 'error', error: { name: 'UnknownError', data: { message: 'Unexpected server error.' } } }); process.exitCode = 1; }, 100);`);
  await assert.rejects(promise, (e) => e.code === 'E1' && e.message.includes('Model not found: x'));
});

test('E2: Ende ohne Text', async () => {
  await assert.rejects(run(`out({ type: 'step_start', part: {} });`).promise, code('E2'));
});

test('E2: nach einem abgelehnten Zugriff steht der Grund in der Meldung', async () => {
  const { promise } = run(`out({ type: 'tool_use', part: { tool: 'read', state: { status: 'error', error: 'The user rejected permission to use this specific tool call.' } } });`);
  await assert.rejects(promise, (e) => e.code === 'E2' && e.message.includes('rejected permission'));
});

test('E2: Text, aber Abbruch mit Fehlercode', async () => {
  await assert.rejects(run(`out({ type: 'text', part: { text: 'halb' } }); process.exitCode = 1;`).promise, code('E2'));
});

test('E3: OpenCode ist nicht installiert', async () => {
  await assert.rejects(run('', { bin: 'gibt-es-nicht-opencode' }).promise, code('E3'));
});
