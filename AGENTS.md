# Seminar-Einschreibung

<!-- Diese Datei liest der Agent in jeder Sitzung. Kurz halten:
     nur, was er IMMER braucht. Details stehen in den verlinkten Dateien. -->

## Systemstand lesen — immer zuerst

Bevor eine Aufgabe angefangen wird: `docs/current-state.md` lesen.
Dort steht, welche Features bereits gemergt sind und was die anderen gerade bauen.
Nur so weiß der Agent, wo das Projekt gerade wirklich steht.

## Worum geht es
<!-- 2–3 Sätze. Details: docs/product/overview.md -->

## Befehle
- Tests: `npm test`
- Typprüfung: `npm run typecheck`
- Starten: `npm run dev` (vorher einmal nach README „Schnellstart“ einrichten)
- Linting: <!-- … -->
- Nach jedem `git pull`: `npm ci` (erzeugt auch den Prisma-Client)

## Oberfläche
Vor Arbeiten an der Oberfläche `docs/design/README.md` lesen.

## Datenbank und Testdaten
- Einrichtung: README, Abschnitt „Schnellstart“
- Testdaten: `tests/fixtures/testdata.json` (erfunden, speist Tests und Seed)
- `ADMINISTRATION` darf alles: alle Ansichten, alle Aktionen, auch als Professor.
- Zuteilungen von Hand mit `assignManually`, Ergebnisse des Algorithmus mit `replaceProposal` (Handänderungen bleiben erhalten).
- Demo-Nutzer und Rollen: README, Abschnitt „Demo-Nutzer“. Keine Passwörter in der Datenbank (ADR-004); Rechte immer auf dem Server prüfen (ADR-001).
- Prisma nur in `src/infrastructure/`. Das Schema liegt in `src/infrastructure/prisma/schema.prisma`.
- Schemaänderungen und Migrationen führt ein Mensch aus (`npx prisma migrate dev`, danach `npx prisma generate`). Braucht eine Aufgabe ein neues Feld, zuerst nachfragen.

## Struktur
- `src/presentation/` – Oberfläche bzw. API
- `src/application/` – Abläufe der Anwendungsfälle
- `src/domain/` – fachliche Begriffe und Regeln, ohne Abhängigkeit zu Datenbank oder Oberfläche
- `src/infrastructure/` – Datenbank und externe Dienste
- `tests/` – Tests, gespiegelt zur Struktur in `src/`

## Fachsprache
Verwende ausschließlich die Begriffe aus `docs/product/glossary.md` – in Code, Tests und Oberfläche.

## Verfügbare Skills

Für wiederkehrende Aufgaben gibt es fertige Arbeitsanweisungen unter `.agents/skills/`.
Den passenden Skill aufrufen statt alles von Hand erklären — das spart Zeit und hält die Qualität gleich.
Übersicht: `.agents/skills/README.md`

## Arbeitsweise
- Lies vor einer Umsetzung die zugehörige Spezifikation in `docs/specs/`.
- Halte dich an die Entscheidungen in `docs/decisions/`. Weiche nicht ohne Rückfrage davon ab.
- Bei größeren Aufgaben erst einen Plan vorlegen und auf Freigabe warten.
- Bei Unklarheiten nachfragen, nicht raten.
- Tests schreibt nur der Agent `test-writer` (`/test-plan`, `/test-write`). Andere Agenten ändern nichts in `tests/`.
- Commit-Nachrichten und Pull-Request-Titel auf Englisch nach Conventional Commits (feat, fix, docs, test, chore …), z. B. `test: add tests for #25`.

## Nie ohne Rückfrage
- Neue Abhängigkeiten hinzufügen
- Dateien löschen
- Spezifikationen oder ADRs ändern
