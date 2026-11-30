# Testfälle zu #25: US-004: Erst-, Zweit- und Drittwunsch auswählen

Status: Entwurf – Freigabe über das Label `testfaelle:freigegeben` am Issue

## Schnittstelle

Die Tests rufen die fachliche Regel auf Domain-Ebene auf, die die Wünsche einer Bewerbung festlegt und ändert
(Ablage gespiegelt unter `tests/domain/`). Die AKs verlangen keine Persistenz, keine Anmeldung/S-Nummer und
keine Darstellung – das ist nicht Teil dieses Durchlaufs.

- Aufruf: Festlegen der Wünsche einer Bewerbung – Eingabe sind die drei ausgewählten Projektseminare in
  Wunschreihenfolge sowie die Liste der aktuell angebotenen Projektseminare. Das Ändern der Reihenfolge (AK3)
  erfolgt als Aufruf mit neuer Wunschreihenfolge für die bereits gewählten Projektseminare.
- Ergebnis: die gekennzeichneten Wünsche der Bewerbung – Erstwunsch, Zweitwunsch, Drittwunsch.
- Mögliche Fehler (als Fehlerart hart zu prüfen): „Projektseminar mehrfach ausgewählt" (AK4),
  „Projektseminar nicht angeboten" (AK5).

Testdaten (`tests/fixtures/`): fünf aktuell angebotene Projektseminare A–E und ein weiteres Projektseminar F,
das aktuell nicht angeboten wird. Gültige Auswahl im Normalfall: A, B, C (in dieser Reihenfolge gewählt).

## Übersicht der Akzeptanzkriterien

| Nr | Akzeptanzkriterium (wörtlich aus dem Issue) | Ebene | Einordnung |
| --- | --- | --- | --- |
| AK1 | Studierende können drei Projektseminare auswählen. | Domain | testbar |
| AK2 | Die drei ausgewählten Projektseminare werden eindeutig als Erst-, Zweit- und Drittwunsch gekennzeichnet. | Domain | testbar |
| AK3 | Die Reihenfolge der Wünsche kann geändert werden. | Domain | testbar |
| AK4 | Ein Projektseminar kann nicht mehrfach ausgewählt werden. | Domain | testbar |
| AK5 | Nicht angebotene Projektseminare können nicht ausgewählt werden. | Domain | testbar |
| AK6 | Die aktuelle Auswahl wird übersichtlich dargestellt. | Oberfläche | Mensch prüft |
| AK7 | Unvollständige oder ungültige Auswahlen werden verständlich gekennzeichnet. | Oberfläche | Mensch prüft |

## Umfang dieses Durchlaufs
<!-- Ein Mensch hakt vor der Freigabe an, welche AK jetzt als Tests geschrieben werden. -->
- [x] AK1
- [x] AK2
- [x] AK3
- [x] AK4
- [x] AK5
- [ ] AK6
- [ ] AK7

## AK1: Studierende können drei Projektseminare auswählen.

### Normalfall
- AK1-N1: Gegeben fünf aktuell angebotene Projektseminare. Wenn drei unterschiedliche davon (A, B, C)
  ausgewählt werden, Dann wird die Auswahl angenommen.

### Grenzwerte
- AK1-G1: Gegeben genau drei aktuell angebotene Projektseminare (Änderung: Angebotsliste auf drei verkürzt).
  Wenn genau diese drei ausgewählt werden, Dann wird die Auswahl angenommen.

### Fehlerfälle
- keiner, weil unklar ist, ob weniger als drei Wünsche zulässig sind – offene Frage
  „Müssen immer genau drei Wünsche angegeben werden?" (siehe Offene Punkte).

## AK2: Die drei ausgewählten Projektseminare werden eindeutig als Erst-, Zweit- und Drittwunsch gekennzeichnet.

### Normalfall
- AK2-N1: Gegeben fünf aktuell angebotene Projektseminare. Wenn die Projektseminare A, B, C in dieser
  Reihenfolge ausgewählt werden, Dann ist A der Erstwunsch, B der Zweitwunsch und C der Drittwunsch.

### Grenzwerte
- AK2-G1: Gegeben dieselben Testdaten; in der Seminarübersicht steht A vor B (Änderung: die Projektseminare
  werden in der Reihenfolge B, A, C ausgewählt). Dann ist B der Erstwunsch, A der Zweitwunsch und C der
  Drittwunsch – die Kennzeichnung folgt der Auswahl des Studierenden, nicht der Reihenfolge der
  Seminarübersicht.

### Fehlerfälle
- keiner, weil die Eindeutigkeit der Kennzeichnung nur bei angenommener Auswahl relevant ist; die Ablehnung
  ungültiger Auswahlen ist unter AK4 und AK5 abgedeckt.

## AK3: Die Reihenfolge der Wünsche kann geändert werden.

### Normalfall
- AK3-N1: Gegeben eine angenommene Auswahl (Erstwunsch A, Zweitwunsch B, Drittwunsch C). Wenn Erst- und
  Zweitwunsch vertauscht werden (neue Reihenfolge B, A, C), Dann ist B der Erstwunsch, A der Zweitwunsch und
  C bleibt der Drittwunsch.

### Grenzwerte
- AK3-G1: Gegeben dieselbe angenommene Auswahl (Änderung: vollständige Umkehrung). Wenn die Reihenfolge auf
  C, B, A geändert wird, Dann ist C der Erstwunsch, B der Zweitwunsch und A der Drittwunsch.

### Fehlerfälle
- keiner, weil ein zeitlicher Ausschluss von Änderungen nicht ableitbar ist – offene Frage
  „Bis zu welchem Zeitpunkt können Studierende ihre Priorisierung ändern?" (siehe Offene Punkte). Ohne
  beantwortete Frist gibt es keinen ablehnbaren Änderungsversuch.

## AK4: Ein Projektseminar kann nicht mehrfach ausgewählt werden.

### Normalfall
- AK4-N1: Gegeben drei unterschiedliche, aktuell angebotene Projektseminare (A, B, C). Wenn sie ausgewählt
  werden, Dann wird die Auswahl angenommen – die Regel blockiert keine gültige Auswahl.

### Grenzwerte
- AK4-G1: Gegeben dieselben Testdaten (Änderung: genau eine Dublette – Zweitwunsch ist dasselbe
  Projektseminar wie der Erstwunsch, Drittwunsch C bleibt unterschiedlich). Wenn die Auswahl übergeben wird,
  Dann wird sie abgelehnt (Fehlerart: „Projektseminar mehrfach ausgewählt").

### Fehlerfälle
- AK4-F1: Gegeben dieselben Testdaten (Änderung: alle drei Wünsche sind dasselbe Projektseminar A). Wenn die
  Auswahl übergeben wird, Dann wird sie abgelehnt (Fehlerart: „Projektseminar mehrfach ausgewählt").

## AK5: Nicht angebotene Projektseminare können nicht ausgewählt werden.

### Normalfall
- AK5-N1: Gegeben drei unterschiedliche, aktuell angebotene Projektseminare (A, B, C). Wenn sie ausgewählt
  werden, Dann wird die Auswahl angenommen – der Abgleich schlägt nur bei tatsächlich nicht angebotenen
  Projektseminaren an.

### Grenzwerte
- AK5-G1: Gegeben dieselben Testdaten (Änderung: der Drittwunsch ist das Projektseminar F, das aktuell nicht
  angeboten wird). Wenn die Auswahl übergeben wird, Dann wird sie abgelehnt (Fehlerart: „Projektseminar
  nicht angeboten") – die Prüfung gilt an jeder Wunschposition, auch an der niedrigsten.

### Fehlerfälle
- AK5-F1: Gegeben dieselben Testdaten (Änderung: der Erstwunsch ist das Projektseminar F, das aktuell nicht
  angeboten wird). Wenn die Auswahl übergeben wird, Dann wird sie abgelehnt (Fehlerart: „Projektseminar
  nicht angeboten").

## AK6: Die aktuelle Auswahl wird übersichtlich dargestellt.

„Übersichtlich" betrifft nur die Darstellung – keine Testfälle. Ein Mensch prüft die Darstellung.

## AK7: Unvollständige oder ungültige Auswahlen werden verständlich gekennzeichnet.

„Verständlich gekennzeichnet" betrifft nur die Darstellung – keine Testfälle. Ein Mensch prüft die
Kennzeichnung. Die fachliche Seite ist abgedeckt: ungültige Auswahlen (Mehrfachauswahl, nicht angeboten)
lehnen AK4-G1/F1 und AK5-G1/F1 ab. Ob es „unvollständige" Auswahlen überhaupt geben kann, hängt an der
offenen Frage „Müssen immer genau drei Wünsche angegeben werden?" (siehe Offene Punkte).

## Offene Punkte

Unbeantwortet (das Issue hat keine Kommentare):

- „Müssen immer genau drei Wünsche angegeben werden?" – betrifft AK1 (Fehlerfall „weniger als drei Wünsche"
  nicht ableitbar) und AK7 (ob es „unvollständige" Auswahlen gibt).
- „Was passiert, wenn weniger als drei Projektseminare angeboten werden?" – AK1-G1 prüft nur den Fall
  „genau drei angeboten"; das Verhalten bei weniger als drei bleibt offen.
- „Bis zu welchem Zeitpunkt können Studierende ihre Priorisierung ändern?" – betrifft AK3 (Fehlerfall
  „Änderung nach Frist" nicht ableitbar).
