// Tests für den OpenCode-Aufruf des Startskripts. Ausführen: node --test scripts/local/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { opencodeArgs } from './opencode-args.mjs';

test('die Nachricht steht vor allen angehängten Dateien (#93)', () => {
  const args = opencodeArgs({ agent: 'abschluss', title: '#1 Abschluss', message: 'Erstelle den Rückblick.', files: ['a.md', 'b.md', 'c.md'] });
  assert.deepEqual(args, [
    'run', '--print-logs', '--format', 'json', '--agent', 'abschluss', '--title', '#1 Abschluss',
    'Erstelle den Rückblick.', '--file', 'a.md', '--file', 'b.md', '--file', 'c.md',
  ]);
});

test('eine bestehende Sitzung wird fortgesetzt statt neu benannt', () => {
  const args = opencodeArgs({ agent: 'implementer', session: 'ses_1', title: '#1 Umsetzung', message: 'Setze um.' });
  assert.deepEqual(args, ['run', '--print-logs', '--format', 'json', '--agent', 'implementer', '--session', 'ses_1', 'Setze um.']);
});

test('Befehl ohne Nachricht bekommt eine leere Nachricht', () => {
  const args = opencodeArgs({ agent: 'review-check', command: 'review-check', session: 'ses_2' });
  assert.deepEqual(args, ['run', '--print-logs', '--format', 'json', '--agent', 'review-check', '--command', 'review-check', '--session', 'ses_2', '']);
});
