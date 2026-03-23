from pydantic import BaseModel, Field


class TriageRequest(BaseModel):
    employee_id: str = Field(min_length=1, max_length=64)
    free_text: str = Field(min_length=1, max_length=5000)


class TriageResponse(BaseModel):
    risk_level: str
    signals: list[str]
    recommendation: str
    disclaimer: str
