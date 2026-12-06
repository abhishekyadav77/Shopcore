import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { wishlistService } from "../services/wishlistService";

const unwrap = (promise) => promise.then((res) => res.data);

export const fetchWishlist = createAsyncThunk("wishlist/fetch", async (_, { rejectWithValue }) => {
  try {
    return await unwrap(wishlistService.get());
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const addToWishlist = createAsyncThunk("wishlist/addItem", async (productId, { rejectWithValue }) => {
  try {
    return await unwrap(wishlistService.addItem(productId));
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const removeFromWishlist = createAsyncThunk("wishlist/removeItem", async (productId, { rejectWithValue }) => {
  try {
    return await unwrap(wishlistService.removeItem(productId));
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

// Resolves to { cart, wishlist } — cartSlice listens for this exact action
// type too (see its addMatcher) so both slices update from one API call.
export const moveToCart = createAsyncThunk("wishlist/moveToCart", async ({ productId, variantId }, { rejectWithValue }) => {
  try {
    return await unwrap(wishlistService.moveToCart(productId, variantId));
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const initialState = {
  wishlist: null, // { _id, items, itemCount }
  status: "idle", // idle | loading | succeeded | failed
  error: null,
  // Per-item in-flight tracking, same pattern as cartSlice's pendingItemIds.
  pendingProductIds: [],
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    clearWishlistError: (state) => {
      state.error = null;
    },
    // Called on logout — per-user data, must not leak into the next session.
    resetWishlist: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.status = "loading";
      })
      .addCase(addToWishlist.pending, (state, action) => {
        state.pendingProductIds.push(action.meta.arg);
        state.error = null;
      })
      .addCase(removeFromWishlist.pending, (state, action) => {
        state.pendingProductIds.push(action.meta.arg);
      })
      .addCase(moveToCart.pending, (state, action) => {
        state.pendingProductIds.push(action.meta.arg.productId);
        state.error = null;
      })
      .addMatcher(
        (action) => action.type.startsWith("wishlist/") && action.type.endsWith("/fulfilled"),
        (state, action) => {
          state.status = "succeeded";
          // fetch/addItem/removeItem resolve directly to the wishlist;
          // moveToCart resolves to { cart, wishlist } — pick the right shape.
          state.wishlist = action.payload.wishlist ?? action.payload;
          state.error = null;
          state.pendingProductIds = [];
        }
      )
      .addMatcher(
        (action) => action.type.startsWith("wishlist/") && action.type.endsWith("/rejected"),
        (state, action) => {
          state.status = "failed";
          state.error = action.payload;
          state.pendingProductIds = [];
        }
      );
  },
});

export const { clearWishlistError, resetWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;