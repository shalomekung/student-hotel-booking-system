import { Routes, Route, Navigate } from "react-router-dom";
import AdminLogin from "./AdminLogin.jsx";
import AdminLayout from "./AdminLayout.jsx";
import Dashboard from "./Dashboard.jsx";
import Rooms from "./Rooms.jsx";
import RoomForm from "./RoomForm.jsx";
import Bookings from "./Bookings.jsx";
import "./admin.css";

function Protected({ children }) {
  return localStorage.getItem("adminToken") ? children : <Navigate to="/admin/login" replace />;
}

export default function AdminApp() {
  return (
    <div className="admin">
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<Protected><AdminLayout /></Protected>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="rooms/new" element={<RoomForm />} />
          <Route path="rooms/:id/edit" element={<RoomForm />} />
          <Route path="bookings" element={<Bookings />} />
        </Route>
      </Routes>
    </div>
  );
}