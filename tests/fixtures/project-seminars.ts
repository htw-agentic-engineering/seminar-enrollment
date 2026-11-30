// Testdaten laut Testfall-Plan zu #25 (US-004: Erst-, Zweit- und Drittwunsch auswählen):
// „fünf aktuell angebotene Projektseminare A–E und ein weiteres Projektseminar F,
// das aktuell nicht angeboten wird. Gültige Auswahl im Normalfall: A, B, C (in dieser
// Reihenfolge gewählt)."

export interface ProjectSeminar {
  title: string;
  number: string;
  professor: string;
}

export const projectSeminarA: ProjectSeminar = {
  title: 'Verteilte Systeme',
  number: 'A',
  professor: 'Prof. Dr. Anna Weber',
};

export const projectSeminarB: ProjectSeminar = {
  title: 'Maschinelles Lernen',
  number: 'B',
  professor: 'Prof. Dr. Bernd Klein',
};

export const projectSeminarC: ProjectSeminar = {
  title: 'Usability Engineering',
  number: 'C',
  professor: 'Prof. Dr. Clara Sommer',
};

export const projectSeminarD: ProjectSeminar = {
  title: 'Datenbanksysteme',
  number: 'D',
  professor: 'Prof. Dr. Daniel Vogel',
};

export const projectSeminarE: ProjectSeminar = {
  title: 'IT-Sicherheit',
  number: 'E',
  professor: 'Prof. Dr. Eva Lang',
};

export const projectSeminarF: ProjectSeminar = {
  title: 'Kryptographie',
  number: 'F',
  professor: 'Prof. Dr. Frank Unger',
};

// Liste der aktuell angebotenen Projektseminare (Seminarübersicht).
// In dieser Reihenfolge steht A vor B – relevant für AK2-G1.
export const offeredProjectSeminars: ProjectSeminar[] = [
  projectSeminarA,
  projectSeminarB,
  projectSeminarC,
  projectSeminarD,
  projectSeminarE,
];

// Projektseminar F, das aktuell nicht angeboten wird.
export const notOfferedProjectSeminar: ProjectSeminar = projectSeminarF;

// Gültige Auswahl im Normalfall: A, B, C (in dieser Reihenfolge gewählt).
export const validSelection: ProjectSeminar[] = [
  projectSeminarA,
  projectSeminarB,
  projectSeminarC,
];
