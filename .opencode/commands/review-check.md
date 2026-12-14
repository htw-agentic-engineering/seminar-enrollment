---
description: Nur zum Wiederholen – /review ruft die Nachprüfung schon automatisch auf. Prüft die Funde aus dem neuesten Review zu einem Issue nach. Pflicht = Issue-Nummer.
agent: review-check
---

Prüfe die Funde aus dem neuesten Review zu diesem Issue nach deinen Anweisungen.

Angaben beim Aufruf (erste = Issue-Nummer, weitere = zusätzliche Funde, falls vorhanden): $ARGUMENTS

## Vorhandene Berichte zu diesem Issue

!`git ls-files --others --ignored --exclude-standard docs/reviews/issue-$1`
