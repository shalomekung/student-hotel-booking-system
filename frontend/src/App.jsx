import { useState } from "react";
import { MOCK_ROOMS } from "./data/mockRooms";
import RoomCard from "./components/RoomCard";
import "./App.css";

export default function App() {
  const [rooms] = useState(MOCK_ROOMS);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const roomTypes = ["All", ...new Set(rooms.map((room) => room.room_type))];

  const filteredRooms = rooms.filter((room) => {
    const matchesSearch =
      room.room_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.room_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.amenities.some((amenity) =>
        amenity.toLowerCase().includes(searchQuery.toLowerCase())
      );

    const matchesType =
      selectedType === "All" || room.room_type === selectedType;

    const matchesAvailability = !onlyAvailable || room.is_available;

    return matchesSearch && matchesType && matchesAvailability;
  });

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedType("All");
    setOnlyAvailable(false);
  };

  return (
    <div className="app-container">
      <header className="navbar">
        <div>
          <h1>CampusStay</h1>
          <p className="subtitle">Student Hostel & Residence Room Booking</p>
        </div>
        <span className="sprint-tag">Sprint 1 • Student Portal</span>
      </header>

      <main className="main-content">
        <section className="section-header">
          <h2>Available Rooms</h2>
          <p>Browse campus rooms, compare semester rates, and select a room to reserve.</p>
        </section>

        <div className="filters-bar">
          <input
            type="text"
            className="search-input"
            placeholder="Search room number, type, or amenity (e.g. Wi-Fi, A-101)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <select
            className="type-select"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            {roomTypes.map((type) => (
              <option key={type} value={type}>
                {type === "All" ? "All Room Types" : type}
              </option>
            ))}
          </select>

          <label className="checkbox-filter">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
            />
            <span>Available only</span>
          </label>
        </div>

        {selectedRoom && (
          <div className="selection-banner">
            <span>
              Selected: <strong>Room {selectedRoom.room_number}</strong> ({selectedRoom.room_type} — ${selectedRoom.price_per_semester}/semester)
            </span>
            <button className="btn-clear" onClick={() => setSelectedRoom(null)}>
              Clear
            </button>
          </div>
        )}

        {filteredRooms.length === 0 ? (
          <div className="empty-state">
            <h3>No matching rooms found</h3>
            <p>Try adjusting your search or filter settings.</p>
            <button className="btn-reset" onClick={resetFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="rooms-grid">
            {filteredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onSelectRoom={setSelectedRoom}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}