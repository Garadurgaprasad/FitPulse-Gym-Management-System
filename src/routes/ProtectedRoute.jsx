import { Link, Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { getValidSession } from "../utils/security";

function ProtectedRoute({ children, allowedRoles }) {
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const session = getValidSession();

  if (!isAuthenticated || !session) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          reason: "Authentication required. Please log in to continue.",
        }}
      />
    );
  }

  if (
    Array.isArray(allowedRoles) &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user?.role)
  ) {
    return (
      <div className="empty-state">
        <h2>Access Denied (403)</h2>
        <p>
          Your current role (<strong>{user?.role}</strong>) does not have
          permission to manage member records.
        </p>
        <Link to="/members" className="add-btn">
          Back to Members
        </Link>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
