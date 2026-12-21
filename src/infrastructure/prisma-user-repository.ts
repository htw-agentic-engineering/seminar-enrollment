import type { UserRepository } from '../application/user-repository.ts'
import type { User } from '../domain/user.ts'
import { toUser } from './mappers.ts'
import type { PrismaClient } from './prisma/generated/client.ts'

export class PrismaUserRepository implements UserRepository {
  private readonly prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  async findAll(): Promise<User[]> {
    const rows = await this.prisma.user.findMany({ orderBy: { loginName: 'asc' } })
    return rows.map(toUser)
  }

  async findByLoginName(loginName: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { loginName } })
    return row ? toUser(row) : null
  }
}
