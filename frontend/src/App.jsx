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
import { useState } from "react";
import { MOCK_ROOMS } from "./data/mockRooms";
import RoomCard from "./components/RoomCard";
import "./App.css";

function createBookingRef(roomNumber) {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `CS-${roomNumber}-${randomDigits}`;
}

export default function App() {
  const [rooms] = useState(MOCK_ROOMS);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [modalRoom, setModalRoom] = useState(null);
  const [bookingConfirmation, setBookingConfirmation] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState("default");

  const roomTypes = ["All", ...new Set(rooms.map((room) => room.room_type))];

  const filteredRooms = rooms
    .filter((room) => {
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
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") {
        return a.price_per_semester - b.price_per_semester;
      }
      if (sortBy === "price-desc") {
        return b.price_per_semester - a.price_per_semester;
      }
      return a.id - b.id;
    });

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedType("All");
    setOnlyAvailable(false);
    setSortBy("default");
  };

  const handleOpenRoomDetails = (room) => {
    setModalRoom(room);
  };

  const handleConfirmSelection = (room) => {
    setSelectedRoom(room);
    setModalRoom(null);
    setBookingConfirmation({
      reference: createBookingRef(room.room_number),
      room,
      nextSteps: [
        "Have your student ID and admission/enrollment details ready for verification.",
        `Complete your semester fee payment ($${room.price_per_semester}/semester) through the student billing portal or hostel office.`,
        "Bring your booking reference and student ID on check-in day to collect your room key/access card.",
      ],
    });
  };

  const handleClearSelection = () => {
    setSelectedRoom(null);
    setBookingConfirmation(null);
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

          <select
            className="type-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort rooms"
          >
            <option value="default">Sort: Default</option>
            <option value="price-asc">Semester Rate: Low to High</option>
            <option value="price-desc">Semester Rate: High to Low</option>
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

        <div className="results-bar">
          <span className="results-count">
            Showing <strong>{filteredRooms.length}</strong> of{" "}
            <strong>{rooms.length}</strong> rooms
          </span>

          {(searchQuery || selectedType !== "All" || onlyAvailable || sortBy !== "default") && (
            <button className="btn-link" onClick={resetFilters}>
              Reset all
            </button>
          )}
        </div>

        {selectedRoom && (
          <div className="selection-banner">
            <span>
              Selected: <strong>Room {selectedRoom.room_number}</strong> ({selectedRoom.room_type} — ${selectedRoom.price_per_semester}/semester)
            </span>
            <button className="btn-clear" onClick={handleClearSelection}>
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
                onSelectRoom={handleOpenRoomDetails}
              />
            ))}
          </div>
        )}
      </main>

      {modalRoom && (
        <div className="modal-backdrop" onClick={() => setModalRoom(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="room-number">Room {modalRoom.room_number}</span>
                <h3>{modalRoom.room_type}</h3>
              </div>
              <button
                className="modal-close"
                onClick={() => setModalRoom(null)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <p className="modal-description">
              Full-semester student accommodation with{" "}
              <strong>
                {modalRoom.capacity} {modalRoom.capacity === 1 ? "student" : "students"}
              </strong>{" "}
              max occupancy.
            </p>

            <div className="modal-amenities">
              {modalRoom.amenities.map((item) => (
                <span key={item} className="amenity-tag">
                  {item}
                </span>
              ))}
            </div>

            <div className="modal-summary-box">
              <span>Semester Rate</span>
              <strong>${modalRoom.price_per_semester} / semester</strong>
            </div>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setModalRoom(null)}>
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={() => handleConfirmSelection(modalRoom)}
              >
                Confirm Room Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {bookingConfirmation && (
        <div
          className="modal-backdrop"
          onClick={() => setBookingConfirmation(null)}
        >
          <div
            className="modal-card confirmation-popup"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
          >
            <div className="modal-header">
              <div>
                <span className="confirmation-badge">Room Selection Confirmed</span>
                <h3 id="confirmation-title">
                  Room {bookingConfirmation.room.room_number} —{" "}
                  {bookingConfirmation.room.room_type}
                </h3>
              </div>
              <button
                className="modal-close"
                onClick={() => setBookingConfirmation(null)}
                aria-label="Close confirmation popup"
              >
                ×
              </button>
            </div>

            <p className="confirmation-meta">
              Booking Ref: <strong>{bookingConfirmation.reference}</strong> •{" "}
              <strong>${bookingConfirmation.room.price_per_semester} / semester</strong>
            </p>

            <div className="next-steps-box">
              <h4>Next Steps to Claim Your Room</h4>
              <ol className="next-steps-list">
                {bookingConfirmation.nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="modal-actions">
              <button
                className="btn-primary"
                onClick={() => setBookingConfirmation(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}