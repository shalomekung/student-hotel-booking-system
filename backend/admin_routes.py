import os
import datetime
from functools import wraps

import jwt
from flask import Blueprint, request, jsonify
from werkzeug.security import check_password_hash
from db import run

admin_bp = Blueprint("admin", __name__)
SECRET = os.environ.get("SECRET_KEY", "dev-secret")


def admin_required(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        token = request.headers.get("Authorization", "").replace("Bearer ", "")
        try:
            data = jwt.decode(token, SECRET, algorithms=["HS256"])
        except jwt.PyJWTError:
            return jsonify(error="Please log in again."), 401
        if data.get("role") != "admin":
            return jsonify(error="Admins only."), 403
        return f(*args, **kwargs)
    return wrapper


# ---------- Login ----------
@admin_bp.route("/login", methods=["POST"])
def login():
    body = request.get_json() or {}
    user = run(
        "SELECT * FROM users WHERE email=%s AND role='admin'",
        (body.get("email", "").strip(),), one=True,
    )
    if not user or not check_password_hash(user["password_hash"], body.get("password", "")):
        return jsonify(error="Invalid admin email or password."), 401
    token = jwt.encode(
        {"uid": user["id"], "role": "admin",
         "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=8)},
        SECRET, algorithm="HS256",
    )
    return jsonify(token=token, name=user["full_name"])


# ---------- Dashboard ----------
@admin_bp.route("/stats")
@admin_required
def stats():
    def count(sql):
        return run(sql, one=True)["count"]
    return jsonify(
        total_rooms=count("SELECT COUNT(*) FROM rooms"),
        available=count("SELECT COUNT(*) FROM rooms WHERE status='available'"),
        occupied=count("SELECT COUNT(*) FROM rooms WHERE status='occupied'"),
        pending=count("SELECT COUNT(*) FROM bookings WHERE status='pending'"),
    )


# ---------- Rooms ----------
@admin_bp.route("/rooms", methods=["GET", "POST"])
@admin_required
def rooms():
    if request.method == "GET":
        return jsonify(run("SELECT * FROM rooms ORDER BY room_number"))
    b = request.get_json() or {}
    try:
        room = run(
            "INSERT INTO rooms (room_number, capacity, price, description, status) "
            "VALUES (%s,%s,%s,%s,%s) RETURNING *",
            (b["room_number"].strip(), int(b["capacity"]), float(b["price"]),
             b.get("description", ""), b.get("status", "available")),
            one=True,
        )
        return jsonify(room), 201
    except Exception:
        return jsonify(error="Could not add room. Is the room number already used?"), 400


@admin_bp.route("/rooms/<int:room_id>", methods=["GET", "PUT", "DELETE"])
@admin_required
def room_detail(room_id):
    room = run("SELECT * FROM rooms WHERE id=%s", (room_id,), one=True)
    if not room:
        return jsonify(error="Room not found."), 404

    if request.method == "GET":
        return jsonify(room)

    if request.method == "PUT":
        b = request.get_json() or {}
        try:
            updated = run(
                "UPDATE rooms SET room_number=%s, capacity=%s, price=%s, "
                "description=%s, status=%s WHERE id=%s RETURNING *",
                (b["room_number"].strip(), int(b["capacity"]), float(b["price"]),
                 b.get("description", ""), b["status"], room_id),
                one=True,
            )
            return jsonify(updated)
        except Exception:
            return jsonify(error="Could not update room."), 400

    # DELETE
    active = run(
        "SELECT COUNT(*) FROM bookings WHERE room_id=%s AND status IN ('pending','approved')",
        (room_id,), one=True,
    )["count"]
    if active:
        return jsonify(error="Cannot delete a room that has active bookings."), 409
    run("DELETE FROM bookings WHERE room_id=%s", (room_id,), fetch=False)
    run("DELETE FROM rooms WHERE id=%s", (room_id,), fetch=False)
    return jsonify(message="Room removed.")


@admin_bp.route("/rooms/<int:room_id>/status", methods=["PATCH"])
@admin_required
def set_room_status(room_id):
    status = (request.get_json() or {}).get("status")
    if status not in ("available", "occupied", "maintenance"):
        return jsonify(error="Invalid status."), 400
    run("UPDATE rooms SET status=%s WHERE id=%s", (status, room_id), fetch=False)
    return jsonify(message="Availability updated.")


# ---------- Bookings ----------
@admin_bp.route("/bookings")
@admin_required
def bookings():
    return jsonify(run(
        """SELECT b.id, b.status, b.created_at, u.full_name, u.email, r.room_number
           FROM bookings b
           JOIN users u ON u.id = b.user_id
           JOIN rooms r ON r.id = b.room_id
           ORDER BY b.created_at DESC"""
    ))


@admin_bp.route("/bookings/<int:booking_id>", methods=["PATCH"])
@admin_required
def manage_booking(booking_id):
    action = (request.get_json() or {}).get("action")
    booking = run("SELECT * FROM bookings WHERE id=%s", (booking_id,), one=True)
    if not booking:
        return jsonify(error="Booking not found."), 404
    if booking["status"] != "pending":
        return jsonify(error="Only pending bookings can be changed."), 400

    if action == "approve":
        run("UPDATE bookings SET status='approved' WHERE id=%s", (booking_id,), fetch=False)
        run("UPDATE rooms SET status='occupied' WHERE id=%s", (booking["room_id"],), fetch=False)
        run("UPDATE bookings SET status='rejected' "
            "WHERE room_id=%s AND status='pending' AND id<>%s",
            (booking["room_id"], booking_id), fetch=False)
        return jsonify(message="Booking approved. Room marked occupied.")
    if action == "reject":
        run("UPDATE bookings SET status='rejected' WHERE id=%s", (booking_id,), fetch=False)
        return jsonify(message="Booking rejected.")
    return jsonify(error="Action must be 'approve' or 'reject'."), 400