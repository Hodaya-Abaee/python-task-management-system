from datetime import datetime
from starlette.requests import Request

async def log_middleware(request: Request, call_next):
    start = datetime.now()
    print("LOG MIDDLEWARE CALLED")
    response = await call_next(request)

    user_id = getattr(request.state, "user_id", None)

    log_line = (
        f"{start} | "
        f"user_id={user_id} | "
        f"{request.method} {request.url.path} | "
        f"status={response.status_code}\n"
    )

    with open("logs.txt", "a", encoding="utf-8") as f:
        f.write(log_line)

    return response