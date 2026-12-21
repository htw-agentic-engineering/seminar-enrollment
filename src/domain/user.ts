export const ROLES = ['STUDENT', 'PROFESSOR', 'ADMINISTRATION'] as const

/** Glossar: Studierende, Professor, Administration */
export type Role = (typeof ROLES)[number]

/** Nutzer. Passwörter werden bewusst nicht gespeichert (ADR-004). */
export interface User {
  id: string
  /** Anmeldekennung. Bei Studierenden die S-Nummer. */
  loginName: string
  displayName: string
  role: Role
  /** Berechtigung zur Bewerbung. Nur für Studierende von Bedeutung. */
  eligible: boolean
}
