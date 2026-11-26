from pydantic import BaseModel
from datetime import date

class TaskRequest(BaseModel):
    title: str
    description: str | None = None
    priority: int
    due_date: date
    status: str
    #יכול להיות ריק כיון שיכול להיות שאין שיבוץ
    #לשים לב לשנות גם בשכבת הסרביס שיש אפשרות שיהיה ריק בהוספה
    user_id: int | None = None
    project_id: int

class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    priority: int | None = None
    due_date: date | None = None
    status: str | None = None
    user_id: int | None = None
    #project_id: int