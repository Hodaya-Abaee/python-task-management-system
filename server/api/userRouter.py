from fastapi import APIRouter,HTTPException, Request

from middlewares.auth_decorator import required_permission
from models.user_models import UserRequest, UserUpdate
from service import user_service

user_router = APIRouter(prefix='/users')

@user_router.get('/')
@required_permission(3)
def get_all_users(request: Request):
    return user_service.get_all_users()

@user_router.get('/{user_id}')
@required_permission(3)
def get_user_by_id(user_id: int, request: Request):
    user = user_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    return user

@user_router.post('/')
@required_permission(3)
def add_user(request_body: UserRequest, request: Request):
    return user_service.add_user_to_db(request_body)

@user_router.put('/{user_id}')
@required_permission(3)
def update_user(user_id:int, request_body: UserUpdate, request: Request):
    return user_service.update_user_by_id(user_id, request_body)

@user_router.delete('/{user_id}')
@required_permission(3)
def delete_user(user_id: int, request: Request):
    return user_service.delete_user_by_id(user_id)