# Design-Vorlage

Klickbarer Prototyp aus [seminar-enrollment-prototype](https://github.com/htw-agentic-engineering/seminar-enrollment-prototype), Stand `a700ce2`. Live: https://htw-agentic-engineering.github.io/seminar-enrollment-prototype/

**Vorlage für Aussehen und Ablauf, nicht für Code.** Maßgeblich sind User Stories, Glossar und ADRs. Widerspricht der Prototyp ihnen, gelten sie.

## Welche Ansicht wofür

| Sicht | Datei und Bereich | User Stories |
| --- | --- | --- |
| Anmeldung | `prototype/index.html`, `#screen-login` | US-001 |
| Studierende: Übersicht, Beschreibung, Wünsche, Motivationsschreiben, Einreichen | `prototype/index.html`, `#screen-enrollment` | US-002 bis US-006 |
| Studierende: Bewerbungsstatus | `prototype/index.html`, `#screen-status` | US-007, US-010 |
| Administration: Auslastung, Bewerbungen, Zuteilung | `prototype/admin.html` | US-008 bis US-010 |
| Professor | **keine Vorlage** | im Stil der Verwaltungsansicht, Umfang laut User Story |

Ansehen: `prototype/index.html` im Browser öffnen. Die Listen erscheinen nur über einen lokalen Webserver, z. B. `npx serve docs/design/prototype`, oder in der Live-Version.

## Übernehmen
- Aufbau der Ansichten, Reihenfolge der Schritte, Texte und Leerzustände
- Farben: als Variablen in `src/app/globals.css`, keine Farbwerte im Code wiederholen
- Eckige Formen (kein `border-radius`), Darstellung auch für schmale Bildschirme

## Nicht übernehmen
- **Skripte.** Der simulierte Login, die Ablage im `localStorage` und die Regeln im JavaScript sind Attrappen.
- **Daten.** Die JSON-Dateien zeigen nur, welche Angaben die Ansichten brauchen. Testdaten stehen in `tests/fixtures/`.
- **Externe Schriftarten.** Die Verweise auf Google Fonts wurden entfernt (Datenschutz). Es gilt die Schriftfolge aus `globals.css`.
- **Platzzahl.** Der Prototyp rechnet mit 10 Plätzen je Seminar, geplant sind 6.

## Feldnamen übersetzen

| Prototyp | Anwendung |
| --- | --- |
| `nr`, `name`, `prof`, `kapazitaet` | `number`, `title`, `professor`, `capacity` |
| `sNr`, `w[0..2]`, `motiv` | `sNumber`, `firstChoice`/`secondChoice`/`thirdChoice`, `motivationLetter` |
| `zugewiesen` | `Assignment` |

Angaben ohne Feld in der Anwendung (`kurz`, `cp`, `sem`, `desc`, `vor`, `pruef`, `pdf`, `rang`): Braucht eine Story eines davon, zuerst nachfragen. Schemaänderungen macht ein Mensch.
