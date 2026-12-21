import type { ApplicationRepository } from '../application/application-repository.ts'
import type { Application } from '../domain/application.ts'
import { toApplication } from './mappers.ts'
import type { PrismaClient } from './prisma/generated/client.ts'

export class PrismaApplicationRepository implements ApplicationRepository {
  private readonly prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this.prisma = prisma
  }

  async findAll(): Promise<Application[]> {
    // Nach Einreichung sortiert: Wer sich zuletzt beworben hat, steht am Ende.
    // Die S-Nummer als zweites Kriterium hält die Reihenfolge wiederholbar (#66).
    const rows = await this.prisma.application.findMany({ orderBy: [{ submittedAt: 'asc' }, { sNumber: 'asc' }] })
    return rows.map(toApplication)
  }
}
