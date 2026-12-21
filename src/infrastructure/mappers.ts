// Übersetzt Datenbankzeilen in Domain-Objekte, damit Prisma-Typen in infrastructure bleiben (ADR-003).
import type { Application } from '../domain/application.ts'
import type { Assignment } from '../domain/assignment.ts'
import type { ProjectSeminar } from '../domain/project-seminar.ts'
import type { User } from '../domain/user.ts'
import type * as db from './prisma/generated/client.ts'

export const toProjectSeminar = (row: db.ProjectSeminar): ProjectSeminar => ({
  id: row.id,
  number: row.number,
  title: row.title,
  professor: row.professor,
  capacity: row.capacity,
  professorUserId: row.professorUserId ?? undefined,
})

export const toApplication = (row: db.Application): Application => ({
  id: row.id,
  sNumber: row.sNumber,
  firstChoice: row.firstChoiceId,
  secondChoice: row.secondChoiceId,
  thirdChoice: row.thirdChoiceId,
  motivationLetter: row.motivationLetter,
  status: row.status,
  submittedAt: row.submittedAt,
})

export const toAssignment = (row: db.Assignment): Assignment => ({
  sNumber: row.sNumber,
  projectSeminarId: row.projectSeminarId,
  manual: row.manual,
})

export const toUser = (row: db.User): User => ({
  id: row.id,
  loginName: row.loginName,
  displayName: row.displayName,
  role: row.role,
  eligible: row.eligible,
})
