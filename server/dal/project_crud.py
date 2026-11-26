from dal.db_context import get_connection
from models.project_models import ProjectRequest, ProjectUpdate

# ───── PROJECT ─────
def get_all_projects():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM project")
    projects = cursor.fetchall()
    conn.close()
    return projects

def get_project_by_id(project_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, name, manager_name, due_date, description FROM project WHERE id = %s",
        (project_id,)
    )
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    return dict(row)

#def add_project(project: ProjectRequest):
    #conn = get_connection()
    #cursor = conn.cursor()
    #cursor.execute(
        #"INSERT INTO project (manager_name,  due_date, description, name) VALUES (%s, %s, %s, %s)",
        #(project.manager_name, project.due_date, project.description, project.name)
    #)
    #conn.commit()
    #conn.close()

def add_project(project: ProjectRequest):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO project (manager_name, due_date, description, name)
        VALUES (%s, %s, %s, %s)
        RETURNING id
    """, (
        project.manager_name,
        project.due_date,
        project.description,
        project.name
    ))

    new_id = cursor.fetchone()[0]

    conn.commit()
    conn.close()

    return new_id

def update_project(project_id, project: ProjectUpdate):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
            UPDATE project
            SET name = %s,
                manager_name = %s,
                due_date = %s,
                description = %s
            WHERE id = %s""", (
        project["name"],
        project["manager_name"],
        project["due_date"],
        project["description"],
        project_id))
    conn.commit()
    updated_rows = cursor.rowcount
    conn.close()
    return updated_rows

def delete_project(project_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM project WHERE id = %s",
                   ( project_id,))
    conn.commit()
    deleted_rows = cursor.rowcount
    conn.close()
    return deleted_rows
