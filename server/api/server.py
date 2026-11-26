from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
import uvicorn

from middlewares.auth_middleware import auth_middleware
from middlewares.log_middleware import log_middleware

from api.taskRouter import task_router
from api.userRouter import user_router
from api.projectRouter import project_router
from models.appExceptions_model import AppException
from models.user_models import UserLogin, UserRequest

from service import user_service

import jwt
from datetime import datetime, timedelta
from passlib.context import CryptContext

from fastapi.middleware.cors import CORSMiddleware

import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(task_router)
app.include_router(project_router)
app.include_router(user_router)

if not os.getenv("SECRET_KEY"):
    raise ValueError("SECRET_KEY environment variable is not set.")
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"

# יצירת אובייקט להצפנת סיסמאות עם bcrypt
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# חיבור ה-auth_middleware לאפליקציה - רץ על כל בקשת HTTP
app.middleware("http")(auth_middleware)
app.middleware("http")(log_middleware)

# פונקציה ליצירת טוקן JWT
def create_token(data: dict, expires_delta: timedelta = None):
    payload = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    payload["exp"] = expire
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

# פונקציה לאימות וקריאת טוקן JWT
def verify_token(token: str):
    try:
        decoded = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return decoded["user_id"]
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

@app.post("/login")
def login(user_details: UserLogin):
    # שליפת האימייל והסיסמה מהבקשה
    email = user_details.email
    password = user_details.password

    user = user_service.get_user_by_email(email)

    if not user:
        return JSONResponse(status_code=401, content={"message": "User not found"})

    if not pwd_context.verify(password, user["password"]):
        return JSONResponse(status_code=401, content={"message": "Wrong password"})

    token = create_token({
        "user_id": user["id"],
        "permission_lvl": user["permission_lvl"]
    })

    response = JSONResponse(content={
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user["id"],
            "full_name": user["full_name"],
            "email": user["email"],
            "phone": user["phone"],
            "city": user["city"],
            "permission_lvl": user["permission_lvl"]
        }
    })
    response.set_cookie(key="token", value=token, httponly=True, samesite="none", secure=False)
    return response

@app.post("/signup")
def signup(user_details: UserRequest):
    user_service.add_user_to_db(user_details)
    return

@app.post("/logout")
def logout():
    response = JSONResponse(content={"message": "Logged out successfully"})
    response.delete_cookie(key="token")
    return response


@app.exception_handler(AppException)
async def app_exception_handler(request: Request, exc: AppException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": str(exc.detail)}
    )

@app.get("/")
def first_get():
    return "hello!❤️🤭"

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)