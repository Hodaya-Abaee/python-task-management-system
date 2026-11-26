from datetime import date
from pydantic import BaseModel

class ProjectRequest(BaseModel):
    manager_name: str
    due_date: date
    description: str | None = None
    name: str

class ProjectUpdate(BaseModel):
    name: str | None = None
    manager_name: str | None = None
    due_date: date | None = None
    description: str | None = None