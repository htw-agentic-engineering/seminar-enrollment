---
description: Schritt 2 – schlägt je Akzeptanzkriterium Testfälle vor (Normalfall, Grenzwerte, Fehlerfälle)
agent: test-writer
---

Aufruf: `/test-plan <Issue-Nummer>`. Hier ist das Issue mit allen Kommentaren:

!`gh issue view $1 --comments`

## Aufgabe

Leite aus den nummerierten Akzeptanzkriterien Testfälle ab. Schreibe noch keine Tests.

Lege die Datei `docs/plans/issue-$1-testfaelle.md` mit genau diesem Aufbau an:

```markdown
# Testfälle zu #<Nummer>: <Titel>

Status: Entwurf – Freigabe über das Label `testfaelle:freigegeben` am Issue

## Schnittstelle

Was die Tests aufrufen: Modul, Funktion, Eingabe, Ergebnis, mögliche Fehler.
Nur so viel, wie die Akzeptanzkriterien verlangen. Begriffe aus dem Glossar.

## AK1: <Text des Kriteriums>

### Normalfall
- AK1-N1: Gegeben … Wenn … Dann …

### Grenzwerte
- AK1-G1: Gegeben … Wenn … Dann …

### Fehlerfälle
- AK1-F1: Gegeben … Wenn … Dann …

## Offene Punkte
- Was aus den Akzeptanzkriterien nicht eindeutig hervorgeht.
```

## Regeln

- Jedes Akzeptanzkriterium bekommt alle drei Gruppen. Gibt es in einer Gruppe keinen sinnvollen Fall, schreibe „keiner, weil …“.
- Jeder Testfall ändert gegenüber dem Normalfall genau eine Sache.
- Erfinde keine fachlichen Regeln. Was fehlt, kommt unter „Offene Punkte“.
- Zum Schluss: Fasse in drei Zeilen zusammen, wie viele Testfälle es je AK gibt und welche offenen Punkte ein Mensch klären muss.
