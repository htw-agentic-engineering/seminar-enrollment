---
description: Schritt 3 – schreibt die freigegebenen Testfälle als Tests
agent: test-writer
---

Aufruf: `/test-write <Issue-Nummer>`.

## Aufgabe

Lies zuerst `docs/plans/issue-$1-testfaelle.md`. Wenn dort NICHT die Zeile „Status: freigegeben …“ steht
(die setzt das Startskript, wenn ein Mensch die Testfälle freigibt):
Brich sofort ab, schreibe nichts und antworte nur mit
„Die Testfälle zu #$1 sind noch nicht freigegeben.“

Sonst:

1. Lies in `docs/plans/issue-$1-testfaelle.md`, welche AK unter „Umfang dieses Durchlaufs“ angehakt sind.
   - Ist kein AK angehakt, brich ab und antworte nur mit
     „Im Testfall-Plan zu #$1 ist kein AK für diesen Durchlauf angehakt.“
   - Ist ein angehaktes AK als „blockiert durch Q…“ eingeordnet, brich ab und antworte nur mit
     „AK<Nr> ist angehakt, hängt aber an einer unbeantworteten Frage. Bitte zuerst klären: npm run start-issue -- $1 testplan“
2. Lies `docs/plans/issue-$1-testfaelle_ausfuehrlich.md`. Schreibe genau die Testfälle der angehakten AK.
   Keine zusätzlichen, keine weggelassenen.
   AK mit der Einordnung „Mensch prüft“ bekommen keinen Test. Testfälle mit „wie AK…“ bekommen keinen eigenen Test.
3. Lege fehlende Testdaten unter `tests/fixtures/` an.
4. Führe `npm test` aus. Die neuen Tests müssen rot sein, weil der Code noch fehlt.
5. Berichte als Tabelle: Testfall-ID, Testdatei, rot oder grün, Grund.
   Darunter eine Zeile: welche offenen Fragen noch angehakte AK betreffen.

Ein neuer Test, der schon jetzt grün ist, prüft vermutlich nichts. Markiere ihn im Bericht und ändere ihn nicht selbst.
