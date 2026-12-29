import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  loginUser,
  registerUser,
  restoreSession,
  logoutUser,
} from "../../services/authService";
import { setAccessToken } from "../../services/api";

const extractErrorMessage = (error, fallback) => {
  const data = error?.response?.data;

  if (typeof data === "string") return data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.msg || e.message || e).join(", ");
  }
  if (data?.message) return data.message;
  if (error?.message === "Network Error") {
    return "Cannot reach the server. Check your connection or CORS settings.";
  }
  return error?.message || fallback;
};

export const initializeAuth = createAsyncThunk(
  "auth/initialize",
  async (_, { rejectWithValue }) => {
    try {
      return await restoreSession();
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, "No active session"));
    }
  },
  {
    condition: (_, { getState }) => {
      const { isLoading, isInitialized } = getState().auth;

      return !isLoading && !isInitialized;
    },
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const data = await registerUser(userData);
      const token = data?.accessToken ?? data?.token;
      if (token) setAccessToken(token);

      const user = data?.user ?? data?.data?.user;
      if (!user) {
        return rejectWithValue(
          "Unexpected server response during registration.",
        );
      }
      return user;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, "Registration failed"));
    }
  },
);

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const data = await loginUser(credentials);
      const token = data?.accessToken ?? data?.token;
      if (token) setAccessToken(token);

      const user = data?.user ?? data?.data?.user;
      if (!user) {
        return rejectWithValue("Unexpected server response during login.");
      }
      return user;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error, "Login failed"));
    }
  },
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await logoutUser();
      setAccessToken(null);
      return true;
    } catch (error) {
      setAccessToken(null);
      return rejectWithValue(extractErrorMessage(error, "Logout failed"));
    }
  },
);

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    sessionExpired: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.error = "Your session has expired. Please log in again.";
    },
    updateAuthUser: (state, action) => {
      if (state.user) {
        state.user = {
          ...state.user,
          ...action.payload,
        };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.isInitialized = true;
      })
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isLoading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isLoading = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload;
      });
  },
});

export const { clearAuthError, sessionExpired, updateAuthUser } =
  authSlice.actions;
export default authSlice.reducer;
