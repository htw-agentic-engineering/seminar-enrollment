import { describe, expect, it } from 'vitest'
import { APPLICATION_STATUSES, type Application } from '../../src/domain/application.ts'
import { ROLES, type Role } from '../../src/domain/user.ts'
import { testdata } from '../fixtures/testdata.ts'

const { users, projectSeminars, applications } = testdata
const withRole = (role: Role) => users.filter((u) => u.role === role)
const choicesOf = (a: Application) => [a.firstChoice, a.secondChoice, a.thirdChoice]
const interestedIn = (seminarId: string) => applications.filter((a) => choicesOf(a).includes(seminarId))

describe('Testdaten: abgedeckte Fälle', () => {
  it('enthalten ein Projektseminar mit freien Plätzen, auch wenn alle Interessierten kämen', () => {
    expect(projectSeminars.some((s) => interestedIn(s.id).length < s.capacity)).toBe(true)
  })

  it('enthalten ein überbuchtes Projektseminar (mehr Erstwünsche als Plätze)', () => {
    const overbooked = projectSeminars.filter(
      (s) => applications.filter((a) => a.firstChoice === s.id).length > s.capacity,
    )
    expect(overbooked.length).toBeGreaterThan(0)
  })

  it('enthalten unerfüllbare Wünsche: mehr Studierende als Plätze in denselben drei Seminaren', () => {
    const groups = new Map<string, number>()
    for (const a of applications) {
      const key = choicesOf(a).sort().join('|')
      groups.set(key, (groups.get(key) ?? 0) + 1)
    }
    const unsatisfiable = [...groups].filter(([key, students]) => {
      const places = projectSeminars
        .filter((s) => key.split('|').includes(s.id))
        .reduce((sum, s) => sum + s.capacity, 0)
      return students > places
    })
    // Daraus folgt: Mindestens eine Person bleibt bei jedem Verfahren ohne Zuteilung.
    expect(unsatisfiable.length).toBeGreaterThan(0)
  })
})

describe('Testdaten: realistische Größenordnung', () => {
  it('haben 10 bis 12 Projektseminare mit je 6 Plätzen und 60 bis 72 Studierende', () => {
    expect(projectSeminars.length).toBeGreaterThanOrEqual(10)
    expect(projectSeminars.length).toBeLessThanOrEqual(12)
    for (const s of projectSeminars) expect(s.capacity).toBe(6)
    expect(applications.length).toBeGreaterThanOrEqual(60)
    expect(applications.length).toBeLessThanOrEqual(72)
  })

  it('haben mehr Studierende als Plätze, damit der Grenzfall prüfbar ist', () => {
    const places = projectSeminars.reduce((sum, s) => sum + s.capacity, 0)
    expect(applications.length).toBeGreaterThan(places)
  })

  it('haben eindeutige Einreichungszeitpunkte, damit "zuletzt beworben" eindeutig ist', () => {
    const times = applications.map((a) => a.submittedAt.getTime())
    for (const t of times) expect(Number.isNaN(t)).toBe(false)
    expect(new Set(times).size).toBe(times.length)
  })
})

describe('Testdaten: in sich stimmig', () => {
  it('verweisen nur auf vorhandene Projektseminare', () => {
    const ids = new Set(projectSeminars.map((s) => s.id))
    for (const a of applications) for (const c of choicesOf(a)) expect(ids).toContain(c)
  })

  it('haben je Bewerbung drei verschiedene Wünsche', () => {
    for (const a of applications) expect(new Set(choicesOf(a)).size).toBe(3)
  })

  it('haben eindeutige ids, Nummern und S-Nummern', () => {
    const unique = (values: string[]) => expect(new Set(values).size).toBe(values.length)
    unique(projectSeminars.map((s) => s.id))
    unique(projectSeminars.map((s) => s.number))
    unique(applications.map((a) => a.id))
    unique(applications.map((a) => a.sNumber))
  })

  it('nutzen erkennbar erfundene S-Nummern und gültige Statuswerte', () => {
    for (const a of applications) {
      expect(a.sNumber).toMatch(/^s00000\d\d$/)
      expect(APPLICATION_STATUSES).toContain(a.status)
    }
  })

  it('haben positive Platzkapazitäten', () => {
    for (const s of projectSeminars) expect(s.capacity).toBeGreaterThan(0)
  })
})

describe('Testdaten: Demo-Nutzer und Rollen', () => {
  it('enthalten jede Rolle und mindestens zwei Professoren, um getrennte Ansichten zu prüfen', () => {
    for (const role of ROLES) expect(withRole(role).length).toBeGreaterThan(0)
    expect(withRole('PROFESSOR').length).toBeGreaterThan(1)
    for (const u of users) expect(ROLES).toContain(u.role)
  })

  it('enthalten eine Administration, die selbst ein Projektseminar betreut', () => {
    const admins = new Set(withRole('ADMINISTRATION').map((u) => u.id))
    expect(projectSeminars.some((s) => admins.has(s.professorUserId ?? ''))).toBe(true)
  })

  it('haben eindeutige Anmeldekennungen', () => {
    expect(new Set(users.map((u) => u.loginName)).size).toBe(users.length)
  })

  it('ordnen jedes Projektseminar dem passenden Professor zu', () => {
    for (const s of projectSeminars) {
      const professor = users.find((u) => u.id === s.professorUserId && u.role !== 'STUDENT')
      expect(professor?.displayName).toBe(s.professor)
    }
  })

  it('haben zu jeder Bewerbung einen berechtigten Studierenden', () => {
    for (const a of applications) {
      expect(withRole('STUDENT').find((u) => u.loginName === a.sNumber)?.eligible).toBe(true)
    }
  })

  it('enthalten einen Studierenden ohne Bewerbung und einen ohne Berechtigung', () => {
    const applicants = new Set(applications.map((a) => a.sNumber))
    expect(withRole('STUDENT').some((u) => u.eligible && !applicants.has(u.loginName))).toBe(true)
    expect(withRole('STUDENT').some((u) => !u.eligible)).toBe(true)
  })

  it('enthalten keine Passwörter', () => {
    for (const u of users) expect(Object.keys(u).join()).not.toMatch(/password|passwort/i)
  })
})
