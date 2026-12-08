import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

function Navbar() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const favoriteTrainers = useSelector((state) => state.favoriteTrainers);

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/" className="nav-brand">
          FitPulse Gym
        </Link>
        <Link to="/">Home</Link>
        <Link to="/trainers">Trainers</Link>
        {isAuthenticated && (
          <>
            <Link to="/members">Members</Link>
            <Link to="/favorite-trainers">
              Favorite Trainers ({favoriteTrainers.length})
            </Link>
          </>
        )}
      </div>

      <div className="nav-right">
        {!isAuthenticated ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="nav-cta">
              Signup
            </Link>
          </>
        ) : (
          <>
            <span className="user-badge">
              {user?.name} ({user?.role})
            </span>
            <Link to="/logout" className="nav-logout">
              Logout
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
