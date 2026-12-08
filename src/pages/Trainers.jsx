import { useEffect, useState } from "react";
import api from "../services/api";
import TrainerCard from "../components/TrainerCard";

function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [budget, setBudget] = useState("All");
  const [sort, setSort] = useState("");

  useEffect(() => {
    async function getTrainers() {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/trainers");
        setTrainers(response.data || []);
      } catch {
        setError(
          "Failed to load trainers. Please ensure JSON Server is running on port 3000."
        );
      } finally {
        setLoading(false);
      }
    }
    getTrainers();
  }, []);

  const filteredTrainers = trainers.filter((trainer) => {
    const query = search.trim().toLowerCase();
    const searchMatch =
      !query ||
      String(trainer.name || "").toLowerCase().includes(query) ||
      String(trainer.specialty || "").toLowerCase().includes(query) ||
      String(trainer.highlight || "").toLowerCase().includes(query);

    const specialtyMatch =
      specialty === "All" || trainer.specialty === specialty;
    const budgetMatch = budget === "All" || trainer.budget === budget;

    return searchMatch && specialtyMatch && budgetMatch;
  });

  const finalTrainers = [...filteredTrainers];
  if (sort === "high") {
    finalTrainers.sort((a, b) => Number(b.rating) - Number(a.rating));
  } else if (sort === "low") {
    finalTrainers.sort((a, b) => Number(a.rating) - Number(b.rating));
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Certified Trainers ({finalTrainers.length})</h1>
          <p className="page-subtitle">
            Search coaches, filter by specialty or tier, and save your favorite trainers.
          </p>
        </div>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search Trainer or Specialty"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
        >
          <option value="All">All Specialties</option>
          <option value="Strength">Strength</option>
          <option value="Yoga">Yoga</option>
          <option value="CrossFit">CrossFit</option>
          <option value="Cardio">Cardio</option>
        </select>

        <select value={budget} onChange={(e) => setBudget(e.target.value)}>
          <option value="All">All Tiers</option>
          <option value="Standard">Standard</option>
          <option value="Premium">Premium</option>
          <option value="Elite">Elite</option>
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort Rating</option>
          <option value="high">High To Low</option>
          <option value="low">Low To High</option>
        </select>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="empty-state">
          <h2>Loading trainers...</h2>
        </div>
      ) : finalTrainers.length === 0 ? (
        <div className="empty-state">
          <h2>No Matching Trainers Found</h2>
          <p>Try adjusting your search or filter selections.</p>
        </div>
      ) : (
        <div className="products">
          {finalTrainers.map((trainer) => (
            <TrainerCard key={trainer.id} trainer={trainer} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Trainers;
