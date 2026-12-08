import { createSlice } from "@reduxjs/toolkit";

const FAVORITES_KEY = "favoriteTrainers";

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFavorites(list) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
}

const favoriteTrainersSlice = createSlice({
  name: "favoriteTrainers",
  initialState: loadFavorites(),
  reducers: {
    addFavoriteTrainer: (state, action) => {
      const exists = state.find(
        (trainer) => String(trainer.id) === String(action.payload.id)
      );
      if (!exists) {
        state.push(action.payload);
        saveFavorites(state);
      }
    },
    removeFavoriteTrainer: (state, action) => {
      const updated = state.filter(
        (trainer) => String(trainer.id) !== String(action.payload)
      );
      saveFavorites(updated);
      return updated;
    },
    clearFavoriteTrainers: () => {
      saveFavorites([]);
      return [];
    },
  },
});

export const {
  addFavoriteTrainer,
  removeFavoriteTrainer,
  clearFavoriteTrainers,
} = favoriteTrainersSlice.actions;

export default favoriteTrainersSlice.reducer;
