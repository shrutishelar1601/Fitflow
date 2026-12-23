"""The shapes of data going in and out of the API, checked automatically."""

from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    name: str = Field(default="", max_length=80)

    @field_validator("email")
    @classmethod
    def lower(cls, v: str) -> str:
        return v.strip().lower()


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)

    @field_validator("email")
    @classmethod
    def lower(cls, v: str) -> str:
        return v.strip().lower()


class UserOut(BaseModel):
    id: int
    email: str
    name: str


class AuthOut(BaseModel):
    token: str
    user: UserOut


class DataOut(BaseModel):
    data: dict | None
    version: int
    updated_at: datetime | None


class DataIn(BaseModel):
    data: dict
    # The version this device last downloaded or saved (0 = never synced).
    base_version: int = Field(ge=0)
