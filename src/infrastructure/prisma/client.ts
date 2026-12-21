import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from './generated/client.ts'

export function createPrismaClient(connectionString = process.env.DATABASE_URL): PrismaClient {
  if (!connectionString) throw new Error('DATABASE_URL fehlt, siehe .env.example')
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) })
}
