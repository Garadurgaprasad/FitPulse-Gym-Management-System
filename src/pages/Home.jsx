import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

function Home() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const favorites = useSelector((state) => state.favoriteTrainers);

  return (
    <div className="home-container">
      <section className="hero-card">
        <span className="hero-pill">Gym Management System</span>
        <h1>FitPulse Gym</h1>
        <p className="hero-subtitle">
          Manage gym members, filter plans and statuses, discover certified trainers,
          and protect member records with end-to-end authentication and role-based access control.
        </p>

        <div className="hero-actions">
          {isAuthenticated ? (
            <>
              <Link to="/members" className="add-btn">
                Manage Members
              </Link>
              <Link to="/trainers" className="secondary-btn">
                Browse Trainers
              </Link>
              <Link to="/favorite-trainers" className="secondary-btn">
                Favorite Trainers ({favorites.length})
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="add-btn">
                Login to Dashboard
              </Link>
              <Link to="/register" className="secondary-btn">
                Create Account (Signup)
              </Link>
              <Link to="/trainers" className="secondary-btn">
                Explore Trainers
              </Link>
            </>
          )}
        </div>

        {isAuthenticated && (
          <div className="session-banner">
            Signed in as <strong>{user?.name}</strong> ({user?.email}) • Role:{" "}
            <strong>{user?.role}</strong>
          </div>
        )}
      </section>

      <section className="feature-grid">
        <div className="feature-box">
          <h3>Member CRUD</h3>
          <p>
            Create, view, edit, and remove gym memberships with plan pricing,
            status tracking, and assigned trainers.
          </p>
        </div>
        <div className="feature-box">
          <h3>Search &amp; Multi-Filter</h3>
          <p>
            Instantly search members and trainers by name or specialty, filter by
            plan, status, or budget tier, and sort by rating or fee.
          </p>
        </div>
        <div className="feature-box">
          <h3>Favorite Trainers</h3>
          <p>
            Save top-rated coaches to your Redux-powered Favorite Trainers list
            with automatic LocalStorage persistence.
          </p>
        </div>
        <div className="feature-box">
          <h3>Hardened Security</h3>
          <p>
            PBKDF2-SHA256 salted password hashing, brute-force lockout protection,
            RBAC routes, CSRF headers, and 15-minute idle session timeout.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;
