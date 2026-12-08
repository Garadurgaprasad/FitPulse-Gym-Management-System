import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api from "../services/api";
import { loginSuccess } from "../features/authSlice";
import {
  checkLoginLockout,
  normalizeEmail,
  recordFailedLogin,
  resetLoginAttempts,
  validateEmail,
  verifyPassword,
} from "../utils/security";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  const notice = location.state?.reason || location.state?.success || "";
  const isSuccessNotice = Boolean(location.state?.success);
  const redirectPath = location.state?.from?.pathname || "/members";

  useEffect(() => {
    if (lockoutSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setLockoutSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSeconds]);

  if (isAuthenticated) {
    return <Navigate to="/members" replace />;
  }

  function fillDemo(demoEmail, demoPassword) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const cleanEmail = normalizeEmail(email);
    if (!validateEmail(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    const lockStatus = checkLoginLockout(cleanEmail);
    if (lockStatus.locked) {
      setLockoutSeconds(lockStatus.remainingSeconds);
      setError(
        `Too many failed login attempts. Try again in ${lockStatus.remainingSeconds}s.`
      );
      return;
    }

    setLoading(true);
    try {
      const response = await api.get("/users", {
        params: { email: cleanEmail },
      });

      const foundUser = response.data?.[0];
      if (!foundUser) {
        const failInfo = recordFailedLogin(cleanEmail);
        if (failInfo.locked) {
          setLockoutSeconds(failInfo.remainingSeconds);
          setError(
            `Account temporarily locked for ${failInfo.remainingSeconds}s due to repeated failures.`
          );
        } else {
          setError(
            `Invalid email or password. (${failInfo.attemptsLeft} attempts remaining)`
          );
        }
        return;
      }

      const isMatch = await verifyPassword(
        password,
        foundUser.salt,
        foundUser.passwordHash
      );

      if (!isMatch) {
        const failInfo = recordFailedLogin(cleanEmail);
        if (failInfo.locked) {
          setLockoutSeconds(failInfo.remainingSeconds);
          setError(
            `Account temporarily locked for ${failInfo.remainingSeconds}s due to repeated failures.`
          );
        } else {
          setError(
            `Invalid email or password. (${failInfo.attemptsLeft} attempts remaining)`
          );
        }
        return;
      }

      resetLoginAttempts(cleanEmail);
      dispatch(loginSuccess(foundUser));
      navigate(redirectPath, { replace: true });
    } catch {
      setError(
        "Unable to connect to authentication server. Ensure JSON Server is running on port 3000."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Login</h1>

        {notice && (
          <div className={isSuccessNotice ? "alert-success" : "alert-info"}>
            {notice}
          </div>
        )}
        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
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

          <button
            type="submit"
            className="auth-btn"
            disabled={loading || lockoutSeconds > 0}
          >
            {lockoutSeconds > 0
              ? `Locked (${lockoutSeconds}s)`
              : loading
              ? "Verifying..."
              : "Login"}
          </button>
        </form>

        <div className="demo-box">
          <p className="demo-title">Demo Accounts (PBKDF2 Hashed):</p>
          <div className="demo-actions">
            <button
              type="button"
              className="demo-btn"
              onClick={() => fillDemo("admin@fitpulse.com", "Admin@123")}
            >
              Fill Admin (Full CRUD)
            </button>
            <button
              type="button"
              className="demo-btn"
              onClick={() => fillDemo("member@fitpulse.com", "Member@123")}
            >
              Fill Member (Read + Favorites)
            </button>
          </div>
        </div>

        <p>
          New to FitPulse? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
