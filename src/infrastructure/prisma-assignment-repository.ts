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

  async replaceAll(assignments: Assignment[]): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.assignment.deleteMany(),
      this.prisma.assignment.createMany({ data: assignments }),
    ])
  }
}
