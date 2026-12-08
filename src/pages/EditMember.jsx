import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import {
  normalizeEmail,
  sanitizeImageUrl,
  sanitizeText,
  validateEmail,
} from "../utils/security";

const DEFAULT_MEMBER_IMG =
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80";

function EditMember() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    plan: "Pro",
    status: "Active",
    budget: "Medium",
    fee: "",
    joinDate: "",
    expiryDate: "",
    goal: "",
    trainer: "",
    highlight: "",
    image: "",
    description: "",
    features: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getMember() {
      try {
        const response = await api.get(`/members/${id}`);
        const data = response.data;
        setFormData({
          ...data,
          fee: String(data.fee ?? ""),
          features: Array.isArray(data.features) ? data.features.join(", ") : "",
        });
      } catch {
        setError("Unable to load member details.");
      } finally {
        setLoading(false);
      }
    }
    getMember();
  }, [id]);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const cleanName = sanitizeText(formData.name, 80);
    const cleanEmail = normalizeEmail(formData.email);
    const feeNumber = Number(formData.fee);

    if (cleanName.length < 2) {
      setError("Member name must be at least 2 characters.");
      return;
    }
    if (!validateEmail(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (Number.isNaN(feeNumber) || feeNumber <= 0) {
      setError("Monthly fee must be a positive number.");
      return;
    }

    const payload = {
      ...formData,
      name: cleanName,
      email: cleanEmail,
      phone: sanitizeText(formData.phone, 30),
      fee: feeNumber,
      currency: formData.currency || "INR",
      goal: sanitizeText(formData.goal, 100),
      trainer: sanitizeText(formData.trainer, 80),
      highlight: sanitizeText(formData.highlight, 100),
      image: sanitizeImageUrl(formData.image, DEFAULT_MEMBER_IMG),
      description: sanitizeText(formData.description, 500),
      features: String(formData.features || "")
        .split(",")
        .map((item) => sanitizeText(item, 60))
        .filter(Boolean),
    };

    setSaving(true);
    try {
      await api.put(`/members/${id}`, payload);
      navigate("/members");
    } catch {
      setError("Failed to update member. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <h2>Loading...</h2>;
  }

  return (
    <div className="form-container">
      <h2>Edit Member</h2>
      {error && <div className="alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Member Full Name"
          value={formData.name}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Member Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="phone"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={handleChange}
        />

        <div className="form-row">
          <select name="plan" value={formData.plan} onChange={handleChange}>
            <option value="Basic">Plan: Basic</option>
            <option value="Pro">Plan: Pro</option>
            <option value="VIP">Plan: VIP</option>
          </select>

          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="Active">Status: Active</option>
            <option value="Frozen">Status: Frozen</option>
            <option value="Expired">Status: Expired</option>
          </select>

          <select name="budget" value={formData.budget} onChange={handleChange}>
            <option value="Low">Budget: Low</option>
            <option value="Medium">Budget: Medium</option>
            <option value="High">Budget: High</option>
          </select>
        </div>

        <input
          type="number"
          name="fee"
          placeholder="Monthly Fee (INR)"
          value={formData.fee}
          onChange={handleChange}
          min="1"
          required
        />

        <div className="form-row">
          <input
            type="date"
            name="joinDate"
            value={formData.joinDate}
            onChange={handleChange}
          />
          <input
            type="date"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleChange}
          />
        </div>

        <input
          type="text"
          name="goal"
          placeholder="Fitness Goal"
          value={formData.goal}
          onChange={handleChange}
        />
        <input
          type="text"
          name="trainer"
          placeholder="Assigned Trainer"
          value={formData.trainer}
          onChange={handleChange}
        />
        <input
          type="text"
          name="highlight"
          placeholder="Plan Highlight"
          value={formData.highlight}
          onChange={handleChange}
        />
        <input
          type="url"
          name="image"
          placeholder="Profile Image URL (https://...)"
          value={formData.image}
          onChange={handleChange}
        />
        <input
          type="text"
          name="features"
          placeholder="Included Benefits (comma separated)"
          value={formData.features}
          onChange={handleChange}
        />
        <textarea
          name="description"
          placeholder="Notes / Training Background"
          value={formData.description}
          onChange={handleChange}
        />

        <div className="form-actions">
          <button type="submit" className="submit-btn" disabled={saving}>
            {saving ? "Updating..." : "Update Member"}
          </button>
          <Link to="/members" className="secondary-btn cancel-link">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default EditMember;
