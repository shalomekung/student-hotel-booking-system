import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "./adminApi.js";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [message, setMessage] = useState("");

  const load = () => adminApi("/rooms").then(setRooms).catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, []);

  async function changeStatus(id, status) {
    try {
      await adminApi(`/rooms/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      setMessage("Availability updated.");
      load();
    } catch (e) { setMessage(e.message); }
  }

  async function remove(id) {
    if (!window.confirm("Remove this room?")) return;
    try {
      await adminApi(`/rooms/${id}`, { method: "DELETE" });
      setMessage("Room removed.");
      load();
    } catch (e) { setMessage(e.message); }
  }

  return (
    <div>
      <h2>Rooms</h2>
      <Link className="btn" to="/admin/rooms/new">+ Add room</Link>
      {message && <p className="notice">{message}</p>}
      <table>
        <thead>
          <tr><th>Room</th><th>Capacity</th><th>Price</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {rooms.map((r) => (
            <tr key={r.id}>
              <td>{r.room_number}</td>
              <td>{r.capacity}</td>
              <td>{r.price}</td>
              <td>
                <select value={r.status} onChange={(e) => changeStatus(r.id, e.target.value)}>
                  <option value="available">available</option>
                  <option value="occupied">occupied</option>
                  <option value="maintenance">maintenance</option>
                </select>
              </td>
              <td>
                <Link to={`/admin/rooms/${r.id}/edit`}>Edit</Link>{" "}
                <button onClick={() => remove(r.id)}>Remove</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}