import type { ProjectSeminarRepository } from '../application/project-seminar-repository.ts'
import type { ProjectSeminar } from '../domain/project-seminar.ts'
import { toProjectSeminar } from './mappers.ts'
import type { PrismaClient } from './prisma/generated/client.ts'

export class PrismaProjectSeminarRepository implements ProjectSeminarRepository {
  private readonly prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  async findAll(): Promise<ProjectSeminar[]> {
    const rows = await this.prisma.projectSeminar.findMany({ orderBy: { number: 'asc' } })
    return rows.map(toProjectSeminar)
  }
}
