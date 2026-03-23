from pydantic import BaseModel, Field


class MediaPost(BaseModel):
    id: str
    title: str = Field(min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=1000)
    media_type: str
    url: str
    created_at: str
