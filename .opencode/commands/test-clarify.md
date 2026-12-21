---
description: Schritt 2b – klärt die offenen Fragen zum Testfall-Plan im Terminal, mit Rückfragen, und aktualisiert danach den Plan
agent: test-writer
---

Aufruf: `/test-clarify <Issue-Nummer>`.

## Aufgabe

Lies zuerst `docs/plans/issue-$1-testfaelle.md`. Wenn dort die Zeile „Status: freigegeben …“ steht: Brich ab, ändere nichts
und antworte nur mit „Die Testfälle zu #$1 sind schon freigegeben. Für Änderungen: npm run start-issue -- $1 testplan“

Sonst führst du mit dem Menschen hier im Terminal einen Dialog über die offenen Fragen.

### 1. Fragen zeigen

Lies `docs/plans/issue-$1-testfaelle.md` und `docs/plans/issue-$1-testfaelle_ausfuehrlich.md`.
Gibt es sie nicht, brich ab und antworte nur mit „Für #$1 gibt es noch keinen Testfall-Plan. Bitte zuerst /test-plan $1.“

Zeige alle Fragen mit Status `offen`, jede in einem Satz, mit den betroffenen AK. Darunter genau diese Anleitung:

```
Antworte in einer Zeile, mehrere Antworten mit Semikolon trennen (Q1: …; Q4: später):
  Q1: <Antwort>                 → Frage ist beantwortet
  Q3: Rückfrage: <deine Frage>  → ich erkläre die Frage genauer
  Q4: später                    → Frage bleibt offen
Wenn du fertig bist, schreibe: fertig
```

Schreibe danach noch **nichts** in die Dateien. Warte auf die Antwort des Menschen.

### 2. Dialog

Für jede Antwort in der Nachricht des Menschen (getrennt durch Semikolon oder Zeilenumbruch):

- **Antwort** (`Qn: …`): Merke dir die Antwort wörtlich. Bestätige kurz in einer Zeile, was du daraus für die Tests ableitest,
  z. B. „Q1 notiert: Einreichen bis einschließlich 23:59:00 → neuer Grenzwert-Test genau um 23:59:00.“
  Ist die Antwort selbst unklar oder widersprüchlich, frag sofort nach, statt sie zu deuten.
- **Rückfrage** (`Qn: Rückfrage: …`): Erkläre die Frage genauer, in einfachen Worten:
  was genau unklar ist, warum es für die Tests wichtig ist, welche AK und Testfälle davon abhängen,
  und zwei oder drei mögliche Antworten als Beispiel. Bitte dann um `Qn: <Antwort>` oder eine weitere Rückfrage.
- **Später** (`Qn: später`): Die Frage bleibt offen.
- Eine Antwort ohne Frage-Nummer: Frag nach, welche Frage gemeint ist.

Zeige nach jeder Nachricht in einer Zeile, welche Fragen noch offen sind. Der Dialog geht weiter, bis der Mensch `fertig` schreibt
oder keine Frage mehr offen ist.

### 3. Plan aktualisieren (erst nach `fertig` oder wenn alles beantwortet ist)

- **Ausführlicher Plan:** Bei jeder beantworteten Frage den Status auf `beantwortet` setzen und die Antwort **wörtlich** notieren.
  Testfälle ergänzen oder anpassen, die von der Antwort abhängen. Neue Testfälle bekommen die nächste freie ID.
  Ein AK, das „blockiert durch Q…“ war und dessen Fragen jetzt alle beantwortet sind, wird „testbar“ und bekommt Testfälle.
  Wirft eine Antwort eine neue Unklarheit auf, lege sie als neue Frage mit der nächsten Nummer an.
- **Übersicht** (`docs/plans/issue-$1-testfaelle.md`) mit demselben Aufbau neu schreiben: Einordnung und Anzahl Testfälle je AK
  aktualisieren, Status jeder Frage eintragen (`offen` oder `beantwortet: <Antwort kurz>`).
  Die Kästchen unter „Umfang dieses Durchlaufs“ bleiben leer. Das Startskript setzt sie bei der Freigabe.

### 4. Abschluss

Höchstens vier Zeilen im Chat: wie viele Fragen beantwortet sind, wie viele offen bleiben, welche Testfälle neu oder geändert sind,
und zum Schluss: „Bitte beide Plan-Dateien prüfen. Passt alles, antworte mit „freigegeben“.“

## Regeln

- Erfinde keine Antworten. Eine Frage ist nur beantwortet, wenn der Mensch sie beantwortet hat.
- Ändere keine Testfälle, die von keiner neuen Antwort betroffen sind.
- Schreibe nichts auf GitHub.
