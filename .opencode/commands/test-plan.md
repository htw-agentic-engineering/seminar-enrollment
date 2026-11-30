---
description: Schritt 2 – schlägt je Akzeptanzkriterium Testfälle vor (Normalfall, Grenzwerte, Fehlerfälle)
agent: test-writer
---

Aufruf: `/test-plan <Issue-Nummer>`. Hier ist das Issue mit allen Kommentaren:

!`gh issue view $1 --comments 2>&1`

## Aufgabe

Leite aus den nummerierten Akzeptanzkriterien Testfälle ab. Schreibe noch keine Tests.

Lege die Datei `docs/plans/issue-$1-testfaelle.md` mit genau diesem Aufbau an:

```markdown
# Testfälle zu #<Nummer>: <Titel>

Status: Entwurf – Freigabe über das Label `testfaelle:freigegeben` am Issue

## Schnittstelle

Was die Tests aufrufen: Modul, Funktion, Eingabe, Ergebnis, mögliche Fehler.
Nur so viel, wie die Akzeptanzkriterien verlangen. Begriffe aus dem Glossar.

## Übersicht der Akzeptanzkriterien

| Nr | Akzeptanzkriterium (wörtlich aus dem Issue) | Ebene | Einordnung |
| --- | --- | --- | --- |
| AK1 | … | Domain / Application / Oberfläche | testbar / Mensch prüft / blockiert durch offene Frage |

## Umfang dieses Durchlaufs
<!-- Ein Mensch hakt vor der Freigabe an, welche AK jetzt als Tests geschrieben werden. -->
- [ ] AK1
- [ ] AK2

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

- Die Akzeptanzkriterien im Issue sind nicht nummeriert. Nummeriere sie in der Reihenfolge im Issue
  (das erste ist AK1) und übernimm den Text jedes AK wörtlich in den Plan.
- Nutze auch die Regeln aus dem Abschnitt „Specification“ des Issues, aber nur, wenn ein AK sie betrifft.
- Ordne jedes AK einer Ebene zu: Domain, Application oder Oberfläche.
- AK, die nur die Darstellung betreffen (z. B. übersichtlich, verständlich, auf mobilen Geräten),
  bekommen keine Testfälle. Ordne sie als „Mensch prüft“ ein.
- Übernimm die „Offene Fragen“ aus dem Issue und Antworten aus den Kommentaren unter „Offene Punkte“.
  Hängt ein AK von einer noch unbeantworteten Frage ab, ordne es als „blockiert durch offene Frage“ ein
  und leite dafür keine Testfälle ab.
- Lass unter „Umfang dieses Durchlaufs“ alle Kästchen leer. Das Anhaken ist Aufgabe des Menschen.
- Jedes testbare Akzeptanzkriterium bekommt alle drei Gruppen. Gibt es in einer Gruppe keinen sinnvollen Fall, schreibe „keiner, weil …“.
- Jeder Testfall ändert gegenüber dem Normalfall genau eine Sache.
- Erfinde keine fachlichen Regeln. Was fehlt, kommt unter „Offene Punkte“.
- Zum Schluss: Fasse in drei Zeilen zusammen, wie viele Testfälle es je AK gibt, welche AK „Mensch prüft“
  oder „blockiert“ sind und welche offenen Punkte ein Mensch klären muss.
