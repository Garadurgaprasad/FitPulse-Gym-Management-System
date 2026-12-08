import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../services/api";
import MemberCard from "../components/MemberCard";

function Members() {
  const { user } = useSelector((state) => state.auth);
  const canManage = user?.role === "admin" || user?.role === "staff";

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [plan, setPlan] = useState("All");
  const [status, setStatus] = useState("All");
  const [budget, setBudget] = useState("All");
  const [sort, setSort] = useState("");

  useEffect(() => {
    getMembers();
  }, []);

  async function getMembers() {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/members");
      setMembers(response.data || []);
    } catch {
      setError(
        "Failed to load gym members. Please verify JSON Server is running on port 3000."
      );
    } finally {
      setLoading(false);
    }
  }

  async function deleteMember(id, name) {
    if (!canManage) return;
    const confirmed = window.confirm(
      `Are you sure you want to remove member "${name}"?`
    );
    if (!confirmed) return;

    try {
      await api.delete(`/members/${id}`);
      setMembers((prev) =>
        prev.filter((member) => String(member.id) !== String(id))
      );
    } catch {
      setError("Could not delete member. Please try again.");
    }
  }

  const filteredMembers = members.filter((member) => {
    const query = search.trim().toLowerCase();
    const searchMatch =
      !query ||
      String(member.name || "").toLowerCase().includes(query) ||
      String(member.email || "").toLowerCase().includes(query) ||
      String(member.trainer || "").toLowerCase().includes(query) ||
      String(member.goal || "").toLowerCase().includes(query);

    const planMatch = plan === "All" || member.plan === plan;
    const statusMatch = status === "All" || member.status === status;
    const budgetMatch = budget === "All" || member.budget === budget;

    return searchMatch && planMatch && statusMatch && budgetMatch;
  });

  const finalMembers = [...filteredMembers];
  if (sort === "fee-high") {
    finalMembers.sort((a, b) => Number(b.fee) - Number(a.fee));
  } else if (sort === "fee-low") {
    finalMembers.sort((a, b) => Number(a.fee) - Number(b.fee));
  } else if (sort === "name-asc") {
    finalMembers.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Gym Members ({finalMembers.length})</h1>
          <p className="page-subtitle">
            Search, filter, and manage active gym memberships.
          </p>
        </div>

        {canManage && (
          <Link to="/add-member" className="add-btn">
            + Add Member
          </Link>
        )}
      </div>

      {!canManage && (
        <div className="alert-info">
          Read-only view: signed in as <strong>{user?.role}</strong>. Admin or
          Staff role is required to add, edit, or delete members.
        </div>
      )}

      <div className="filters">
        <input
          type="text"
          placeholder="Search member, email, goal, trainer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={plan} onChange={(e) => setPlan(e.target.value)}>
          <option value="All">All Plans</option>
          <option value="Basic">Basic</option>
          <option value="Pro">Pro</option>
          <option value="VIP">VIP</option>
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Frozen">Frozen</option>
          <option value="Expired">Expired</option>
        </select>

        <select value={budget} onChange={(e) => setBudget(e.target.value)}>
          <option value="All">All Budgets</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort By</option>
          <option value="fee-high">Fee: High To Low</option>
          <option value="fee-low">Fee: Low To High</option>
          <option value="name-asc">Name: A to Z</option>
        </select>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="empty-state">
          <h2>Loading members...</h2>
        </div>
      ) : finalMembers.length === 0 ? (
        <div className="empty-state">
          <h2>No Matching Members Found</h2>
          <p>Try clearing your search or filter criteria.</p>
        </div>
      ) : (
        <div className="products">
          {finalMembers.map((member) => (
            <MemberCard
              key={member.id}
              member={member}
              onDelete={deleteMember}
              canManage={canManage}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Members;
