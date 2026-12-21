export interface ProjectSeminar {
  id: string
  number: string
  title: string
  professor: string
  /** Nutzer mit der Rolle PROFESSOR, der das Seminar betreut. */
  professorUserId?: string
  capacity: number
}
