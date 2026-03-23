import { http } from './client'
import type {
  DevWellAnalyzeRequest,
  DevWellAnalyzeResponse,
  DevWellCapabilitiesResponse,
  DevWellCapabilitiesUpdateRequest,
} from '../types/devwell'

export async function getDevWellCapabilities(): Promise<DevWellCapabilitiesResponse> {
  const { data } = await http.get('/v1/devwell/capabilities')
  return data
}

export async function postDevWellAnalyze(payload: DevWellAnalyzeRequest): Promise<DevWellAnalyzeResponse> {
  const { data } = await http.post('/v1/devwell/analyze', payload)
  return data
}

export async function postDevWellAnalyzeDemo(): Promise<DevWellAnalyzeResponse> {
  const { data } = await http.post('/v1/devwell/analyze/demo')
  return data
}

export async function putDevWellCapabilities(payload: DevWellCapabilitiesUpdateRequest): Promise<DevWellCapabilitiesResponse> {
  const { data } = await http.put('/v1/devwell/capabilities', payload)
  return data
}
