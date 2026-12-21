export const APPLICATION_STATUSES = ['SUBMITTED', 'IN_REVIEW', 'ASSIGNED'] as const

/** Glossar: Eingereicht, In Bearbeitung, Zugeteilt */
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

/** Bewerbung. Die drei Wünsche verweisen auf die id eines Projektseminars. */
export interface Application {
  id: string
  sNumber: string
  firstChoice: string
  secondChoice: string
  thirdChoice: string
  motivationLetter: string
  status: ApplicationStatus
  /** Einreichungszeitpunkt. Bei Platzmangel zählt die Reihenfolge der Einreichung. */
  submittedAt: Date
}
