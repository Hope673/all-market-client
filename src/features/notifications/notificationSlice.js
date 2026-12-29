import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import { getUnreadCount } from "../../services/notificationService";

const initialState = {
  unreadCount: 0,
  requestId: null,
};

export const fetchUnreadCount = createAsyncThunk(
  "notifications/fetchUnreadCount",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getUnreadCount();

      return data.unreadCount;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load notifications.",
      );
    }
  },
  {
    condition: (_, { getState }) => !getState().notifications.requestId,
  },
);

const notificationSlice = createSlice({
  name: "notifications",

  initialState,

  reducers: {
    resetNotifications: () => initialState,
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchUnreadCount.pending, (state, action) => {
        state.requestId = action.meta.requestId;
      })

      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) {
          return;
        }

        state.unreadCount = action.payload;
        state.requestId = null;
      })

      .addCase(fetchUnreadCount.rejected, (state, action) => {
        if (state.requestId === action.meta.requestId) {
          state.requestId = null;
        }
      });
  },
});

export const { resetNotifications } = notificationSlice.actions;

export default notificationSlice.reducer;
