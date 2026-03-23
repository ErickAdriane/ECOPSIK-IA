export type TriageRequest = {
  employee_id: string
  free_text: string
}

export type TriageResponse = {
  risk_level: 'high' | 'medium' | 'low' | 'unknown' | string
  signals: string[]
  recommendation: string
  disclaimer: string
}
