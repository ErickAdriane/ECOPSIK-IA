export type DevWellIndex = {
  score: number
  level: 'low' | 'medium' | 'high'
  signals: string[]
}

export type ArchitectureHeatmapNode = {
  module: string
  score: number
  level: 'low' | 'medium' | 'high'
}

export type SprintSimulation = {
  overload_risk_percent: number
  summary: string
  suggestions: string[]
}

export type ChronicUrgencyDetection = {
  detected: boolean
  signals: string[]
  summary: string
}

export type ModuleHotspot = {
  module: string
  churn: number
  bugfixes: number
  rework: number
}

export type DevWellAnalyzeRequest = {
  period_days?: number

  reopened_issues?: number
  repeated_refactors?: number
  pr_comment_count?: number

  avg_tasks_in_progress?: number
  context_switches?: number
  hotfix_count?: number

  hotspots?: ModuleHotspot[]
}

export type DevWellAnalyzeResponse = {
  dte: DevWellIndex
  ift: DevWellIndex
  isc: DevWellIndex
  iaa: DevWellIndex

  architecture_heatmap: ArchitectureHeatmapNode[]
  sprint_simulation: SprintSimulation
  chronic_urgency: ChronicUrgencyDetection

  alerts: string[]
  recommendations: string[]
  disclaimer: string
  capabilities_version: string
}

export type DevWellCapabilitiesResponse = {
  capabilities_version: string
  definition: string
  principles: string[]
  metrics: Record<string, unknown>
  outputs: Record<string, unknown>
}

export type DevWellCapabilitiesUpdateRequest = {
  capabilities_version: string
  definition: string
  principles: string[]
  metrics: Record<string, unknown>
  outputs: Record<string, unknown>
}
