from pydantic import BaseModel, Field


class BRERuleCreate(BaseModel):
    field_name: str
    operator: str
    value: float
    rejection_message: str
    is_active: bool = True


class BRERuleUpdate(BaseModel):
    field_name: str | None = None
    operator: str | None = None
    value: float | None = None
    rejection_message: str | None = None
    is_active: bool | None = None