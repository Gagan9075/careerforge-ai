from uuid import UUID

from pydantic import BaseModel, Field, EmailStr


class ResumeCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)

    name: str | None = Field(default=None, max_length=150)
    email: EmailStr | None = Field(default=None, max_length=255)
    phone: str | None = Field(default=None, max_length=30)
    location: str | None = Field(default=None, max_length=150)

    summary: str | None = None
    skills: str | None = None
    experience: str | None = None
    education: str | None = None
    projects: str | None = None
    certifications: str | None = None


class ResumeUpdate(ResumeCreate):
    pass


class ResumeResponse(BaseModel):
    id: UUID
    user_id: UUID

    title: str

    name: str | None = None
    email: str | None = None
    phone: str | None = None
    location: str | None = None

    summary: str | None
    skills: str | None
    experience: str | None
    education: str | None
    projects: str | None
    certifications: str | None = None

    model_config = {
        "from_attributes": True
    }

class ParsedSections(BaseModel):
    summary: bool
    skills: bool
    experience: bool
    education: bool
    projects: bool
    certifications: bool


class ResumeUploadResponse(BaseModel):
    message: str
    resume_id: UUID
    filename: str
    original_filename: str | None
    user_id: UUID
    parsed_sections: ParsedSections