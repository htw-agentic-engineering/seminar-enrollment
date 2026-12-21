## Was ändert sich?
<!-- Kurz in 1–3 Sätzen -->

## Bezug
<!-- Closes #<Issue-Nummer>. Bei einer Spezifikation ohne Code nur „Teil von #<Feature-Issue>“ -->
Closes #

## Größe
- [ ] Der PR gehört zu genau einem Issue

## Wie wurde der Agent genutzt?
<!-- Welches Modell? Was hat der Agent gemacht, was du selbst?
     Musstest du nachsteuern? Wo lag er daneben? -->

## Review-Agenten
- [ ] `/review` ist gelaufen (inkl. automatischer Nachprüfung durch `review-check`)

<!-- Jeden bestätigten Fund aus /review-check eintragen. „Keine bestätigten Funde“ ist auch ein Ergebnis.
     Belege und verworfene Funde stehen lokal in docs/reviews/issue-<Nr>/ (nicht committet). -->
- Durchläufe bis keine offenen Funde: 
| Fund | Behoben / Abgelehnt | Begründung bei Ablehnung |
| --- | --- | --- |
| | | |

- [ ] Punkte unter „Muss ein Mensch prüfen“ sind erledigt

## Wie wurde geprüft?
- [ ] Den Diff selbst gelesen
- [ ] Tests laufen lokal grün
- [ ] Tests selbst gelesen: Sie würden bei falschem Code fehlschlagen
- [ ] Zu jedem Akzeptanzkriterium gibt es mindestens einen Test
- [ ] Akzeptanzkriterien aus Issue bzw. Spezifikation geprüft
- [ ] Begriffe aus dem Glossar eingehalten
- [ ] Verhalten geändert? Dann ist die Spezifikation im selben Pull Request aktualisiert (oder nicht zutreffend)
- [ ] Commits folgen der Konvention aus der Teamcharta
- [ ] Doku bzw. README aktualisiert (oder nicht nötig)
- [ ] Ich kann die Änderungen erklären