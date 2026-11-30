import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "./adminApi.js";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const show = (text, error = false) => {
    setMessage(text);
    setIsError(error);
  };

  const load = () =>
    adminApi("/rooms").then(setRooms).catch((e) => show(e.message, true));

  useEffect(() => { load(); }, []);

  async function changeStatus(id, status) {
    try {
      await adminApi(`/rooms/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      show("Availability updated.");
      load();
    } catch (e) { show(e.message, true); }
  }

  async function remove(id) {
    if (!window.confirm("Remove this room?")) return;
    try {
      await adminApi(`/rooms/${id}`, { method: "DELETE" });
      show("Room removed.");
      load();
    } catch (e) { show(e.message, true); }
  }

  return (
    <div>
      <div className="page-head">
        <h2>Rooms</h2>
        <Link className="btn" to="/admin/rooms/new">+ Add room</Link>
      </div>
      {message && <p className={isError ? "error" : "notice"}>{message}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Room</th><th>Capacity</th><th>Price</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {rooms.length === 0 && (
              <tr><td colSpan="5" className="empty">No rooms yet. Click "+ Add room" to create one.</td></tr>
            )}
            {rooms.map((r) => (
              <tr key={r.id}>
                <td><strong>{r.room_number}</strong></td>
                <td>{r.capacity}</td>
                <td>{r.price}</td>
                <td>
                  <select
                    className={`status-select ${r.status}`}
                    value={r.status}
                    onChange={(e) => changeStatus(r.id, e.target.value)}
                  >
                    <option value="available">available</option>
                    <option value="occupied">occupied</option>
                    <option value="maintenance">maintenance</option>
                  </select>
                </td>
                <td>
                  <div className="actions">
                    <Link className="btn btn-light btn-small" to={`/admin/rooms/${r.id}/edit`}>Edit</Link>
                    <button className="btn-danger btn-small" onClick={() => remove(r.id)}>Remove</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}