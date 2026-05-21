import { createAsyncThunk } from "@reduxjs/toolkit";
import type { Session } from "@supabase/supabase-js";

import { getCurrentSession, login, logoutApi } from "../api/login";
import { getProfile } from "../api/getProfile";
import { signup } from "../api/signup";
import type { LoginPayload, ProfileRecord, SignupPayload, UserSession } from "../types";

function mapSession(session: Session): UserSession {
  return {
    id: session.user.id,
    email: session.user.email ?? "",
    role: "viewer",
    accessToken: session.access_token,
  };
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Unexpected authentication error";
}

export const hydrateSessionThunk = createAsyncThunk<UserSession | null, void, { rejectValue: string }>(
  "auth/hydrateSession",
  async (_, { rejectWithValue }) => {
    try {
      const session = await getCurrentSession();
      return session ? mapSession(session) : null;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const loginThunk = createAsyncThunk<UserSession, LoginPayload, { rejectValue: string }>(
  "auth/login",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const result = await login(email, password);
      if (!result.session) throw new Error("Login did not return a session");
      return mapSession(result.session);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const signupThunk = createAsyncThunk<UserSession | null, SignupPayload, { rejectValue: string }>(
  "auth/signup",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const result = await signup(email, password);
      if (!result.session) return null;
      return mapSession(result.session);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const logoutThunk = createAsyncThunk<void, void, { rejectValue: string }>(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await logoutApi();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchProfileThunk = createAsyncThunk<ProfileRecord | null, void, { rejectValue: string }>(
  "auth/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      return await getProfile();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);
