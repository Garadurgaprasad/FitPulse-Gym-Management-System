import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  clearFavoriteTrainers,
  removeFavoriteTrainer,
} from "../features/favoriteTrainersSlice";

const DEFAULT_TRAINER_IMG =
  "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=80";

function FavoriteTrainers() {
  const dispatch = useDispatch();
  const favorites = useSelector((state) => state.favoriteTrainers);

  return (
    <div className="wishlist-container">
      <div className="page-header">
        <h1 className="page-title">
          My Favorite Trainers ({favorites.length})
        </h1>
        {favorites.length > 0 && (
          <button
            type="button"
            className="delete-btn inline-btn"
            onClick={() => dispatch(clearFavoriteTrainers())}
          >
            Clear All
          </button>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="empty-wishlist">
          <h2>No Favorite Trainers Yet</h2>
          <p>Browse the Trainers page and save your preferred coaches.</p>
          <Link to="/trainers" className="add-btn">
            Browse Trainers
          </Link>
        </div>
      ) : (
        <div className="wishlist-grid">
          {favorites.map((trainer) => (
            <div key={trainer.id} className="wishlist-card">
              <img
                src={trainer.image || DEFAULT_TRAINER_IMG}
                alt={trainer.name}
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_TRAINER_IMG;
                }}
              />
              <div className="wishlist-content">
                <h2>{trainer.name}</h2>
                <p>🏋️ {trainer.specialty}</p>
                <p>⭐ {trainer.rating}</p>
                <p>💰 ₹{trainer.hourlyRate}/hr</p>
                <p>🕒 {trainer.availability}</p>

                <div className="card-actions wishlist-actions">
                  <Link
                    to={`/trainers/${trainer.id}`}
                    className="view-btn"
                  >
                    View Profile
                  </Link>
                  <button
                    type="button"
                    className="remove-fav-btn"
                    onClick={() => dispatch(removeFavoriteTrainer(trainer.id))}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FavoriteTrainers;
