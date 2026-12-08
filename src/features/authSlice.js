import { createSlice } from "@reduxjs/toolkit";
import {
  clearSession,
  createSession,
  getValidSession,
  touchSessionActivity,
} from "../utils/security";

function loadInitialAuth() {
  const session = getValidSession();
  if (!session) {
    return {
      user: null,
      token: null,
      expiresAt: null,
      isAuthenticated: false,
    };
  }
  return {
    user: session.user,
    token: session.token,
    expiresAt: session.expiresAt,
    isAuthenticated: true,
  };
}

const authSlice = createSlice({
  name: "auth",
  initialState: loadInitialAuth(),
  reducers: {
    loginSuccess: (state, action) => {
      const session = createSession(action.payload);
      state.user = session.user;
      state.token = session.token;
      state.expiresAt = session.expiresAt;
      state.isAuthenticated = true;
    },
    logoutSuccess: (state) => {
      clearSession();
      state.user = null;
      state.token = null;
      state.expiresAt = null;
      state.isAuthenticated = false;
    },
    syncSession: (state) => {
      const session = touchSessionActivity();
      if (!session) {
        state.user = null;
        state.token = null;
        state.expiresAt = null;
        state.isAuthenticated = false;
      } else {
        state.user = session.user;
        state.token = session.token;
        state.expiresAt = session.expiresAt;
        state.isAuthenticated = true;
      }
    },
  },
});

export const { loginSuccess, logoutSuccess, syncSession } = authSlice.actions;
export default authSlice.reducer;
