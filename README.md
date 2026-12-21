# Seminar-Einschreibung

Vorlage für ein Agentic-Engineering-Projekt in der Lehre.
Entsteht im Projektseminar Agentic Engineering an der HTW Dresden (WS 2026/27).

> Work in progress – noch nicht für den Einsatz in Lehrveranstaltungen gedacht.

## Schnellstart

Voraussetzungen: Node.js 24, Git und Docker (gestartet).

```
npm ci                  # installiert alles und erzeugt den Prisma-Client
cp .env.example .env    # Windows (PowerShell): copy .env.example .env
docker compose up -d --wait
npm run db:migrate      # Tabellen anlegen
npm run db:seed         # Testdaten aus tests/fixtures/ laden (löscht vorher alle Daten)
npm run dev             # http://localhost:3000
```

Prüfen: `npm test` und `npm run typecheck`. Datenbank stoppen: `docker compose down`, mit Daten löschen: `docker compose down -v`.

### Demo-Nutzer

Nach `npm run db:seed` gibt es diese Konten (alle erfunden, ohne Passwort in der Datenbank):

| Sicht | Anmeldekennung | Besonderheit |
| --- | --- | --- |
| Administration und Professor | `admin.demo` | alle Ansichten und Rechte, betreut PS-11, darf Zuteilungen von Hand ändern |
| Professor | `prof.beispiel` | betreut PS-01 |
| Professor | `prof.muster` | betreut PS-02 |
| Studierende | `s0000001` | hat schon eine Bewerbung |
| Studierende | `s0000090` | berechtigt, noch ohne Bewerbung |
| Studierende | `s0000099` | nicht berechtigt |

Die Anmeldung selbst ist noch nicht gebaut. Sie kommt mit US-001 (#22) als Test-Login nach ADR-004. Welche Rolle was darf, legen die User Stories fest.

**Schema ändern:** `src/infrastructure/prisma/schema.prisma` anpassen, dann `npx prisma migrate dev --name <kurz-was>` und `npx prisma generate`. Die Migration mit einchecken.

**Prisma-Version:** Fest auf 7.x. Die Update-Meldung von Prisma empfiehlt eine Vorabversion von 8, bitte nicht ohne Absprache folgen.

## Nutzung
Auf **Use this template** klicken. Das neue Repo ist fertig eingerichtet für die Arbeit mit einem Coding-Agenten (z. B. OpenCode).

## Aufbau

| Ort | Inhalt |
| --- | --- |
| `AGENTS.md` | Einstieg für den Agenten: Befehle, Struktur, Regeln, Verweise |
| `opencode.json` | Bindet Glossar und Teamcharta automatisch in jede Agenten-Sitzung ein |
| `.github/` | Issue-Vorlagen (Stufe 2 und 3) und Pull-Request-Vorlage |
| `docs/product/` | Produktüberblick (Vision, Rollen, Personas, Features) und Glossar |
| `docs/team/TEAM_CHARTA.md` | Teamcharta: Regeln für die Zusammenarbeit |
| `docs/specs/` | Spezifikation und Plan pro Feature |
| `docs/decisions/` | Architekturentscheidungen |
| `docs/workflow/` | Leitfäden: welche Stufe wann, gute Anfragen, Ablauf mit Spezifikationen |
| `templates/` | Vorlagen zum Kopieren: Spezifikation, Plan, ADR, dazu ausgefüllte Beispiele in `templates/examples/` |
| `src/`, `tests/` | Code in vier Schichten und Tests |

## So arbeiten wir
1. **Produkt klären:** `docs/product/overview.md` und `glossary.md` ausfüllen
2. **Technik entscheiden:** ADRs schreiben, `AGENTS.md` ausfüllen
3. **Änderungen einstufen** nach dem [Leitfaden](docs/workflow/when-to-use-what.md):
   - Stufe 1: direkter Prompt
   - Stufe 2: Issue „Kleine Änderung“
   - Stufe 3: Issue „Feature“, dann Spezifikation und Plan ([Ablauf](docs/workflow/spec-workflow.md))
4. **Umsetzen:** Branch → Agent → selbst prüfen → Pull Request → Review → Merge
   - oder Schritt für Schritt mit Agenten: [Agenten im Terminal](docs/workflow/agenten-im-terminal.md), vorher einmal [einrichten](docs/workflow/einrichtung.md)

## Für das Projektteam
- `notes/` enthält interne Notizen und wird vor der Weitergabe entfernt
