from fastapi import APIRouter,HTTPException, Request

from middlewares.auth_decorator import required_permission
from models.project_models import ProjectRequest, ProjectUpdate
from service import project_service

project_router = APIRouter(prefix='/projects')

@project_router.get('/')
@required_permission(2)
def get_all_projects( request: Request):
    return project_service.get_all_projects()

@project_router.get('/{project_id}')
@required_permission(2)
def get_project_by_id(project_id: int, request: Request):
    project = project_service.get_project_by_id(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@project_router.post('/')
@required_permission(3)
def add_project(request_body: ProjectRequest, request: Request):
    try:
        return project_service.add_project_to_db(request_body)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@project_router.put('/{project_id}')
@required_permission(3)
def update_project(project_id: int, request_body: ProjectUpdate, request: Request):
    try:
        return project_service.update_project_by_id(project_id, request_body)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@project_router.delete('/{project_id}')
@required_permission(3)
def delete_project(project_id: int, request: Request):
    try:
        return project_service.delete_project_by_id(project_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))