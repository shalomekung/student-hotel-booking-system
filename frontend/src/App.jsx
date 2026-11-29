import { Routes, Route } from "react-router-dom";
import AdminApp from "./admin/AdminApp.jsx";
// Shalom will add: import StudentApp from "./student/StudentApp.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<AdminApp />} />
      {/* Shalom will add: <Route path="/*" element={<StudentApp />} /> */}
    </Routes>
  );
}