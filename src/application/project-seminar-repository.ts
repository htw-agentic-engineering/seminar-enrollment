import type { ProjectSeminar } from '../domain/project-seminar.ts'

export interface ProjectSeminarRepository {
  findAll(): Promise<ProjectSeminar[]>
}
