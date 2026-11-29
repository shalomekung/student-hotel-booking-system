export default function RoomCard({ room, onSelectRoom }) {
  return (
    <div className={`room-card ${!room.is_available ? "unavailable" : ""}`}>
      <div className="room-header">
        <div>
          <span className="room-number">Room {room.room_number}</span>
          <h3>{room.room_type}</h3>
        </div>
        <span className={`badge ${room.is_available ? "badge-open" : "badge-booked"}`}>
          {room.is_available ? "Available" : "Booked"}
        </span>
      </div>

      <p className="room-meta">
        Capacity: <strong>{room.capacity} {room.capacity === 1 ? "Student" : "Students"}</strong>
      </p>

      <div className="amenities">
        {room.amenities.map((item) => (
          <span key={item} className="amenity-tag">
            {item}
          </span>
        ))}
      </div>

      <div className="room-footer">
        <div className="price">
          <span className="amount">${room.price_per_semester}</span>
          <span className="unit"> / semester</span>
        </div>

        <button
          className="btn-primary"
          disabled={!room.is_available}
          onClick={() => onSelectRoom(room)}
        >
          {room.is_available ? "Select Room" : "Unavailable"}
        </button>
      </div>
    </div>
  );
}