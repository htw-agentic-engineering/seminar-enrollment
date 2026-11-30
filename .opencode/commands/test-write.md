---
description: Schritt 3 – schreibt die freigegebenen Testfälle als Tests
agent: test-writer
---

Aufruf: `/test-write <Issue-Nummer>`.

Labels am Issue #$1 (ein Label kann nur ein Mensch auf GitHub setzen):

!`gh issue view $1 --json labels 2>&1`

## Aufgabe

Prüfe zuerst die Labels oben. Wenn das Label `testfaelle:freigegeben` NICHT in der Liste steht:
Brich sofort ab, schreibe nichts und antworte nur mit
„Die Testfälle zu #$1 sind noch nicht freigegeben.“

Sonst:

1. Lies `docs/plans/issue-$1-testfaelle.md`. Schreibe genau die Testfälle der AK, die unter
   „Umfang dieses Durchlaufs“ angehakt sind. Keine zusätzlichen, keine weggelassenen.
   Ist dort kein AK angehakt, brich ab und antworte nur mit
   „Im Testfall-Plan zu #$1 ist kein AK für diesen Durchlauf angehakt.“
2. Lege fehlende Testdaten unter `tests/fixtures/` an.
3. Führe `npm test` aus. Die neuen Tests müssen rot sein, weil der Code noch fehlt.
4. Berichte als Tabelle: Testfall-ID, Testdatei, rot oder grün, Grund.

Ein neuer Test, der schon jetzt grün ist, prüft vermutlich nichts. Markiere ihn im Bericht und ändere ihn nicht selbst.
