import { useEffect, useState } from "react";
import { adminApi } from "./adminApi.js";

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");

  const load = () => adminApi("/bookings").then(setBookings).catch((e) => setMessage(e.message));
  useEffect(() => { load(); }, []);

  async function act(id, action) {
    try {
      const data = await adminApi(`/bookings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ action }),
      });
      setMessage(data.message);
      load();
    } catch (e) { setMessage(e.message); }
  }

  return (
    <div>
      <h2>Student Bookings</h2>
      {message && <p className="notice">{message}</p>}
      <table>
        <thead>
          <tr><th>Student</th><th>Email</th><th>Room</th><th>Status</th><th>Date</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id}>
              <td>{b.full_name}</td>
              <td>{b.email}</td>
              <td>{b.room_number}</td>
              <td>{b.status}</td>
              <td>{new Date(b.created_at).toLocaleString()}</td>
              <td>
                {b.status === "pending" && (
                  <>
                    <button onClick={() => act(b.id, "approve")}>Approve</button>{" "}
                    <button onClick={() => act(b.id, "reject")}>Reject</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}