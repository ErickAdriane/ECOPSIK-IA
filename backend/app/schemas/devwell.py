from pydantic import BaseModel, Field


class ModuleHotspot(BaseModel):
    module: str = Field(min_length=1, max_length=200)
    churn: int = Field(default=0, ge=0)
    bugfixes: int = Field(default=0, ge=0)
    rework: int = Field(default=0, ge=0)


class DevWellAnalyzeRequest(BaseModel):
    period_days: int = Field(default=14, ge=1, le=365)

    reopened_issues: int = Field(default=0, ge=0)
    repeated_refactors: int = Field(default=0, ge=0)
    pr_comment_count: int = Field(default=0, ge=0)

    avg_tasks_in_progress: int = Field(default=0, ge=0)
    context_switches: int = Field(default=0, ge=0)
    hotfix_count: int = Field(default=0, ge=0)

    hotspots: list[ModuleHotspot] = Field(default_factory=list)


class DevWellIndex(BaseModel):
    score: int = Field(ge=0, le=100)
    level: str
    signals: list[str]


class ArchitectureHeatmapNode(BaseModel):
    module: str = Field(min_length=1, max_length=200)
    score: int = Field(ge=0, le=100)
    level: str


class SprintSimulation(BaseModel):
    overload_risk_percent: int = Field(ge=0, le=100)
    summary: str
    suggestions: list[str]


class ChronicUrgencyDetection(BaseModel):
    detected: bool
    signals: list[str]
    summary: str


class DevWellAnalyzeResponse(BaseModel):
    dte: DevWellIndex
    ift: DevWellIndex
    isc: DevWellIndex
    iaa: DevWellIndex

    architecture_heatmap: list[ArchitectureHeatmapNode]
    sprint_simulation: SprintSimulation
    chronic_urgency: ChronicUrgencyDetection

    alerts: list[str]
    recommendations: list[str]
    disclaimer: str
    capabilities_version: str


class DevWellCapabilitiesResponse(BaseModel):
    capabilities_version: str
    definition: str
    principles: list[str]
    metrics: dict
    outputs: dict


class DevWellCapabilitiesUpdateRequest(BaseModel):
    capabilities_version: str = Field(min_length=1, max_length=64)
    definition: str = Field(min_length=1, max_length=5000)
    principles: list[str] = Field(default_factory=list)
    metrics: dict = Field(default_factory=dict)
    outputs: dict = Field(default_factory=dict)
