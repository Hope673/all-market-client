import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  getWishlist,
  saveProduct,
  unsaveProduct,
  deleteWishlistItem,
} from "../../services/wishlistService";

const initialState = {
  items: [],
  isLoading: false,
  isUpdating: false,
  isInitialized: false,
  error: null,
  fetchRequestId: null,
  mutationRequestId: null,
};

const getError = (error) =>
  error.response?.data?.message || error.message || "Something went wrong.";

export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (_, { rejectWithValue }) => {
    try {
      const data = await getWishlist();

      return data.wishlist;
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
  {
    condition: (_, { getState }) => {
      const wishlist = getState().wishlist;

      return !wishlist.isLoading && !wishlist.isUpdating;
    },
  },
);

export const toggleWishlist = createAsyncThunk(
  "wishlist/toggleWishlist",
  async (productId, { getState, rejectWithValue }) => {
    try {
      const { items } = getState().wishlist;

      const exists = items.some(
        (item) => String(item.product?._id) === String(productId),
      );

      exists ? await unsaveProduct(productId) : await saveProduct(productId);

      const data = await getWishlist();

      return data.wishlist;
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
  {
    condition: (_, { getState }) => {
      const { wishlist, auth } = getState();

      return (
        auth.isAuthenticated &&
        auth.user?.role === "buyer" &&
        wishlist.isInitialized &&
        !wishlist.isLoading &&
        !wishlist.isUpdating
      );
    },
  },
);

export const removeWishlistEntry = createAsyncThunk(
  "wishlist/removeWishlistEntry",
  async (itemId, { rejectWithValue }) => {
    try {
      await deleteWishlistItem(itemId);

      return itemId;
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
  {
    condition: (_, { getState }) => {
      const { wishlist, auth } = getState();

      return (
        auth.isAuthenticated &&
        auth.user?.role === "buyer" &&
        !wishlist.isLoading &&
        !wishlist.isUpdating
      );
    },
  },
);

const wishlistSlice = createSlice({
  name: "wishlist",

  initialState,

  reducers: {
    clearWishlist: () => ({ ...initialState }),

    clearWishlistError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // FETCH WISHLIST
      .addCase(fetchWishlist.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        state.fetchRequestId = action.meta.requestId;
      })

      .addCase(fetchWishlist.fulfilled, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) return;

        state.items = action.payload;
        state.isLoading = false;
        state.isInitialized = true;
        state.fetchRequestId = null;
      })

      .addCase(fetchWishlist.rejected, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) return;

        state.isLoading = false;
        state.error = action.payload;
        state.fetchRequestId = null;
      })

      // TOGGLE PRODUCT
      .addCase(toggleWishlist.pending, (state, action) => {
        state.isUpdating = true;
        state.error = null;
        state.mutationRequestId = action.meta.requestId;
      })

      .addCase(toggleWishlist.fulfilled, (state, action) => {
        if (state.mutationRequestId !== action.meta.requestId) return;

        state.items = action.payload;
        state.isUpdating = false;
        state.mutationRequestId = null;
      })

      .addCase(toggleWishlist.rejected, (state, action) => {
        if (state.mutationRequestId !== action.meta.requestId) return;

        state.isUpdating = false;
        state.isInitialized = false;
        state.error = action.payload;
        state.mutationRequestId = null;
      })

      // REMOVE ENTRY
      .addCase(removeWishlistEntry.pending, (state, action) => {
        state.isUpdating = true;
        state.error = null;
        state.mutationRequestId = action.meta.requestId;
      })

      .addCase(removeWishlistEntry.fulfilled, (state, action) => {
        if (state.mutationRequestId !== action.meta.requestId) return;

        state.items = state.items.filter((item) => item._id !== action.payload);

        state.isUpdating = false;
        state.mutationRequestId = null;
      })

      .addCase(removeWishlistEntry.rejected, (state, action) => {
        if (state.mutationRequestId !== action.meta.requestId) return;

        state.isUpdating = false;
        state.error = action.payload;
        state.mutationRequestId = null;
      });
  },
});

export const { clearWishlist, clearWishlistError } = wishlistSlice.actions;

export const selectWishlistCount = (state) => state.wishlist.items.length;

export const selectIsWishlisted = (state, productId) =>
  state.wishlist.items.some(
    (item) => String(item.product?._id) === String(productId),
  );

export default wishlistSlice.reducer;
