import { NavLink, Outlet, useNavigate } from "react-router-dom";

export default function AdminLayout() {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminName");
    navigate("/admin/login");
  }

  return (
    <div>
      <nav className="admin-nav">
        <span className="brand">Hostel Admin</span>
        <NavLink to="/admin/dashboard">Dashboard</NavLink>
        <NavLink to="/admin/rooms">Rooms</NavLink>
        <NavLink to="/admin/bookings">Bookings</NavLink>
        <span className="spacer" />
        <span className="user">{localStorage.getItem("adminName")}</span>
        <button onClick={logout}>Logout</button>
      </nav>
      <main className="admin-main"><Outlet /></main>
    </div>
  );
}