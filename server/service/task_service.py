from dal import task_crud, user_crud, project_crud
from models.appExceptions_model import AppException
from models.task_models import TaskRequest, TaskUpdate

def get_all_tasks():
    return task_crud.get_all_tasks()

def get_task_by_id(task_id: int):
    return task_crud.get_task_by_id(task_id)

def get_tasks_by_user(user_lvl: int, user_id: int, target_user_id: int):
    if user_lvl == 3:
        return task_crud.get_tasks_by_user(target_user_id)
    elif user_lvl == 2:
        if target_user_id != user_id:
            raise AppException(status_code=403, detail="You are authorized to watch your own tasks only!")
        return task_crud.get_tasks_by_user(user_id)


def add_task_to_db(task: TaskRequest):
    if not task.title.strip():
        raise AppException(status_code=400, detail="Title cannot be empty")
    if task.priority is None:
        raise AppException(status_code=400, detail="Priority cannot be empty")
    if task.priority not in range(1, 6):
        raise AppException(status_code=400, detail="Priority has to be between 1-5")
    if task.due_date is None:
        raise AppException(status_code=400, detail="Due date cannot be empty")
    if task.status is None:
        task.status = "Available"

    if task.status == "Available":
        task.user_id = None
    else:
        if task.user_id is None:
            raise AppException(status_code=400, detail="User id cannot be empty")
        user = user_crud.get_user_by_id(task.user_id)
        if not user:
            raise AppException(status_code=400, detail="User id cannot be found")
    if task.project_id is None:
        raise AppException(status_code=400, detail="Project id cannot be empty")
    project = project_crud.get_project_by_id(task.project_id)
    if not project:
        raise AppException(status_code=400, detail="Project id cannot be found")
    task_crud.add_task(task)
    return {"message": "Task created successfully"}


def update_task_by_id(task_id: int, task: TaskUpdate, lvl:int, user_id):
    exist_task = task_crud.get_task_by_id(task_id)

    if not exist_task:
        raise AppException(status_code=404, detail="Task not found")

    #במקרה של מפתח
    if lvl == 2:
        #בדיקה אם ניסה לעדכן שדות שאסור לו
        if (
                task.title is not None or
                task.description is not None or
                task.priority is not None or
                task.due_date is not None
        ):
            raise AppException(status_code=403,
                               detail="Developers can only assign themselves to a task and update their task's status.")
        #בדיקה שבאמת הכניס שדה שמותר לו לעדכון
        if task.user_id is None and task.status is None:
            raise AppException(status_code=400,
                               detail="Developers must either assign themselves to a task or update its' status.")
        if task.user_id is not None:
            #בדיקה אם יש משתמש כזה בכלל
            user = user_crud.get_user_by_id(task.user_id)
            if not user:
                raise AppException(status_code=400, detail="User id cannot be found")
            #הוספת בדיקה שהוא משבץ רק את עצמו ולא אחרים!!!!!
            if task.user_id != user_id:
                raise AppException(status_code=403, detail="Developers can only assign *themselves* to a task.")
        if task.status is not None:
            #בדיקה אם השדה הוא אחד מהערכים המותאמים
            if task.status not in ["Completed", "Available", "In Progress"]:
                raise AppException(status_code=400, detail="Status has to be: Available / In Progress / Completed")
            if exist_task["user_id"] != user_id:
                raise AppException(status_code=403, detail="Only the assigned developer can change the task's status.")

    updated_task = {
        "title": exist_task["title"],
        "description": exist_task["description"],
        "priority": exist_task["priority"],
        "due_date": exist_task["due_date"],
        "status": task.status if task.status is not None else exist_task["status"],
        "user_id": task.user_id if task.user_id is not None else exist_task["user_id"]
    }

    if lvl == 3:
        if (
            task.title is None and
            task.description is None and
            task.priority is None and
            task.due_date is None and
            task.status is None and
            task.user_id is None
        ):
            raise AppException(status_code=400, detail="At least one field is required to update.")

        if task.status is not None and task.status not in ["Completed", "Available", "In Progress", "Approved"]:
            raise AppException(status_code=400,
                               detail="Status has to be: Available / In Progress / Completed / Approved")

        updated_task = {
            "title": task.title if task.title is not None else exist_task["title"],
            "description": task.description if task.description is not None else exist_task["description"],
            "priority": task.priority if task.priority is not None else exist_task["priority"],
            "due_date": task.due_date if task.due_date is not None else exist_task["due_date"],
            "status": task.status if task.status is not None else exist_task["status"],
            "user_id": task.user_id if task.user_id is not None else exist_task["user_id"]
        }

    task_crud.update_task(task_id, updated_task)
    return {"message": "Task updated successfully"}


def delete_task_by_id(task_id: int):
    task = task_crud.get_task_by_id(task_id)
    if not task:
        raise AppException(status_code=404, detail="Task id cannot be found")
    task_crud.delete_task(task_id)
    return {"message": "Task deleted successfully"}

def search_tasks(user_lvl, user_id, status=None, priority=None, title=None):
    #צופה או מפתח רגיל
    if user_lvl in [1, 2]:
        return task_crud.search_tasks(
            user_id=user_id,
            status=status,
            priority=priority,
            title=title
        )
    #מנהל
    elif user_lvl == 3:
        return task_crud.search_tasks(
            status=status,
            priority=priority,
            title=title
        )