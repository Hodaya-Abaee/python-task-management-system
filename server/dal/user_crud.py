from dal.db_context import get_connection
from models.user_models import UserRequest, UserUpdate

# ───── USER ─────
def get_all_users():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users")
    users = cursor.fetchall()
    conn.close()
    return users

def get_user_by_id(user_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, full_name, phone, email, city, password, permission_lvl FROM users WHERE id = %s",
        (user_id,)
    )
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    return dict(row)

def get_user_by_email(email):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT id, full_name, phone, email, city, password, permission_lvl
        FROM users
        WHERE email = %s
        """,
        (email,)
    )
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    return dict(row)

def add_user(user: UserRequest):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO users (full_name, phone, email, city, password, permission_lvl) VALUES (%s, %s, %s, %s, %s, %s)",
        (user.full_name, user.phone, user.email, user.city, user.password, user.permission_lvl)
    )
    conn.commit()
    conn.close()

def update_user(user_id, user: UserUpdate):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE users
        SET full_name=%s, phone=%s, email=%s, city=%s, password=%s, permission_lvl=%s
        WHERE id=%s
    """, (
        user["full_name"],
        user["phone"],
        user["email"],
        user["city"],
        user["password"],
        user["permission_lvl"],
        user_id
    ))
    conn.commit()
    conn.close()
    return cursor.rowcount

def delete_user(user_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "DELETE FROM users WHERE id = %s",
        (user_id,)
    )
    conn.commit()
    conn.close()
    return cursor.rowcount