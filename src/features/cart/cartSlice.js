import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  getCart,
  addCartItem,
  updateCartItem,
  deleteCartItem,
} from "../../services/cartService";

const initialState = {
  items: [],
  isLoading: false,
  isUpdating: false,
  error: null,
};

const normalizeCart = (data) => {
  const items = data.cart?.items ?? data.items;

  if (!Array.isArray(items)) {
    throw new Error("Invalid cart response");
  }

  return items
    .filter((item) => item.product?._id)
    .map(({ product, quantity }) => ({
      ...product,
      id: product._id,
      title: product.name,
      image: product.images?.[0],
      quantity,
    }));
};

const getError = (error) =>
  error.response?.data?.message || error.message || "Something went wrong";

// FETCH CART
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (_, { rejectWithValue }) => {
    try {
      return normalizeCart(await getCart());
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

// ADD PRODUCT
export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      await addCartItem(productId, quantity);

      return normalizeCart(await getCart());
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

// REMOVE PRODUCT
export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async (productId, { rejectWithValue }) => {
    try {
      await deleteCartItem(productId);

      return normalizeCart(await getCart());
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

// INCREASE QUANTITY
export const increaseQuantity = createAsyncThunk(
  "cart/increaseQuantity",
  async (productId, { getState, rejectWithValue }) => {
    try {
      const item = getState().cart.items.find((item) => item.id === productId);

      if (!item) {
        throw new Error("Product not found in cart");
      }

      if (item.quantity >= item.stock) {
        throw new Error("Available stock limit reached");
      }

      await updateCartItem(productId, item.quantity + 1);

      return normalizeCart(await getCart());
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

// DECREASE QUANTITY
export const decreaseQuantity = createAsyncThunk(
  "cart/decreaseQuantity",
  async (productId, { getState, rejectWithValue }) => {
    try {
      const item = getState().cart.items.find((item) => item.id === productId);

      if (!item) {
        throw new Error("Product not found in cart");
      }

      if (item.quantity > 1) {
        await updateCartItem(productId, item.quantity - 1);
      }

      return normalizeCart(await getCart());
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {
    clearCart: () => initialState,

    clearCartError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })

      .addCase(fetchCart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })

      .addCase(fetchCart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    const mutations = [
      addToCart,
      removeFromCart,
      increaseQuantity,
      decreaseQuantity,
    ];

    mutations.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.isUpdating = true;
          state.error = null;
        })

        .addCase(thunk.fulfilled, (state, action) => {
          state.isUpdating = false;
          state.items = action.payload;
        })

        .addCase(thunk.rejected, (state, action) => {
          state.isUpdating = false;
          state.error = action.payload;
        });
    });
  },
});

export const { clearCart, clearCartError } = cartSlice.actions;

export default cartSlice.reducer;
