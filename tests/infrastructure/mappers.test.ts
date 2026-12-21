import { describe, expect, it } from 'vitest'
import { toApplication, toProjectSeminar } from '../../src/infrastructure/mappers.ts'

describe('toApplication', () => {
  it('übersetzt die Fremdschlüssel in Erst-, Zweit- und Drittwunsch', () => {
    const application = toApplication({
      id: 'app-01',
      sNumber: 's0000001',
      firstChoiceId: 'ps-01',
      secondChoiceId: 'ps-02',
      thirdChoiceId: 'ps-03',
      motivationLetter: 'Text',
      status: 'SUBMITTED',
      submittedAt: new Date('2026-10-01T08:00:00Z'),
    })

    expect(application).toEqual({
      id: 'app-01',
      sNumber: 's0000001',
      firstChoice: 'ps-01',
      secondChoice: 'ps-02',
      thirdChoice: 'ps-03',
      motivationLetter: 'Text',
      status: 'SUBMITTED',
      submittedAt: new Date('2026-10-01T08:00:00Z'),
    })
  })
})

describe('toProjectSeminar', () => {
  it('lässt den betreuenden Nutzer weg, wenn keiner zugeordnet ist', () => {
    const row = { id: 'ps-01', number: 'PS-01', title: 'Titel', professor: 'Prof. Beispiel', capacity: 6 }

    expect(toProjectSeminar({ ...row, professorUserId: null }).professorUserId).toBeUndefined()
    expect(toProjectSeminar({ ...row, professorUserId: 'u-prof-01' }).professorUserId).toBe('u-prof-01')
  })
})
