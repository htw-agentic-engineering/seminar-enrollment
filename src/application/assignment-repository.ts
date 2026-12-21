import type { Assignment } from '../domain/assignment.ts'

export interface AssignmentRepository {
  findAll(): Promise<Assignment[]>
  /** Setzt oder ändert die Zuteilung einer Person von Hand. */
  assignManually(sNumber: string, projectSeminarId: string): Promise<void>
  /** Entfernt die Zuteilung einer Person. */
  remove(sNumber: string): Promise<void>
  /**
   * Ersetzt den Vorschlag des Algorithmus. Manuelle Zuteilungen bleiben erhalten.
   * Die dadurch belegten Plätze muss der Aufrufer vorher berücksichtigen.
   */
  replaceProposal(proposal: Omit<Assignment, 'manual'>[]): Promise<void>
}
