from pydantic import BaseModel, Field


class CompanyOwnerCreateRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=254)
    cpf: str = Field(min_length=11, max_length=14)
    ddd: str = Field(min_length=2, max_length=3)
    phone: str = Field(min_length=8, max_length=15)
    company_name: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=10, max_length=200)


class CompanyOwnerPublic(BaseModel):
    full_name: str
    email: str
    cpf: str
    ddd: str
    phone: str
    company_name: str
    active: bool = True


class CompanyOwnerCreateResponse(BaseModel):
    owner: CompanyOwnerPublic

