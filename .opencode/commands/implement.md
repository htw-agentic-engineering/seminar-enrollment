---
description: Schritt 4 – setzt ein Issue um, bis die freigegebenen Tests grün sind
agent: implementer
---

Aufruf: `/implement <Issue-Nummer>`.

## Eingebetteter Kontext

Aktueller Branch und Arbeitsstand:

!`git branch --show-current`

!`git status --short`

Issue #$1 mit Kommentaren:

!`gh issue view $1 --json number,title,body,labels,comments`

Testfall-Plan `docs/plans/issue-$1-testfaelle.md`:

!`cat docs/plans/issue-$1-testfaelle.md`

Alle Testfälle und die Schnittstelle, `docs/plans/issue-$1-testfaelle_ausfuehrlich.md`:

!`cat docs/plans/issue-$1-testfaelle_ausfuehrlich.md`

`AGENTS.md`:

!`cat AGENTS.md`

`docs/product/glossary.md`:

!`cat docs/product/glossary.md`

ADRs in `docs/decisions/`:

!`cat docs/decisions/0*.md`

`docs/current-state.md`:

!`cat docs/current-state.md`

## Schritt 0: Voraussetzungen

Prüfe in dieser Reihenfolge. Ist eine Bedingung nicht erfüllt, brich sofort ab, ändere nichts
und antworte nur mit dem angegebenen Satz.

1. Der Branch ist nicht `main`.
   Sonst: „Bitte zuerst einen Feature-Branch für #$1 anlegen.“
2. Im Testfall-Plan steht die Zeile „Status: freigegeben …“ (setzt das Startskript bei der Freigabe durch einen Menschen).
   Sonst: „Die Testfälle zu #$1 sind noch nicht freigegeben.“
3. Der Testfall-Plan oben existiert, und unter „Umfang dieses Durchlaufs“ sind alle AK angehakt.
   Sonst: „Zu #$1 gibt es keinen Testfall-Plan, der die ganze User Story umfasst.“
4. Unter `tests/` gibt es zu jedem AK mindestens einen Test (außer bei der Einordnung „Mensch prüft“), dessen Name mit der AK-Nummer beginnt (z. B. `AK2-G1`).
   Sonst: „Zu #$1 fehlen Tests für <AK-Nummern>. Zuerst /test-write $1 ausführen.“
5. Kein AK ist im Testfall-Plan als „blockiert durch Q…“ eingeordnet.
   Sonst: „AK <Nummern> zu #$1 hängen an offenen Fragen. Bitte zuerst klären.“

## Schritt 1: Lesen und Ausgangsstand

1. Lies alle Tests zu den angehakten AK und die Fixtures, die sie benutzen.
2. Verweist das Issue auf eine Spezifikation, lies `spec.md` und `plan.md` dazu.
3. Lies den vorhandenen Code in `src/`, den die Tests importieren.
4. Führe `npm test` aus. Notiere für jeden Testfall der angehakten AK: rot oder grün. Das ist „vorher“.

## Schritt 2: Umsetzungsplan vorlegen und warten

Lege den Plan vor, noch ohne Code:

```
## Umsetzungsplan zu #<Nummer>

| Datei in src/ | neu / geändert | Inhalt (Funktion, Typ) | Glossarbegriff | macht grün |
| --- | --- | --- | --- | --- |

Ohne Test, prüft ein Mensch: <AK „Mensch prüft“ und in welcher Datei du sie umsetzt, sonst „nichts“>
Nicht umsetzbar: <AK und Grund, sonst „nichts“>
Offene Punkte: <was du nicht entscheiden kannst, sonst „keine“>
Rückfrage nötig: <neue Abhängigkeit, Datei löschen, Abweichung von ADR, sonst „nein“>
```

**Warte, bis ein Mensch den Plan bestätigt.** Schreibe vorher keine Datei.
Steht unter „Nicht umsetzbar“ ein AK, schreibe dazu: „Die User Story lässt sich so nicht als Ganzes umsetzen. Bitte zuerst klären.“
Will der Mensch Änderungen am Plan, lege den geänderten Plan erneut vor.

## Schritt 3: Umsetzen

1. Schreibe den Code laut Plan in `src/`.
2. Führe `npm run typecheck` und `npm test` aus.
3. Ist etwas rot, lies die Fehlermeldung, ändere den Code in `src/` und wiederhole Schritt 2.
   Zähle die Schleifen. Nach der 5. Schleife mit roten Ergebnissen brichst du ab.
4. Tests, die vorher grün waren, müssen grün bleiben.
5. Musst du vom Plan abweichen (andere Datei, zusätzliche Funktion), halte an und frage.

## Schritt 4: Selbstcheck

Führe `git status` und `git diff --stat` aus und prüfe jeden Punkt. Belege jeden Punkt mit einer Fundstelle.

- [ ] Geändert sind nur Dateien in `src/` und der Bericht (Beleg: Ausgabe von `git status`).
- [ ] Keine Datei in `tests/` geändert, kein `.skip`, `.only` oder `.todo` hinzugefügt.
- [ ] `package.json` unverändert, keine neue Abhängigkeit.
- [ ] Jeder neue Bezeichner für einen fachlichen Begriff entspricht der Spalte „Im Code“ im Glossar.
- [ ] `src/domain/` importiert nichts aus anderen Schichten, kein Prisma, kein Next.js.
- [ ] Alle AK der User Story umgesetzt, kein Code für andere Issues.
- [ ] Jede neue Funktion wird von einem freigegebenen Test ausgeführt oder gehört zu einem AK mit „Mensch prüft“.
- [ ] Kein Code, der Testdaten oder die Testumgebung als Sonderfall behandelt.

Ein Punkt, der nicht erfüllt ist, wird nicht weggelassen. Er steht mit „nein“ und Grund im Bericht.

## Schritt 5: Bericht

Schreibe `docs/plans/issue-$1-umsetzung.md` genau in diesem Aufbau und gib denselben Inhalt in der Sitzung aus:

```markdown
# Umsetzung zu #<Nummer>: <Titel>

Status: Tests grün / abgebrochen
Schleifen: <n> von 5
Umfang: <angehakte AK>

## Tests

| Testfall-ID | Testdatei | vorher | nachher |
| --- | --- | --- | --- |

Typprüfung: grün / rot (<Fehler>)

## Geänderte Dateien

| Datei | neu / geändert | Inhalt |
| --- | --- | --- |

## Selbstcheck

| Punkt | Ergebnis | Beleg |
| --- | --- | --- |

## Prüft ein Mensch

- <AK „Mensch prüft“: Datei und wie man es ansieht>

## Nicht umgesetzt

- <AK und Grund, sonst „nichts“>

## Offen für einen Menschen

- <Abbruchgrund, offene Fragen, Auffälligkeiten an Tests>

## Nächster Schritt

1. Diff selbst lesen: `git diff`
2. `/review <Nummer>` (prüft alle geänderten Dateien und lässt die Funde automatisch nachprüfen)

Diese Umsetzung ist keine Freigabe.
```

Gib diesen Bericht nicht an `/review`:
Der Reviewer prüft den Code und die Tests, nicht deine Aussagen über den Code.
