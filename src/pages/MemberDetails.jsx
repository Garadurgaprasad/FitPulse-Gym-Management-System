import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../services/api";

const DEFAULT_MEMBER_IMG =
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80";

function MemberDetails() {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const canManage = user?.role === "admin" || user?.role === "staff";

  const [member, setMember] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getMember() {
      try {
        const response = await api.get(`/members/${id}`);
        setMember(response.data);
      } catch {
        setError("Member record not found.");
      }
    }
    getMember();
  }, [id]);

  if (error) {
    return (
      <div className="empty-state">
        <h2>{error}</h2>
        <Link to="/members" className="add-btn">
          Back to Members
        </Link>
      </div>
    );
  }

  if (!member) {
    return <h2>Loading...</h2>;
  }

  return (
    <div className="details">
      <div className="details-top-actions">
        <Link to="/members" className="secondary-btn">
          ← Back to Members
        </Link>
        {canManage && (
          <Link to={`/edit-member/${member.id}`} className="edit-btn inline-btn">
            Edit Member
          </Link>
        )}
      </div>

      <img
        src={member.image || DEFAULT_MEMBER_IMG}
        alt={member.name}
        onError={(e) => {
          e.currentTarget.src = DEFAULT_MEMBER_IMG;
        }}
      />

      <h1>{member.name}</h1>
      <p>{member.description}</p>

      <div className="details-grid">
        <div>
          <h3>Email</h3>
          <p>{member.email}</p>
        </div>
        <div>
          <h3>Phone</h3>
          <p>{member.phone}</p>
        </div>
        <div>
          <h3>Membership Plan</h3>
          <p>
            {member.plan} ({member.budget} Tier)
          </p>
        </div>
        <div>
          <h3>Status</h3>
          <p>{member.status}</p>
        </div>
        <div>
          <h3>Monthly Fee</h3>
          <p>
            ₹ {member.fee} ({member.currency || "INR"})
          </p>
        </div>
        <div>
          <h3>Assigned Trainer</h3>
          <p>{member.trainer || "Unassigned"}</p>
        </div>
        <div>
          <h3>Join Date</h3>
          <p>{member.joinDate}</p>
        </div>
        <div>
          <h3>Expiry Date</h3>
          <p>{member.expiryDate}</p>
        </div>
        <div>
          <h3>Fitness Goal</h3>
          <p>{member.goal}</p>
        </div>
        <div>
          <h3>Highlight</h3>
          <p>{member.highlight}</p>
        </div>
      </div>

      {Array.isArray(member.features) && member.features.length > 0 && (
        <>
          <h3>Included Benefits</h3>
          <ul>
            {member.features.map((feature, index) => (
              <li key={index}>{feature}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default MemberDetails;
