from pydantic import BaseModel, Field


class SiteAdminCreateRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=254)


class SiteAdminPublic(BaseModel):
    full_name: str
    email: str
    active: bool = True


class SiteAdminCreateResponse(BaseModel):
    admin: SiteAdminPublic
    temp_password: str
