from pydantic import BaseModel

class UserRequest(BaseModel):
    full_name: str
    phone: str
    email: str
    city: str
    password: str
    permission_lvl: int

class UserUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    email: str | None = None
    city: str | None = None
    password: str | None = None
    permission_lvl: int | None = None

class UserLogin(BaseModel):
    email: str
    password: str