"""
Task Schemas - Pydantic models for request/response validation.
Handles input sanitization and output serialization for task endpoints.
"""

from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, Field, field_validator
import re


class TaskCreate(BaseModel):
    """Schema for creating a new task."""
    title: str = Field(..., min_length=1, max_length=200, description="Task title")
    description: Optional[str] = Field(None, max_length=2000, description="Task description")
    status: str = Field("pending", description="Task status: pending, in_progress, completed")
    priority: str = Field("medium", description="Task priority: low, medium, high")
    due_date: Optional[date] = Field(None, description="Task due date (YYYY-MM-DD)")

    @field_validator("title")
    @classmethod
    def sanitize_title(cls, v: str) -> str:
        """Strip whitespace and remove dangerous characters."""
        v = v.strip()
        v = re.sub(r"[<>\"';]", "", v)
        if not v:
            raise ValueError("Title cannot be empty after sanitization")
        return v

    @field_validator("description")
    @classmethod
    def sanitize_description(cls, v: Optional[str]) -> Optional[str]:
        """Strip whitespace from description if provided."""
        if v is not None:
            v = v.strip()
            v = re.sub(r"[<>]", "", v)
        return v

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        allowed = {"pending", "in_progress", "completed"}
        if v not in allowed:
            raise ValueError(f"Status must be one of: {', '.join(allowed)}")
        return v

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: str) -> str:
        allowed = {"low", "medium", "high"}
        if v not in allowed:
            raise ValueError(f"Priority must be one of: {', '.join(allowed)}")
        return v


class TaskUpdate(BaseModel):
    """Schema for updating an existing task. All fields optional."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[date] = None

    @field_validator("title")
    @classmethod
    def sanitize_title(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            v = v.strip()
            v = re.sub(r"[<>\"';]", "", v)
            if not v:
                raise ValueError("Title cannot be empty after sanitization")
        return v

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            allowed = {"pending", "in_progress", "completed"}
            if v not in allowed:
                raise ValueError(f"Status must be one of: {', '.join(allowed)}")
        return v

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            allowed = {"low", "medium", "high"}
            if v not in allowed:
                raise ValueError(f"Priority must be one of: {', '.join(allowed)}")
        return v


class TaskResponse(BaseModel):
    """Schema for task data in API responses."""
    id: str
    title: str
    description: Optional[str]
    status: str
    priority: str
    due_date: Optional[date]
    owner_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
