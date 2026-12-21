import type { AssignmentRepository } from '../application/assignment-repository.ts'
import type { Assignment } from '../domain/assignment.ts'
import { toAssignment } from './mappers.ts'
import type { PrismaClient } from './prisma/generated/client.ts'

export class PrismaAssignmentRepository implements AssignmentRepository {
  private readonly prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  async findAll(): Promise<Assignment[]> {
    const rows = await this.prisma.assignment.findMany({ orderBy: { sNumber: 'asc' } })
    return rows.map(toAssignment)
  }

  async assignManually(sNumber: string, projectSeminarId: string): Promise<void> {
    await this.prisma.assignment.upsert({
      where: { sNumber },
      create: { sNumber, projectSeminarId, manual: true },
      update: { projectSeminarId, manual: true },
    })
  }

  async remove(sNumber: string): Promise<void> {
    await this.prisma.assignment.deleteMany({ where: { sNumber } })
  }

  async replaceProposal(proposal: Omit<Assignment, 'manual'>[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.assignment.deleteMany({ where: { manual: false } })
      const kept = new Set((await tx.assignment.findMany()).map((row) => row.sNumber))
      await tx.assignment.createMany({
        data: proposal
          .filter((a) => !kept.has(a.sNumber))
          .map(({ sNumber, projectSeminarId }) => ({ sNumber, projectSeminarId, manual: false })),
      })
    })
  }
}
