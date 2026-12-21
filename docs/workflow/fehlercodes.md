# Fehlercodes im lokalen Durchlauf

`npm run start-issue -- <Nr>` meldet Probleme mit Code, Ursache und nächstem Schritt.
Ein leeres oder abgebrochenes Ergebnis wird nie als erledigt gespeichert.

| Code | Bedeutung | Was das Skript macht | Was du tust |
| --- | --- | --- | --- |
| E1 | Modell nicht erreichbar oder Limit erschöpft | Zeigt jede Fehlermeldung des Modells sofort. Stoppt, wenn danach 3 Minuten lang nichts kommt, oder nach 12 Minuten ganz ohne Ausgabe. | `wiederholen`, oder `stopp` und später mit demselben Befehl weitermachen |
| E2 | Schritt liefert kein brauchbares Ergebnis (leer, abgebrochen, PR-Text ohne Titel oder Beschreibung) | Speichert nichts. Eine Freigabe ist nicht möglich. Es gibt keinen Ersatztitel für den PR. | `wiederholen`, beim PR-Text nochmal `fertig` |
| E3 | Erwartete Datei fehlt oder ist unvollständig | Nennt die Datei und gibt den Schritt nicht frei | `abgelehnt` und den Agenten bitten, sie anzulegen. Hängt ein AK an offenen Fragen: `klären`, oder `stopp` und zuerst die Voraussetzung schaffen. Fehlt der Testfall-Plan später, zurück mit `npm run start-issue -- <Nr> testplan` |
| E4 | Zugriff durch Regel blockiert | Nur ein Hinweis hinter der Zeile, der Agent arbeitet weiter. Ausnahme: Bei Zugriffen außerhalb des Repos beendet OpenCode den Schritt. Fehlt dann das Ergebnis, folgt E2 mit diesem Grund. | nichts, die Grenze ist gewollt. Bei E2 `wiederholen` |
| E5 | Git oder GitHub schlägt fehl | Stoppt und nennt den Befehl zur Behebung. Ist nur das Board nicht erreichbar, fragt es am Anfang, ob es ohne Board weitergehen soll. Am Ende zeigt es die Meldung und gibt den PR-Text trotzdem aus. | Befehl ausführen, dann neu starten |

Ein automatisches Ersatzmodell gibt es noch nicht.

Die Wartezeiten stehen in `scripts/local/opencode-run.mjs`. Die 12 Minuten sind bewusst lang:
Ein erfolgreicher Schritt hat schon einmal 8 Minuten lang nichts ausgegeben.
