// Kleine Hilfen für gh und das Projekt-Board. Braucht ein angemeldetes gh mit der Berechtigung „project“
// (einmalig: gh auth refresh -s project).
import { execFileSync } from 'node:child_process';

// Board dieses Repos: Nummer aus der URL und die Namen der Status-Werte.
const PROJECT_NUMBER = Number(process.env.PROJECT_NUMBER ?? 1);
export const STATUS = { next: ['Backlog', 'Ready'], working: 'In Progress', ready: 'In Review' };

export function gh(args) {
  try {
    return execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (error) {
    // Die Meldung von gh steht in stderr, nicht in error.message (dort steht nur der Aufruf).
    throw new Error(String(error.stderr || error.message).trim());
  }
}

export const ghJson = (args) => JSON.parse(gh(args));

let owner;
const projectOwner = () => (owner ??= process.env.PROJECT_OWNER ?? gh(['repo', 'view', '--json', 'owner', '--jq', '.owner.login']));

const ITEMS = `query($o:String!,$n:Int!,$c:String){repositoryOwner(login:$o){... on ProjectV2Owner{projectV2(number:$n){
  id field(name:"Status"){... on ProjectV2SingleSelectField{id options{id name}}}
  items(first:100,after:$c){pageInfo{hasNextPage endCursor} nodes{id
    status:fieldValueByName(name:"Status"){... on ProjectV2ItemFieldSingleSelectValue{name}}
    rang:fieldValueByName(name:"Rang"){... on ProjectV2ItemFieldNumberValue{number}}
    content{... on Issue{number}}}}}}}}`;

/** Projekt-ID, Status-Feld und alle Karten mit Issue-Nummer, Status und Rang. */
export function board() {
  const cards = [];
  let cursor = null;
  let project;
  do {
    const args = ['api', 'graphql', '-f', `query=${ITEMS}`, '-f', `o=${projectOwner()}`, '-F', `n=${PROJECT_NUMBER}`];
    if (cursor) args.push('-f', `c=${cursor}`);
    project = ghJson(args).data.repositoryOwner.projectV2;
    for (const node of project.items.nodes) {
      if (!node.content?.number) continue;
      cards.push({ id: node.id, number: node.content.number, status: node.status?.name ?? null, rang: node.rang?.number ?? null });
    }
    cursor = project.items.pageInfo.hasNextPage ? project.items.pageInfo.endCursor : null;
  } while (cursor);
  return { id: project.id, statusField: project.field, cards };
}

/** Setzt den Status eines Issues auf dem Board und legt die Karte an, falls sie fehlt. */
export function setStatus(issue, statusName) {
  const { id, statusField, cards } = board();
  const option = statusField.options.find((o) => o.name === statusName);
  if (!option) throw new Error(`Status „${statusName}“ gibt es auf dem Board nicht.`);
  let card = cards.find((c) => c.number === Number(issue));
  if (!card) {
    const url = gh(['issue', 'view', String(issue), '--json', 'url', '--jq', '.url']);
    card = ghJson(['project', 'item-add', String(PROJECT_NUMBER), '--owner', projectOwner(), '--url', url, '--format', 'json']);
  }
  gh(['project', 'item-edit', '--id', card.id, '--project-id', id, '--field-id', statusField.id, '--single-select-option-id', option.id]);
}
