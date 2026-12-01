import { useState } from "react";

const SESSION_KEY = "campusstay_current_user_v1";
const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export default function AuthModule({ currentUser, onAuthChange, onClose }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    resetMessages();

    const trimmedName = fullName.trim();
    const trimmedId = studentId.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedId || !trimmedEmail || !password) {
      setError("Please fill in your full name, student ID, email, and password.");
      return;
    }

    if (!trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/student/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          studentId: trimmedId,
          email: trimmedEmail,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not register account.");
        return;
      }

      setMode("login");
      setEmail(trimmedEmail);
      setFullName("");
      setStudentId("");
      setPassword("");
      setSuccess("Registration successful. Please sign in with your credentials.");
    } catch {
      setError("Cannot reach the backend server. Make sure Flask is running on port 5000.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/student/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        return;
      }

      setPassword("");
      setSuccess(`Signed in as ${data.user.name}.`);
      onAuthChange(data.user);
    } catch {
      setError("Cannot reach the backend server. Make sure Flask is running on port 5000.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    resetMessages();
    localStorage.removeItem(SESSION_KEY);
    onAuthChange(null);
  };

  if (currentUser) {
    return (
      <div className="auth-card">
        <div className="auth-header">
          <div>
            <span className="confirmation-badge">Authenticated</span>
            <h3>{currentUser.name}</h3>
            <p className="subtitle">
              {currentUser.studentId} • {currentUser.email}
            </p>
          </div>
          {onClose && (
            <button className="modal-close" onClick={onClose} aria-label="Close">
              ×
            </button>
          )}
        </div>

        <div className="auth-actions">
          <button type="button" className="btn-secondary" onClick={handleLogout}>
            Sign Out
          </button>
          {onClose && (
            <button type="button" className="btn-primary" onClick={onClose}>
              Continue to Rooms
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <div className="auth-header">
        <div>
          <h3>{mode === "login" ? "Student Sign In" : "Create Student Account"}</h3>
          <p className="subtitle">
            {mode === "login"
              ? "Sign in with your registered account to browse and book rooms."
              : "Register your student details; you will be taken to Sign In next."}
          </p>
        </div>
        {onClose && (
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        )}
      </div>

      <div className="auth-tabs" role="tablist">
        <button
          type="button"
          className={mode === "login" ? "btn-primary" : "btn-secondary"}
          onClick={() => {
            setMode("login");
            resetMessages();
          }}
        >
          Login
        </button>
        <button
          type="button"
          className={mode === "register" ? "btn-primary" : "btn-secondary"}
          onClick={() => {
            setMode("register");
            resetMessages();
          }}
        >
          Register
        </button>
      </div>

      <form
        className="booking-form"
        onSubmit={mode === "login" ? handleLogin : handleRegister}
      >
        {mode === "register" && (
          <>
            <div className="form-field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                className="form-control"
                placeholder="e.g. Jordan Rivera"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="auth-student-id">Student ID</label>
              <input
                id="auth-student-id"
                type="text"
                className="form-control"
                placeholder="e.g. STU-2026-042"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="form-field">
          <label htmlFor="auth-email">Campus / Personal Email</label>
          <input
            id="auth-email"
            type="email"
            className="form-control"
            placeholder="jordan@campus.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            className="form-control"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="selection-banner">{success}</p>}

        <div className="auth-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting
              ? mode === "login"
                ? "Signing In..."
                : "Registering..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </div>
      </form>
    </div>
  );
}