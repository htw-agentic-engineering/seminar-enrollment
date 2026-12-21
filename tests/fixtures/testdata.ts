import type { Application } from '../../src/domain/application.ts'
import type { ProjectSeminar } from '../../src/domain/project-seminar.ts'
import type { User } from '../../src/domain/user.ts'
import data from './testdata.json' with { type: 'json' }

/** Erfundene Daten. Einzige Quelle für das Seed-Skript und die Tests. */
export const testdata: { users: User[]; projectSeminars: ProjectSeminar[]; applications: Application[] } = {
  users: data.users as User[],
  projectSeminars: data.projectSeminars,
  // Die Statuswerte prüft tests/infrastructure/testdata.test.ts.
  applications: data.applications.map((a) => ({
    ...(a as Omit<Application, 'submittedAt'>),
    submittedAt: new Date(a.submittedAt),
  })),
}
