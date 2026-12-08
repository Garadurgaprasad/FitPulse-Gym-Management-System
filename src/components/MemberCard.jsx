import { Link } from "react-router-dom";

const DEFAULT_MEMBER_IMG =
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80";

function MemberCard({ member, onDelete, canManage }) {
  const statusClass = `status-badge status-${String(member.status || "active").toLowerCase()}`;

  return (
    <div className="card">
      <img
        src={member.image || DEFAULT_MEMBER_IMG}
        alt={member.name}
        onError={(e) => {
          e.currentTarget.src = DEFAULT_MEMBER_IMG;
        }}
      />
      <div className="card-header-row">
        <h3>{member.name}</h3>
        <span className={statusClass}>{member.status}</span>
      </div>
      <p>
        <strong>Plan:</strong> {member.plan} ({member.budget})
      </p>
      <p>
        <strong>Trainer:</strong> {member.trainer || "Unassigned"}
      </p>
      <p>
        <strong>Goal:</strong> {member.goal}
      </p>
      <p className="price-tag">₹ {member.fee} / month</p>

      <div className="card-actions">
        <Link className="view-btn" to={`/members/${member.id}`}>
          View
        </Link>
        {canManage && (
          <>
            <Link className="edit-btn" to={`/edit-member/${member.id}`}>
              Edit
            </Link>
            <button
              type="button"
              className="delete-btn"
              onClick={() => onDelete(member.id, member.name)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default MemberCard;
