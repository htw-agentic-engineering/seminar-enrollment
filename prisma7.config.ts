import { existsSync } from 'node:fs'
import { defineConfig } from 'prisma/config'

if (existsSync('.env')) process.loadEnvFile('.env')

export default defineConfig({
  schema: 'src/infrastructure/prisma/schema.prisma',
  migrations: {
    path: 'src/infrastructure/prisma/migrations',
    seed: 'node src/infrastructure/prisma/seed.ts',
  },
  // Leer erlaubt: "prisma generate" (z. B. in der CI) braucht keine Datenbank.
  datasource: { url: process.env.DATABASE_URL ?? '' },
})
