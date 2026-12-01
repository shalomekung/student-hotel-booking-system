import os
from flask import Blueprint, request, jsonify
import psycopg2
from psycopg2.extras import RealDictCursor
from werkzeug.security import generate_password_hash, check_password_hash

student_bp = Blueprint("student_bp", __name__)

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:password@localhost:5432/campusstay",
)


def get_db():
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)


@student_bp.post("/auth/register")
def register_student():
    data = request.get_json(silent=True) or {}
    full_name = (data.get("name") or "").strip()
    student_id = (data.get("studentId") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not full_name or not student_id or not email or not password:
        return jsonify({"error": "Please fill in your full name, student ID, email, and password."}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    password_hash = generate_password_hash(password)

    try:
        with get_db() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO users (full_name, student_id, email, password_hash, role)
                    VALUES (%s, %s, %s, %s, 'student')
                    RETURNING id, full_name, student_id, email, role;
                    """,
                    (full_name, student_id, email, password_hash),
                )
                row = cur.fetchone()
                conn.commit()
    except psycopg2.IntegrityError:
        return jsonify({"error": "An account with that email or student ID already exists."}), 409
    except Exception as exc:
        return jsonify({"error": f"Database error: {exc}"}), 500

    return jsonify(
        {
            "message": "Registration successful. Please sign in.",
            "user": {
                "id": row["id"],
                "name": row["full_name"],
                "studentId": row["student_id"],
                "email": row["email"],
                "role": row["role"],
            },
        }
    ), 201


@student_bp.post("/auth/login")
def login_student():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    try:
        with get_db() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT id, full_name, student_id, email, password_hash, role
                    FROM users
                    WHERE email = %s;
                    """,
                    (email,),
                )
                user = cur.fetchone()
    except Exception as exc:
        return jsonify({"error": f"Database error: {exc}"}), 500

    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid email or password."}), 401

    return jsonify(
        {
            "user": {
                "id": user["id"],
                "name": user["full_name"],
                "studentId": user["student_id"],
                "email": user["email"],
                "role": user["role"],
            }
        }
    ), 200