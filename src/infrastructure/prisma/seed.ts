import { existsSync } from 'node:fs'
import { testdata } from '../../../tests/fixtures/testdata.ts'
import { createPrismaClient } from './client.ts'

if (existsSync('.env')) process.loadEnvFile('.env')

// Das Seed-Skript löscht alle Daten. Deshalb läuft es nur gegen eine lokale Datenbank.
const host = new URL(process.env.DATABASE_URL ?? 'postgresql://fehlt').hostname
if (host !== 'localhost' && host !== '127.0.0.1') {
  throw new Error(`Seed abgebrochen: DATABASE_URL zeigt nicht auf eine lokale Datenbank (${host}).`)
}

const prisma = createPrismaClient()
try {
  await prisma.$transaction([
    prisma.assignment.deleteMany(),
    prisma.application.deleteMany(),
    prisma.projectSeminar.deleteMany(),
    prisma.user.deleteMany(),
    prisma.user.createMany({ data: testdata.users }),
    prisma.projectSeminar.createMany({ data: testdata.projectSeminars }),
    prisma.application.createMany({
      data: testdata.applications.map(({ firstChoice, secondChoice, thirdChoice, ...rest }) => ({
        ...rest,
        firstChoiceId: firstChoice,
        secondChoiceId: secondChoice,
        thirdChoiceId: thirdChoice,
      })),
    }),
  ])
  console.log(
    `Seed fertig: ${testdata.users.length} Nutzer, ${testdata.projectSeminars.length} Projektseminare, ${testdata.applications.length} Bewerbungen.`,
  )
} finally {
  await prisma.$disconnect()
}
