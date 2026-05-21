import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import { fetchProfileThunk, hydrateSessionThunk, loginThunk, logoutThunk, signupThunk } from "./authThunks";
import type { ProfileRecord, UserSession } from "../types";

export interface AuthState {
  session: UserSession | null;
  profile: ProfileRecord | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  session: null,
  profile: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<UserSession | null>) {
      state.session = action.payload;
      state.isAuthenticated = Boolean(action.payload?.accessToken);
    },
    clearAuthError(state) {
      state.error = null;
    },
    resetAuthState(state) {
      state.session = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateSessionThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(hydrateSessionThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.session = action.payload;
        state.isAuthenticated = Boolean(action.payload?.accessToken);
      })
      .addCase(hydrateSessionThunk.rejected, (state, action) => {
        state.loading = false;
        state.session = null;
        state.isAuthenticated = false;
        state.error = action.payload ?? "Failed to restore session";
      })
      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.session = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Login failed";
      })
      .addCase(signupThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.session = action.payload;
        state.isAuthenticated = Boolean(action.payload?.accessToken);
      })
      .addCase(signupThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Sign up failed";
      })
      .addCase(logoutThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.loading = false;
        state.session = null;
        state.profile = null;
        state.isAuthenticated = false;
      })
      .addCase(logoutThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Logout failed";
      })
      .addCase(fetchProfileThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProfileThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? "Failed to load profile";
      });
  },
});

export const { setSession, clearAuthError, resetAuthState } = authSlice.actions;
export default authSlice.reducer;
