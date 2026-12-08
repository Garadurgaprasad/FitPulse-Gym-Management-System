import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/authSlice";
import favoriteTrainersReducer from "../features/favoriteTrainersSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favoriteTrainers: favoriteTrainersReducer,
  },
});
