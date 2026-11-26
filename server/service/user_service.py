from passlib.context import CryptContext
from dal import user_crud
from models.appExceptions_model import AppException
from models.user_models import UserRequest, UserUpdate

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

def get_all_users():
    return user_crud.get_all_users()

def get_user_by_id(user_id: int):
    return user_crud.get_user_by_id(user_id)

def get_user_by_email(email: str):
    return user_crud.get_user_by_email(email)

def add_user_to_db(user: UserRequest):
    if not user.full_name.strip():
        raise AppException(status_code=400, detail="Full name is required")
    if not user.email.strip():
        raise AppException(status_code=400, detail="Email is required")
    if not user.city.strip():
        raise AppException(status_code=400, detail="Email is required")
    if not user.phone.strip():
        raise AppException(status_code=400, detail="Phone is required")
    if user.email and user_crud.get_user_by_email(user.email):
        raise AppException(status_code=400, detail="Email already exists")
    if not user.password:
        raise AppException(status_code=400, detail="Password is required")
    user.password = pwd_context.hash(user.password)
    if user.permission_lvl is None:
        user.permission_lvl = 1

    user_crud.add_user(user)
    print(user.password)
    print(len(user.password))
    return {"message": "User created successfully"}

def update_user_by_id(user_id: int, user: UserUpdate):
    exist_user=user_crud.get_user_by_id(user_id)
    if not exist_user:
        raise AppException(status_code=404, detail="User with this id does not exist")

    if(
        user.full_name is None and
        user.email is None and
        user.city is None and
        user.phone is None and
        user.password is None and
        user.permission_lvl is None
    ):
        raise AppException(status_code=400, detail="You have to update at least one field")

    if user.full_name is not None:
        exist_user["full_name"] = user.full_name
    if user.email is not None:
        exist_user["email"] = user.email
    if user.city is not None:
        exist_user["city"] = user.city
    if user.phone is not None:
        exist_user["phone"] = user.phone
    if user.password is not None:
        exist_user["password"] = pwd_context.hash(user.password)
    if user.permission_lvl is not None:
        exist_user["permission_lvl"] = user.permission_lvl

    updated_rows = user_crud.update_user(user_id, exist_user)
    if updated_rows == 0:
        raise AppException(status_code=500, detail="User failed to get updated")
    return {"message": "User updated successfully"}

def delete_user_by_id(user_id: int):
    if user_crud.delete_user(user_id)==0:
        raise AppException(status_code=404, detail="No user with such id was found")
    return {"message": "User deleted successfully"}