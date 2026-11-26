from fastapi import Request, HTTPException
from functools import wraps

def required_permission(permission_lvl: int):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):

            # חיפוש request גם ב-args וגם ב-kwargs

            #חיפוש בתוך ה-kwargs (פרמטרים עם שם):
            request = kwargs.get("request")

            #חיפוש בתוך ה-args (פרמטרים לפי מיקום):
            if not request:
                for arg in args:
                    if isinstance(arg, Request):
                        request = arg
                        break

            if not request:
                raise HTTPException(status_code=400, detail="Request is missing")

            user_level = getattr(request.state, "permission_lvl", None)

            if user_level is None:
                raise HTTPException(status_code=401, detail="Forbidden")

            if user_level < permission_lvl:
                raise HTTPException(status_code=403, detail="Unauthorized")

            return func(*args, **kwargs)

        return wrapper
    return decorator