---
description: Code-Review zu einem Issue. Pflicht = Issue-Nummer. Geänderte Dateien werden automatisch ermittelt; optional danach einzelne Dateien angeben, um nur diese zu prüfen.
agent: reviewer
---

Prüfe diese Änderung nach deinen Anweisungen.

Angaben beim Aufruf (erste = Issue-Nummer, weitere = Dateien, die nur geprüft werden sollen): $ARGUMENTS

## Issue
(Steht hier eine Fehlermeldung oder nichts, war die erste Angabe keine gültige Issue-Nummer.)

!`gh issue view $1`

## Kommentare zum Issue
(Leer, wenn es keine Kommentare gibt. Ohne Terminal gibt `--comments` nur die Kommentare aus, deshalb getrennt.)

!`gh issue view $1 --comments`

## Geänderte Dateien gegenüber main
(Status: A = neu, M = geändert, D = gelöscht, R = umbenannt. Committete und nicht committete Änderungen seit dem Abzweig von main.)

!`git diff --name-status --merge-base origin/main`

## Änderungen an package.json gegenüber main
(Leer, wenn package.json nicht geändert wurde. Zeilen mit + sind neu, Zeilen mit - entfernt.)

!`git diff --merge-base origin/main -- package.json`

## Neue Dateien, noch nicht zu git hinzugefügt

!`git ls-files --others --exclude-standard`

## Vorhandene Berichte zu diesem Issue

!`git ls-files --others --ignored --exclude-standard docs/reviews/issue-$1`
