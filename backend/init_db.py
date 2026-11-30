from werkzeug.security import generate_password_hash
from db import get_conn

conn = get_conn()
with conn.cursor() as cur:
    with open("schema.sql") as f:
        cur.execute(f.read())
    cur.execute(
        "INSERT INTO users (full_name, email, password_hash, role) VALUES (%s,%s,%s,'admin')",
        ("Hostel Admin", "admin@hostel.com", generate_password_hash("admin123")),
    )
conn.commit()
conn.close()
print("Database ready. Admin login: admin@hostel.com / admin123")