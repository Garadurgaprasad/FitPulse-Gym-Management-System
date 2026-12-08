import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api from "../services/api";
import {
  addFavoriteTrainer,
  removeFavoriteTrainer,
} from "../features/favoriteTrainersSlice";

const DEFAULT_TRAINER_IMG =
  "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=80";

function TrainerDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const favorites = useSelector((state) => state.favoriteTrainers);

  const [trainer, setTrainer] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getTrainer() {
      try {
        const response = await api.get(`/trainers/${id}`);
        setTrainer(response.data);
      } catch {
        setError("Trainer not found.");
      }
    }
    getTrainer();
  }, [id]);

  if (error) {
    return (
      <div className="empty-state">
        <h2>{error}</h2>
        <Link to="/trainers" className="add-btn">
          Back to Trainers
        </Link>
      </div>
    );
  }

  if (!trainer) {
    return <h2>Loading...</h2>;
  }

  const isFavorite = favorites.some(
    (item) => String(item.id) === String(trainer.id)
  );

  function handleToggleFavorite() {
    if (isFavorite) {
      dispatch(removeFavoriteTrainer(trainer.id));
    } else {
      dispatch(addFavoriteTrainer(trainer));
    }
  }

  return (
    <div className="details">
      <div className="details-top-actions">
        <Link to="/trainers" className="secondary-btn">
          ← Back to Trainers
        </Link>
        {isAuthenticated ? (
          <button
            type="button"
            className={`wishlist-btn inline-btn ${isFavorite ? "wishlist-btn-active" : ""}`}
            onClick={handleToggleFavorite}
          >
            {isFavorite ? "★ Remove From Favorites" : "❤ Add To Favorite Trainers"}
          </button>
        ) : (
          <Link to="/login" className="add-btn">
            Login to Favorite
          </Link>
        )}
      </div>

      <img
        src={trainer.image || DEFAULT_TRAINER_IMG}
        alt={trainer.name}
        onError={(e) => {
          e.currentTarget.src = DEFAULT_TRAINER_IMG;
        }}
      />

      <h1>{trainer.name}</h1>
      <p>{trainer.description}</p>

      <div className="details-grid">
        <div>
          <h3>Specialty</h3>
          <p>{trainer.specialty}</p>
        </div>
        <div>
          <h3>Coaching Tier</h3>
          <p>{trainer.budget}</p>
        </div>
        <div>
          <h3>Experience</h3>
          <p>{trainer.experience}</p>
        </div>
        <div>
          <h3>Rating</h3>
          <p>⭐ {trainer.rating} / 5.0</p>
        </div>
        <div>
          <h3>Hourly Rate</h3>
          <p>
            ₹ {trainer.hourlyRate} ({trainer.currency || "INR"})
          </p>
        </div>
        <div>
          <h3>Availability</h3>
          <p>{trainer.availability}</p>
        </div>
      </div>

      <h3>Highlight</h3>
      <p>{trainer.highlight}</p>

      {Array.isArray(trainer.certifications) &&
        trainer.certifications.length > 0 && (
          <>
            <h3>Certifications</h3>
            <ul>
              {trainer.certifications.map((cert, index) => (
                <li key={index}>{cert}</li>
              ))}
            </ul>
          </>
        )}
    </div>
  );
}

export default TrainerDetails;
