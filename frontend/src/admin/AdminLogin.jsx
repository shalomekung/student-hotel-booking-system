import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminApi } from "./adminApi.js";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const data = await adminApi("/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminName", data.name);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <h1>Hostel Admin</h1>
        <p className="sub">Sign in to manage rooms and bookings</p>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <label>Email
            <input type="email" placeholder="admin@hostel.com" value={email}
                   onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>Password
            <input type="password" placeholder="Your password" value={password}
                   onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <button type="submit">Log in</button>
        </form>
      </div>
    </div>
  );
}