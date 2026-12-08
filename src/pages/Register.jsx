import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../services/api";
import {
  generateSalt,
  hashPassword,
  normalizeEmail,
  sanitizeText,
  validateEmail,
  validatePasswordStrength,
} from "../utils/security";

function Register() {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "admin",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/members" replace />;
  }

  const strength = validatePasswordStrength(user.password);

  function handleChange(e) {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const cleanName = sanitizeText(user.name, 80);
    const cleanEmail = normalizeEmail(user.email);

    if (cleanName.length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!validateEmail(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!strength.isValid) {
      setError(
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character."
      );
      return;
    }
    if (user.password !== user.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const allowedRoles = ["admin", "staff", "member"];
    const safeRole = allowedRoles.includes(user.role) ? user.role : "member";

    setLoading(true);
    try {
      const existing = await api.get("/users", {
        params: { email: cleanEmail },
      });

      if (existing.data && existing.data.length > 0) {
        setError("An account with this email already exists.");
        return;
      }

      const salt = generateSalt(16);
      const passwordHash = await hashPassword(user.password, salt);

      await api.post("/users", {
        name: cleanName,
        email: cleanEmail,
        role: safeRole,
        salt,
        passwordHash,
        createdAt: new Date().toISOString(),
      });

      navigate("/login", {
        state: {
          success: "Account created securely! Please log in with your credentials.",
        },
      });
    } catch {
      setError(
        "Registration failed. Please ensure JSON Server is running on port 3000."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Signup</h1>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={user.name}
            onChange={handleChange}
            autoComplete="name"
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={user.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <select
            name="role"
            value={user.role}
            onChange={handleChange}
            aria-label="Account Role"
          >
            <option value="admin">Gym Admin (Full Member CRUD + Trainers)</option>
            <option value="staff">Gym Staff (Full Member CRUD + Trainers)</option>
            <option value="member">Gym Member (View + Favorite Trainers)</option>
          </select>

          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Strong Password"
              value={user.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="toggle-password-btn"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {user.password && (
            <div className="strength-box">
              <div className="strength-bar-track">
                <div
                  className={`strength-bar-fill strength-${strength.label.toLowerCase()}`}
                  style={{ width: `${(strength.score / 5) * 100}%` }}
                />
              </div>
              <small>
                Password Strength: <strong>{strength.label}</strong> (8+ chars,
                A-Z, a-z, 0-9, symbol)
              </small>
            </div>
          )}

          <input
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            placeholder="Confirm Password"
            value={user.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Securing Account..." : "Create Account"}
          </button>
        </form>

        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
