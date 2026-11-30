// Tests zu #25: US-004: Erst-, Zweit- und Drittwunsch auswählen
// Grundlage: docs/plans/issue-25-testfaelle.md, Umfang dieses Durchlaufs: AK1–AK5
// (AK6/AK7 betreffen nur die Oberfläche – „Mensch prüft", keine Testfälle).
//
// Schnittstelle laut Testfall-Plan: die fachliche Regel auf Domain-Ebene, die die
// Wünsche einer Bewerbung festlegt und ändert. Eingabe: die drei ausgewählten
// Projektseminare in Wunschreihenfolge sowie die Liste der aktuell angebotenen
// Projektseminare. Das Ändern der Reihenfolge (AK3) erfolgt als Aufruf mit neuer
// Wunschreihenfolge für die bereits gewählten Projektseminare.
// Ergebnis: die gekennzeichneten Wünsche der Bewerbung – Erstwunsch, Zweitwunsch, Drittwunsch.

import { describe, expect, it } from 'vitest';

import {
  notOfferedProjectSeminar,
  offeredProjectSeminars,
  projectSeminarA,
  projectSeminarB,
  projectSeminarC,
  validSelection,
} from '../fixtures/project-seminars';

import { setApplicationChoices } from '../../src/domain/application-choices';

describe('US-004: Erst-, Zweit- und Drittwunsch auswählen', () => {
  describe('AK1: Studierende können drei Projektseminare auswählen.', () => {
    it('AK1-N1: drei unterschiedliche angebotene Projektseminare werden angenommen', () => {
      // Gegeben: fünf aktuell angebotene Projektseminare (Normalfall aus tests/fixtures)
      // Wenn: die Projektseminare A, B, C in dieser Reihenfolge ausgewählt werden (genau ein Aufruf)
      const result = setApplicationChoices({
        selected: validSelection,
        offered: offeredProjectSeminars,
      });
      // Dann: die Auswahl wird angenommen
      expect(result).toEqual({
        firstChoice: projectSeminarA,
        secondChoice: projectSeminarB,
        thirdChoice: projectSeminarC,
      });
    });

    it('AK1-G1: bei genau drei angebotenen Projektseminaren werden genau diese drei angenommen', () => {
      // Gegeben: Normalfall, eine Änderung: die Angebotsliste ist auf genau drei verkürzt (A, B, C)
      const genauDreiAngebotene = offeredProjectSeminars.slice(0, 3);
      // Wenn: genau diese drei ausgewählt werden (genau ein Aufruf)
      const result = setApplicationChoices({
        selected: validSelection,
        offered: genauDreiAngebotene,
      });
      // Dann: die Auswahl wird angenommen
      expect(result).toEqual({
        firstChoice: projectSeminarA,
        secondChoice: projectSeminarB,
        thirdChoice: projectSeminarC,
      });
    });
  });

  describe('AK2: Die drei ausgewählten Projektseminare werden eindeutig als Erst-, Zweit- und Drittwunsch gekennzeichnet.', () => {
    it('AK2-N1: A, B, C in dieser Reihenfolge ergeben Erstwunsch, Zweitwunsch und Drittwunsch', () => {
      // Gegeben: fünf aktuell angebotene Projektseminare (Normalfall aus tests/fixtures)
      // Wenn: die Projektseminare A, B, C in dieser Reihenfolge ausgewählt werden (genau ein Aufruf)
      const result = setApplicationChoices({
        selected: validSelection,
        offered: offeredProjectSeminars,
      });
      // Dann: A ist Erstwunsch, B ist Zweitwunsch, C ist Drittwunsch
      expect(result).toEqual({
        firstChoice: projectSeminarA,
        secondChoice: projectSeminarB,
        thirdChoice: projectSeminarC,
      });
    });

    it('AK2-G1: Kennzeichnung folgt der Auswahl, nicht der Reihenfolge der Seminarübersicht', () => {
      // Gegeben: Normalfall – in der Seminarübersicht steht A vor B
      // Änderung: die Projektseminare werden in der Reihenfolge B, A, C ausgewählt
      // Wenn: genau ein Aufruf
      const result = setApplicationChoices({
        selected: [projectSeminarB, projectSeminarA, projectSeminarC],
        offered: offeredProjectSeminars,
      });
      // Dann: B ist Erstwunsch, A ist Zweitwunsch, C ist Drittwunsch
      expect(result).toEqual({
        firstChoice: projectSeminarB,
        secondChoice: projectSeminarA,
        thirdChoice: projectSeminarC,
      });
    });
  });

  describe('AK3: Die Reihenfolge der Wünsche kann geändert werden.', () => {
    it('AK3-N1: Erst- und Zweitwunsch können vertauscht werden', () => {
      // Gegeben: angenommene Auswahl mit Erstwunsch A, Zweitwunsch B, Drittwunsch C
      // (die bereits gewählten Projektseminare A, B, C aus dem Normalfall)
      // Wenn: die Reihenfolge als Aufruf mit neuer Wunschreihenfolge geändert wird: B, A, C
      const result = setApplicationChoices({
        selected: [projectSeminarB, projectSeminarA, projectSeminarC],
        offered: offeredProjectSeminars,
      });
      // Dann: B ist Erstwunsch, A ist Zweitwunsch, C bleibt Drittwunsch
      expect(result).toEqual({
        firstChoice: projectSeminarB,
        secondChoice: projectSeminarA,
        thirdChoice: projectSeminarC,
      });
    });

    it('AK3-G1: die Reihenfolge kann vollständig umgekehrt werden', () => {
      // Gegeben: dieselbe angenommene Auswahl (Erstwunsch A, Zweitwunsch B, Drittwunsch C)
      // Änderung: vollständige Umkehrung der Reihenfolge
      // Wenn: die Reihenfolge als Aufruf mit neuer Wunschreihenfolge geändert wird: C, B, A
      const result = setApplicationChoices({
        selected: [projectSeminarC, projectSeminarB, projectSeminarA],
        offered: offeredProjectSeminars,
      });
      // Dann: C ist Erstwunsch, B ist Zweitwunsch, A ist Drittwunsch
      expect(result).toEqual({
        firstChoice: projectSeminarC,
        secondChoice: projectSeminarB,
        thirdChoice: projectSeminarA,
      });
    });
  });

  describe('AK4: Ein Projektseminar kann nicht mehrfach ausgewählt werden.', () => {
    it('AK4-N1: drei unterschiedliche Projektseminare werden nicht blockiert', () => {
      // Gegeben: drei unterschiedliche, aktuell angebotene Projektseminare (A, B, C)
      // Wenn: sie ausgewählt werden (genau ein Aufruf)
      const result = setApplicationChoices({
        selected: validSelection,
        offered: offeredProjectSeminars,
      });
      // Dann: die Auswahl wird angenommen – die Regel blockiert keine gültige Auswahl
      expect(result).toEqual({
        firstChoice: projectSeminarA,
        secondChoice: projectSeminarB,
        thirdChoice: projectSeminarC,
      });
    });

    it('AK4-G1: Dublette – Zweitwunsch ist dasselbe Projektseminar wie der Erstwunsch – wird abgelehnt', () => {
      // Gegeben: Normalfall, eine Änderung: genau eine Dublette – Zweitwunsch ist dasselbe
      // Projektseminar wie der Erstwunsch, Drittwunsch C bleibt unterschiedlich
      // Wenn: genau ein Aufruf
      const DubletteFestlegen = () =>
        setApplicationChoices({
          selected: [projectSeminarA, projectSeminarA, projectSeminarC],
          offered: offeredProjectSeminars,
        });
      // Dann: die Auswahl wird abgelehnt (Fehlerart: „Projektseminar mehrfach ausgewählt")
      expect(DubletteFestlegen).toThrow('Projektseminar mehrfach ausgewählt');
    });

    it('AK4-F1: alle drei Wünsche sind dasselbe Projektseminar – wird abgelehnt', () => {
      // Gegeben: Normalfall, eine Änderung: alle drei Wünsche sind dasselbe Projektseminar A
      // Wenn: genau ein Aufruf
      const alleDreiGleicheFestlegen = () =>
        setApplicationChoices({
          selected: [projectSeminarA, projectSeminarA, projectSeminarA],
          offered: offeredProjectSeminars,
        });
      // Dann: die Auswahl wird abgelehnt (Fehlerart: „Projektseminar mehrfach ausgewählt")
      expect(alleDreiGleicheFestlegen).toThrow('Projektseminar mehrfach ausgewählt');
    });
  });

  describe('AK5: Nicht angebotene Projektseminare können nicht ausgewählt werden.', () => {
    it('AK5-N1: drei unterschiedliche angebotene Projektseminare passieren den Abgleich', () => {
      // Gegeben: drei unterschiedliche, aktuell angebotene Projektseminare (A, B, C)
      // Wenn: sie ausgewählt werden (genau ein Aufruf)
      const result = setApplicationChoices({
        selected: validSelection,
        offered: offeredProjectSeminars,
      });
      // Dann: die Auswahl wird angenommen – der Abgleich schlägt nur bei tatsächlich
      // nicht angebotenen Projektseminaren an
      expect(result).toEqual({
        firstChoice: projectSeminarA,
        secondChoice: projectSeminarB,
        thirdChoice: projectSeminarC,
      });
    });

    it('AK5-G1: nicht angebotenes Projektseminar als Drittwunsch wird abgelehnt', () => {
      // Gegeben: Normalfall, eine Änderung: der Drittwunsch ist das Projektseminar F,
      // das aktuell nicht angeboten wird
      // Wenn: genau ein Aufruf
      const nichtAngebotenAlsDrittwunsch = () =>
        setApplicationChoices({
          selected: [projectSeminarA, projectSeminarB, notOfferedProjectSeminar],
          offered: offeredProjectSeminars,
        });
      // Dann: die Auswahl wird abgelehnt (Fehlerart: „Projektseminar nicht angeboten")
      // – die Prüfung gilt an jeder Wunschposition, auch an der niedrigsten
      expect(nichtAngebotenAlsDrittwunsch).toThrow('Projektseminar nicht angeboten');
    });

    it('AK5-F1: nicht angebotenes Projektseminar als Erstwunsch wird abgelehnt', () => {
      // Gegeben: Normalfall, eine Änderung: der Erstwunsch ist das Projektseminar F,
      // das aktuell nicht angeboten wird
      // Wenn: genau ein Aufruf
      const nichtAngebotenAlsErstwunsch = () =>
        setApplicationChoices({
          selected: [notOfferedProjectSeminar, projectSeminarB, projectSeminarC],
          offered: offeredProjectSeminars,
        });
      // Dann: die Auswahl wird abgelehnt (Fehlerart: „Projektseminar nicht angeboten")
      expect(nichtAngebotenAlsErstwunsch).toThrow('Projektseminar nicht angeboten');
    });
  });
});
