import type { Assignment } from '../domain/assignment.ts'

export interface AssignmentRepository {
  findAll(): Promise<Assignment[]>
  /** Ersetzt alle Zuteilungen in einem Schritt, z. B. durch einen neuen Vorschlag. */
  replaceAll(assignments: Assignment[]): Promise<void>
}
