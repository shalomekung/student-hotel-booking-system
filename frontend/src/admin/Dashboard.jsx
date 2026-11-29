import { useEffect, useState } from "react";
import { adminApi } from "./adminApi.js";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi("/stats").then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Loading...</p>;

  const cards = [
    ["Total rooms", stats.total_rooms],
    ["Available", stats.available],
    ["Occupied", stats.occupied],
    ["Pending bookings", stats.pending],
  ];
  return (
    <div>
      <h2>Dashboard</h2>
      <div className="cards">
        {cards.map(([label, value]) => (
          <div className="card" key={label}>
            <div className="big">{value}</div>
            <div>{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}