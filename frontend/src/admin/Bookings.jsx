import { useEffect, useState } from "react";
import { adminApi } from "./adminApi.js";

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const show = (text, error = false) => {
    setMessage(text);
    setIsError(error);
  };

  const load = () =>
    adminApi("/bookings").then(setBookings).catch((e) => show(e.message, true));

  useEffect(() => { load(); }, []);

  async function act(id, action) {
    try {
      const data = await adminApi(`/bookings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      });
      show(data.message);
      load();
    } catch (e) { show(e.message, true); }
  }

  return (
    <div>
      <h2>Student Bookings</h2>
      {message && <p className={isError ? "error" : "notice"}>{message}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Student</th><th>Email</th><th>Room</th><th>Status</th><th>Date</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {bookings.length === 0 && (
              <tr><td colSpan="6" className="empty">No bookings yet.</td></tr>
            )}
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.full_name}</td>
                <td>{b.email}</td>
                <td><strong>{b.room_number}</strong></td>
                <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                <td>{new Date(b.created_at).toLocaleString()}</td>
                <td>
                  {b.status === "pending" && (
                    <div className="actions">
                      <button className="btn-success btn-small" onClick={() => act(b.id, "approve")}>Approve</button>
                      <button className="btn-danger btn-small" onClick={() => act(b.id, "reject")}>Reject</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}