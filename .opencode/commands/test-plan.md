---
description: Schritt 2 – schlägt je Akzeptanzkriterium Testfälle vor und legt Übersicht und ausführlichen Plan an
agent: test-writer
---

Aufruf: `/test-plan <Issue-Nummer>`. Hier ist das Issue mit allen Kommentaren:

!`gh issue view $1 --comments 2>&1`

## Aufgabe

Leite aus den Akzeptanzkriterien Testfälle ab. Schreibe noch keine Tests.

Gibt es `docs/plans/issue-$1-testfaelle.md` schon, brich ab und antworte nur mit
„Für #$1 gibt es schon einen Testfall-Plan. Offene Fragen klärst du mit /test-clarify $1.“

Sonst lege **zwei Dateien** an.

### Datei 1: `docs/plans/issue-$1-testfaelle_ausfuehrlich.md` (vollständiger Plan)

```markdown
# Testfälle zu #<Nummer>: <Titel> – ausführlich

Übersicht für die Freigabe: `docs/plans/issue-<Nummer>-testfaelle.md`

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

### Q1: <Frage in einem Satz>
- Betrifft: AK…
- Erklärung: warum die Frage für die Tests wichtig ist und welche Testfälle davon abhängen.
- Status: offen
```

### Datei 2: `docs/plans/issue-$1-testfaelle.md` (kurze Übersicht für die Freigabe)

Nur diese drei Abschnitte, keine Testfälle, keine Schnittstelle, keine Erklärungen:

```markdown
# Testfälle zu #<Nummer>: <Titel> – Übersicht

Status: Entwurf – Freigabe über das Label `testfaelle:freigegeben` am Issue
Alle Testfälle: `docs/plans/issue-<Nummer>-testfaelle_ausfuehrlich.md`

## Übersicht der Akzeptanzkriterien

| Nr | Akzeptanzkriterium | Ebene | Einordnung | Testfälle |
| --- | --- | --- | --- | --- |
| AK1 | … | Domain / Application / Oberfläche | testbar / Mensch prüft / blockiert durch Q… | Anzahl |

## Umfang dieses Durchlaufs
<!-- Ein Mensch hakt vor der Freigabe an, welche AK jetzt als Tests geschrieben werden. -->
- [ ] AK1
- [ ] AK2

## Offene Punkte

| Nr | Frage | Betrifft | Status |
| --- | --- | --- | --- |
| Q1 | <Frage in einem Satz> | AK… | offen |

Offene Fragen im Terminal klären: `/test-clarify <Nummer>`
```

## Regeln

- Die Akzeptanzkriterien im Issue sind nicht nummeriert. Nummeriere sie in der Reihenfolge im Issue
  (das erste ist AK1) und übernimm den Text jedes AK wörtlich.
- Nutze auch die Regeln aus dem Abschnitt „Specification“ des Issues, aber nur, wenn ein AK sie betrifft.
- Ordne jedes AK einer Ebene zu: Domain, Application oder Oberfläche.
- AK, die nur die Darstellung betreffen (z. B. übersichtlich, verständlich, auf mobilen Geräten),
  bekommen keine Testfälle. Ordne sie als „Mensch prüft“ ein.
- Übernimm die „Offene Fragen“ aus dem Issue und ergänze eigene. Nummeriere alle als Q1, Q2 …
  Stehen im Issue schon Antworten (Kommentare), setze den Status auf „beantwortet: <Antwort kurz>“.
- Hängt ein AK von einer unbeantworteten Frage ab, ordne es als „blockiert durch Q…“ ein
  und leite dafür keine Testfälle ab.
- Jede Frage in der Übersicht ist **ein kurzer Satz**. Die Erklärung steht nur im ausführlichen Plan.
- Lass unter „Umfang dieses Durchlaufs“ alle Kästchen leer. Das Anhaken ist Aufgabe des Menschen.
- Jedes testbare Akzeptanzkriterium bekommt alle drei Gruppen. Gibt es in einer Gruppe keinen sinnvollen Fall, schreibe „keiner, weil …“.
- Prüft ein Testfall genau dasselbe wie ein Testfall eines anderen AK, verweise darauf („wie AK1-N1“) statt ihn doppelt anzulegen.
- Jeder Testfall ändert gegenüber dem Normalfall genau eine Sache.
- Erfinde keine fachlichen Regeln. Was fehlt, kommt unter „Offene Punkte“.
- Zum Schluss im Chat, höchstens drei Zeilen: Anzahl Testfälle, welche AK „Mensch prüft“ oder „blockiert“ sind, wie viele Fragen offen sind.
  Sind Fragen offen, ende mit: „Offene Fragen klären: /test-clarify $1“.
