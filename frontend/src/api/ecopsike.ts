import { http } from './client'
import type { TriageRequest, TriageResponse } from '../types/triage'

export async function getHealth(): Promise<{ status: string }> {
  const { data } = await http.get('/health')
  return data
}

export async function postTriage(payload: TriageRequest): Promise<TriageResponse> {
  const { data } = await http.post('/v1/triage', payload)
  return data
}
