from datetime import date
from dal import project_crud, user_crud
from models.appExceptions_model import AppException
from models.project_models import ProjectRequest, ProjectUpdate

def get_all_projects():
    return project_crud.get_all_projects()

def get_project_by_id(project_id: int):
    return project_crud.get_project_by_id(project_id)

def add_project_to_db(project: ProjectRequest):
    if not project.name.strip():
        raise AppException(status_code=400, detail="Project name is required")
    if not project.manager_name.strip():
        raise AppException(status_code=400, detail="Manager name is required")
    users = user_crud.get_all_users()
    manager = None
    for user in users:
        if user["full_name"] == project.manager_name:
            manager = user
            break
    if not manager:
        raise AppException(status_code=400, detail="Manager name not found")
    if manager["permission_lvl"] != 3:
        raise AppException(status_code=400, detail="User is not a manager")
    if project.due_date <= date.today():
        raise AppException(status_code=400, detail="Due date needs to be in the future")
    project_crud.add_project(project)
    return {"message": "Project created successfully"}

#update
def update_project_by_id(project_id: int, project: ProjectUpdate):
    print(type(project))
    exist_project = project_crud.get_project_by_id(project_id)
    if not exist_project:
        raise AppException(status_code=404, detail="Project not found")
    if (
            project.name is None and
            project.manager_name is None and
            project.due_date is None and
            (project.description is None or project.description == " ")
    ):
        raise AppException(status_code=400, detail="At least one field is required to update.")
    if project.name is not None:
        exist_project["name"] = project.name
    if project.manager_name is not None:
        exist_project["manager_name"] = project.manager_name
    if project.due_date is not None:
        if project.due_date <= date.today():
            raise AppException(status_code=400, detail="Due date must be in the future")
        exist_project["due_date"] = project.due_date
    if project.description is not None:
        exist_project["description"] = project.description

    updated_rows = project_crud.update_project(project_id, exist_project)
    if updated_rows == 0:
        raise AppException(status_code=500, detail="Update failed")
    return {"message": "Project updated successfully"}

#delete
def delete_project_by_id(project_id: int):
    if project_crud.delete_project(project_id)==0:
        raise AppException(status_code=404, detail="No project with such id was found")
    return {"message": "Project deleted successfully"}