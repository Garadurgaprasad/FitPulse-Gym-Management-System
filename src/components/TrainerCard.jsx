import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  addFavoriteTrainer,
  removeFavoriteTrainer,
} from "../features/favoriteTrainersSlice";

const DEFAULT_TRAINER_IMG =
  "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=80";

function TrainerCard({ trainer }) {
  const dispatch = useDispatch();
  const favorites = useSelector((state) => state.favoriteTrainers);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const isFavorite = favorites.some(
    (item) => String(item.id) === String(trainer.id)
  );

  function handleFavoriteToggle() {
    if (isFavorite) {
      dispatch(removeFavoriteTrainer(trainer.id));
    } else {
      dispatch(addFavoriteTrainer(trainer));
    }
  }

  return (
    <div className="card">
      <img
        src={trainer.image || DEFAULT_TRAINER_IMG}
        alt={trainer.name}
        onError={(e) => {
          e.currentTarget.src = DEFAULT_TRAINER_IMG;
        }}
      />
      <div className="card-header-row">
        <h3>{trainer.name}</h3>
        <span className="tier-badge">{trainer.budget}</span>
      </div>
      <p>
        <strong>Specialty:</strong> {trainer.specialty}
      </p>
      <p>
        <strong>Experience:</strong> {trainer.experience}
      </p>
      <p>⭐ {trainer.rating} • ₹ {trainer.hourlyRate}/hr</p>

      <div className="card-actions">
        <Link className="view-btn" to={`/trainers/${trainer.id}`}>
          View Details
        </Link>
      </div>

      {isAuthenticated ? (
        <button
          type="button"
          className={`wishlist-btn ${isFavorite ? "wishlist-btn-active" : ""}`}
          onClick={handleFavoriteToggle}
        >
          {isFavorite ? "★ Favorited (Click to Remove)" : "❤ Add To Favorite Trainers"}
        </button>
      ) : (
        <Link to="/login" className="wishlist-btn wishlist-btn-link">
          Login to Save Favorite
        </Link>
      )}
    </div>
  );
}

export default TrainerCard;
