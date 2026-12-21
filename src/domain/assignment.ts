/** Zuteilung. Je S-Nummer gibt es höchstens eine. */
export interface Assignment {
  sNumber: string
  projectSeminarId: string
  /** Von der Administration gesetzt. Bleibt bei einem neuen Vorschlag des Algorithmus erhalten. */
  manual: boolean
}
