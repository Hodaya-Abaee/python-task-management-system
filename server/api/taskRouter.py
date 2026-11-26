from fastapi import APIRouter,HTTPException, Request

from middlewares.auth_decorator import required_permission
from models.task_models import TaskRequest,TaskUpdate
from service import task_service

task_router = APIRouter(prefix='/tasks')

#הצגת כל המשימות
@task_router.get('/')
@required_permission(2)
def get_all_tasks(request: Request):
    return task_service.get_all_tasks()

#חיפוש וסינון משימות
@task_router.get("/search")
@required_permission(1)
def search_tasks(request: Request, status: str = None, priority: int = None, title: str = None):
    return task_service.search_tasks(
        request.state.permission_lvl,
        request.state.user_id,
        status,
        priority,
        title
    )

#הצגת משימה לפי קוד משימה
@task_router.get('/{task_id}')
@required_permission(3)
def get_task_by_id(task_id: int, request: Request):
    task = task_service.get_task_by_id(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

#הצגת משימה של משתמש מסויים
@task_router.get('/user/{user_id}')
@required_permission(2)
def get_tasks(user_id: int, request: Request):
    return task_service.get_tasks_by_user(request.state.permission_lvl, request.state.user_id, user_id)

#הוספת משימה חדשה
@task_router.post('/')
@required_permission(3)
def add_task(request_body: TaskRequest, request: Request):
    return task_service.add_task_to_db(request_body)

#עדכון משימה
@task_router.put('/{task_id}')
@required_permission(2)
def update_task(task_id: int, request_body: TaskUpdate, request: Request):
    user_lvl = request.state.permission_lvl
    user_id = request.state.user_id
    return task_service.update_task_by_id(task_id, request_body, user_lvl, user_id)

#מחיקת משימה
@task_router.delete('/{task_id}')
@required_permission(3)
def delete_task(task_id: int, request: Request):
    return task_service.delete_task_by_id(task_id)

