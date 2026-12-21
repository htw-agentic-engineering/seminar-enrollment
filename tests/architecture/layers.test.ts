import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

function importsOf(layer: string): { file: string; target: string }[] {
  const dir = join('src', layer)
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.tsx?$/.test(f))
    .flatMap((f) => {
      const code = readFileSync(join(dir, f), 'utf8')
      const found = code.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)
      return [...found].map((m) => ({ file: join(dir, f), target: m[1] ?? '' }))
    })
}

const DATABASE = /prisma|^pg$/i

describe('Schichten (ADR-003)', () => {
  it('domain kennt weder Datenbank noch äußere Schichten', () => {
    const forbidden = importsOf('domain').filter(
      (i) => DATABASE.test(i.target) || /application|infrastructure|presentation|^next|^react/.test(i.target),
    )
    expect(forbidden).toEqual([])
  })

  it('application kennt weder Datenbank noch infrastructure oder Oberfläche', () => {
    const forbidden = importsOf('application').filter(
      (i) => DATABASE.test(i.target) || /infrastructure|presentation|^next|^react/.test(i.target),
    )
    expect(forbidden).toEqual([])
  })
})
