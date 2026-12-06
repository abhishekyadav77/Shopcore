import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { cartService } from "../services/cartService";

// Every thunk resolves to the FULL, freshly server-computed cart (see
// cart.service.js on the backend) — so after any mutation, the whole slice
// is simply replaced with what the server says is true. No client-side math.
const unwrap = (promise) => promise.then((res) => res.data);

export const fetchCart = createAsyncThunk("cart/fetch", async (_, { rejectWithValue }) => {
  try {
    return await unwrap(cartService.get());
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const addToCart = createAsyncThunk("cart/addItem", async (payload, { rejectWithValue }) => {
  try {
    return await unwrap(cartService.addItem(payload));
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateCartItem = createAsyncThunk("cart/updateItem", async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    return await unwrap(cartService.updateItem(itemId, quantity));
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const removeCartItem = createAsyncThunk("cart/removeItem", async (itemId, { rejectWithValue }) => {
  try {
    return await unwrap(cartService.removeItem(itemId));
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const clearCart = createAsyncThunk("cart/clear", async (_, { rejectWithValue }) => {
  try {
    return await unwrap(cartService.clear());
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const initialState = {
  cart: null, // { _id, items, itemCount, subtotal }
  status: "idle", // idle | loading | succeeded | failed
  error: null,
  // Per-item in-flight tracking so ONE row's spinner doesn't disable the whole cart.
  pendingItemIds: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCartError: (state) => {
      state.error = null;
    },
    // Called on logout — the cart is per-user; nothing here should survive
    // into whatever session comes next in this same browser tab.
    resetCart: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // All addCase() calls must come before any addMatcher() — RTK enforces this order.
      .addCase(fetchCart.pending, (state) => {
        state.status = "loading";
      })
      .addCase(addToCart.pending, (state) => {
        state.error = null;
      })
      .addCase(updateCartItem.pending, (state, action) => {
        state.pendingItemIds.push(action.meta.arg.itemId);
      })
      .addCase(removeCartItem.pending, (state, action) => {
        state.pendingItemIds.push(action.meta.arg);
      })
      .addMatcher(
        (action) => action.type.startsWith("cart/") && action.type.endsWith("/fulfilled"),
        (state, action) => {
          state.status = "succeeded";
          state.cart = action.payload;
          state.error = null;
          state.pendingItemIds = [];
        }
      )
      .addMatcher(
        (action) => action.type.startsWith("cart/") && action.type.endsWith("/rejected"),
        (state, action) => {
          state.status = "failed";
          state.error = action.payload;
          state.pendingItemIds = [];
        }
      )

            // wishlist/moveToCart resolves to { cart, wishlist } in one request —
      // this keeps the cart slice in sync without wishlistSlice needing to
      // import or dispatch into cartSlice directly.
      .addMatcher(
        (action) => action.type === "wishlist/moveToCart/fulfilled",
        (state, action) => {
          state.status = "succeeded";
          state.cart = action.payload.cart;
          state.error = null;
        }
      );
  },
});

export const { clearCartError, resetCart } = cartSlice.actions;
export default cartSlice.reducer;