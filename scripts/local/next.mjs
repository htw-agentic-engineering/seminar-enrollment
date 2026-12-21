#!/usr/bin/env node
// Zeigt, welche Issues als Nächstes dran sind. Läuft mit `npm run next` und nach jedem `git pull`
// (.githooks/post-merge, einmalig einschalten mit `npm run setup`).
//
// Reihenfolge: Board-Feld „Rang“ (kleiner zuerst, leer zuletzt), dann „Priorität: Must/Should/Could“
// aus dem Issue-Text, dann Issue-Nummer. Die Priorität pflegt ein Mensch, das Skript liest sie nur.
import { board, ghJson, STATUS } from './board.mjs';

const COUNT = Number(process.env.NEXT_COUNT ?? 5);
const MOSCOW = ['Must', 'Should', 'Could'];

const rank = (i) => [i.rang ?? Infinity, i.prio ? MOSCOW.indexOf(i.prio) : MOSCOW.length, i.number];
const compare = (a, b) => {
  const [x, y] = [rank(a), rank(b)];
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};
const line = (i) => {
  const who = i.assignees.map((a) => a.login).join(', ');
  return `  #${String(i.number).padEnd(4)} ${(i.prio ?? '–').padEnd(6)} ${i.title}${who ? `  (${who})` : ''}`;
};

try {
  const issues = ghJson(['issue', 'list', '--state', 'open', '--limit', '300', '--json', 'number,title,body,labels,assignees']);
  let cards = new Map();
  try {
    cards = new Map(board().cards.map((c) => [c.number, c]));
  } catch (error) {
    console.log(`\n(Board nicht lesbar: ${error.message.split('\n')[0]})`);
    console.log('  Ohne Board fehlen Rang und Status. Abhilfe: gh auth refresh -s project');
    console.log('  Hilft das nicht, fehlt der Zugriff auf das Projekt: beim Besitzer des Boards freischalten lassen.');
  }
  const rows = issues
    .filter((i) => !i.labels.some((l) => l.name === 'epic'))
    .map((i) => {
      const prio = i.body?.match(/Priorität:\s*(Must|Should|Could)/i)?.[1];
      const card = cards.get(i.number);
      return { ...i, prio: prio && prio[0].toUpperCase() + prio.slice(1).toLowerCase(), status: card?.status ?? STATUS.next[0], rang: card?.rang ?? null };
    })
    .sort(compare);

  const next = rows.filter((i) => STATUS.next.includes(i.status));
  const working = rows.filter((i) => i.status === STATUS.working);
  const ready = rows.filter((i) => i.status === STATUS.ready);

  console.log('\nAls Nächstes (Rang, dann Priorität, dann Nummer):');
  console.log(next.length ? next.slice(0, COUNT).map(line).join('\n') : '  nichts im Backlog');
  if (working.length) console.log(`\n${STATUS.working}:\n${working.map(line).join('\n')}`);
  if (ready.length) console.log(`\n${STATUS.ready}:\n${ready.map(line).join('\n')}`);
  console.log('\nStarten oder fortsetzen: npm run start-issue -- <Nr>\n');
} catch (error) {
  // Ein fehlgeschlagener Abruf soll keinen git pull stören.
  console.log(`(Nächste Issues nicht abrufbar: ${error.message})`);
}
