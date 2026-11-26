from fastapi.responses import JSONResponse
from fastapi import Request
import jwt
import os
from dotenv import load_dotenv

load_dotenv()
if not os.getenv("SECRET_KEY"):
    raise ValueError("SECRET_KEY environment variable is not set.")
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"

async def auth_middleware(request: Request, call_next):
    if request.method == "OPTIONS":
        return await call_next(request)

    #אם זה בקשה ל-login או-signup - לא צריך טוקן
    if request.url.path in ["/login", "/signup", "/logout", "/"]:
        return await call_next(request)

    # קריאת טוקן מ-header או מעוגייה
    token = None
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
    if not token:
        token = request.cookies.get("token")

    if not token:
        return JSONResponse(status_code=401, content={"detail": "Missing token"})

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        request.state.user_id = payload["user_id"]
        request.state.permission_lvl = payload["permission_lvl"]

    except jwt.ExpiredSignatureError:
        return JSONResponse(status_code=401, content={"detail": "Token expired"})

    except jwt.InvalidTokenError:
        return JSONResponse(status_code=401, content={"detail": "Invalid token"})

    return await call_next(request)
