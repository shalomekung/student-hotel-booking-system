import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { adminApi } from "./adminApi.js";

const empty = { room_number: "", capacity: 1, price: 0, description: "", status: "available" };

export default function RoomForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) adminApi(`/rooms/${id}`).then(setForm).catch((e) => setError(e.message));
  }, [id]);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await adminApi(id ? `/rooms/${id}` : "/rooms", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      navigate("/admin/rooms");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="form-box">
      <h2>{id ? "Edit Room" : "Add Room"}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>Room number
          <input value={form.room_number} onChange={update("room_number")} required />
        </label>
        <label>Capacity
          <input type="number" min="1" value={form.capacity} onChange={update("capacity")} required />
        </label>
        <label>Price
          <input type="number" min="0" step="0.01" value={form.price} onChange={update("price")} required />
        </label>
        <label>Description
          <textarea value={form.description || ""} onChange={update("description")} />
        </label>
        <label>Status
          <select value={form.status} onChange={update("status")}>
            <option value="available">available</option>
            <option value="occupied">occupied</option>
            <option value="maintenance">maintenance</option>
          </select>
        </label>
        <div className="actions">
          <button type="submit">Save</button>
          <Link className="btn btn-light" to="/admin/rooms">Cancel</Link>
        </div>
      </form>
    </div>
  );
}