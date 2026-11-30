---
description: Code-Review. Erste Angabe = Issue-Nummer, Spezifikation (docs/specs/...) oder Issue-Text, danach die geänderten Dateien.
agent: reviewer
---

Prüfe diese Änderung nach deinen Anweisungen.

Anforderung und geänderte Dateien: $ARGUMENTS

Falls die erste Angabe eine Issue-Nummer ist, hier das Issue mit allen Kommentaren
(steht hier eine Fehlermeldung, war die erste Angabe keine Issue-Nummer – dann ignorieren):

!`gh issue view $1 --comments`
