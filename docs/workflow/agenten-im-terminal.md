# Eine User Story mit Agenten im Terminal umsetzen

Du startest die Agenten selbst und gibst jeden Schritt frei. Committen, pushen und den Pull Request anlegen machst du.

Noch nicht eingerichtet? Zuerst die [Einrichtung](einrichtung.md), auch mit eigenem OpenCode und eigenen Modellen.

**Eine User Story wird nur als Ganzes umgesetzt.** Es gelten immer alle AK. Ist die Story noch nicht bereit, zum Beispiel weil eine
Frage offen ist oder eine andere Story fehlt, stoppt der Durchlauf vor den Tests.

## Ablauf

| Befehl | Wirkung |
| --- | --- |
| `npm run next` | nächste Issues nach Rang, Priorität und Nummer |
| `npm run start-issue -- 23` | Issue starten oder fortsetzen |
| `npm run start-issue -- 23 testplan` | zu einem Schritt zurück: `testplan`, `tests`, `plan`, `umsetzung`, `review`, `abschluss` |

| Schritt | Agent | Ergebnis |
| --- | --- | --- |
| Testfall-Plan | test-writer | kurze Übersicht und ausführlicher Plan in `docs/plans/` |
| Tests | test-writer | Tests, die noch rot sind |
| Umsetzungsplan | implementer | Plan, noch kein Code |
| Umsetzung | implementer | Code in `src/`, Tests grün |
| Review | reviewer | Funde, vom Agenten review-check nachgeprüft. Ausführliche Berichte lokal in `docs/reviews/` |
| Abschluss | abschluss | Rückblick: Konflikte zwischen den Agenten, Abgleich mit der User Story |

## Antworten nach jedem Schritt

| Eingabe | Wirkung |
| --- | --- |
| `freigegeben` | nächster Schritt. Den Testfall-Plan kannst du nur freigeben, wenn kein AK an einer offenen Frage hängt |
| `klären` | nur beim Testfall-Plan: offene Fragen im Dialog beantworten |
| `abgelehnt` | dem aktuellen Agenten schreiben, was er ändern soll |
| `an <agent>: <text>` | einem früheren Agenten schreiben |
| `verlauf` / `stopp` | alles bisher zeigen / später weitermachen |

Am Schluss kannst du alles nachfragen und ändern lassen, die Anleitung dazu erscheint im Terminal.
`fertig` gibt PR-Text, Commit-Nachricht und Befehle aus.

Probleme meldet das Skript mit [Fehlercodes](fehlercodes.md). Tests und Typprüfung laufen bei jedem Pull Request auf GitHub.
