from dal.db_context import get_connection
from models.task_models import TaskRequest, TaskUpdate


# ───── TASK ─────

def get_all_tasks():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM tasks")
    tasks = cursor.fetchall()
    conn.close()
    return tasks

def get_task_by_id(task_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, title, description, priority, due_date, status, user_id, project_id FROM tasks WHERE id = %s",
        (task_id,)
    )
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    return dict(row)

def get_tasks_by_project(project_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM tasks WHERE project_id = %s",
        (project_id,)
    )
    tasks = cursor.fetchall()
    conn.close()
    return tasks

def get_tasks_by_user(user_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT * FROM tasks WHERE user_id = %s",
        (user_id,)
    )
    tasks = cursor.fetchall()
    conn.close()
    return tasks

def add_task(task: TaskRequest):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        INSERT INTO tasks
        (title, description, priority, due_date, status, user_id, project_id)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """,
        (
            task.title,
            task.description,
            task.priority,
            task.due_date,
            task.status,
            task.user_id,
            task.project_id
        )
    )
    conn.commit()
    conn.close()

#האם לאפשר עדכון של user_id?

def update_task(task_id: int, task):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        UPDATE tasks
        SET title=%s, description=%s, priority=%s, due_date=%s, status=%s, user_id=%s
        WHERE id=%s
        """,
        (
            task["title"],
            task["description"],
            task["priority"],
            task["due_date"],
            task["status"],
            task["user_id"],
            task_id
        )
    )

    conn.commit()
    conn.close()

def delete_task(task_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM tasks WHERE id = %s", (task_id,))
    conn.commit()
    conn.close()

def search_tasks(user_id=None, status=None, priority=None, title=None):
    conn = get_connection()
    cursor = conn.cursor()

    query = "SELECT * FROM tasks WHERE 1=1"
    params = []

    if user_id:
        query += " AND user_id = %s"
        params.append(user_id)

    if status:
        query += " AND status = %s"
        params.append(status)

    if priority:
        query += " AND priority = %s"
        params.append(priority)

    if title:
        query += " AND title ILIKE %s"
        params.append(f"%{title}%")

    cursor.execute(query, tuple(params))
    tasks = cursor.fetchall()
    conn.close()
    return tasks