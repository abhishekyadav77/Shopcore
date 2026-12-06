import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { authService } from "../services/authService";
import { addressService } from "../services/addressService";

export const login = createAsyncThunk("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const res = await authService.login(credentials);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const registerUser = createAsyncThunk("auth/register", async (payload, { rejectWithValue }) => {
  try {
    const res = await authService.register(payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

// Called once when the app loads to check whether the httpOnly cookie
// still represents a valid session — the frontend has no other way to know.
export const fetchMe = createAsyncThunk("auth/fetchMe", async (_, { rejectWithValue }) => {
  try {
    const res = await authService.getMe();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const logout = createAsyncThunk("auth/logout", async () => {
  await authService.logout();
});


// Each of these resolves to the FULL, freshly server-computed addresses
// array (see user.service.js) — so state.user.addresses is simply replaced
// with it, never patched locally. No client-side default-juggling logic to
// keep in sync with the backend's.
export const addAddress = createAsyncThunk("auth/addAddress", async (data, { rejectWithValue }) => {
  try {
    const res = await addressService.add(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const updateAddress = createAsyncThunk("auth/updateAddress", async ({ addressId, data }, { rejectWithValue }) => {
  try {
    const res = await addressService.update(addressId, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const deleteAddress = createAsyncThunk("auth/deleteAddress", async (addressId, { rejectWithValue }) => {
  try {
    const res = await addressService.remove(addressId);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const setDefaultAddress = createAsyncThunk("auth/setDefaultAddress", async (addressId, { rejectWithValue }) => {
  try {
    const res = await addressService.setDefault(addressId);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const authSlice = createSlice({
  name: "auth",
    initialState: {
    user: null,
    status: "idle", // idle | loading | succeeded | failed
    error: null,
    checkedSession: false, // true once fetchMe has resolved/rejected at least once
    // Separate from `status`/`error` above so an address save failing doesn't
    // get confused with (or overwrite) a login/register failure, or vice versa.
    addressStatus: "idle",
    addressError: null,
    pendingAddressIds: [], // per-address in-flight tracking, same pattern as cart/wishlist
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    clearAddressError: (state) => {
      state.addressError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(login.fulfilled, (state, action) => { state.status = "succeeded"; state.user = action.payload; })
      .addCase(login.rejected, (state, action) => { state.status = "failed"; state.error = action.payload; })
      .addCase(registerUser.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(registerUser.fulfilled, (state) => { state.status = "succeeded"; })
      .addCase(registerUser.rejected, (state, action) => { state.status = "failed"; state.error = action.payload; })
      .addCase(fetchMe.fulfilled, (state, action) => { state.user = action.payload; state.checkedSession = true; })
      .addCase(fetchMe.rejected, (state) => { state.user = null; state.checkedSession = true; })
            .addCase(logout.fulfilled, (state) => { state.user = null; });

    // --- Address management ---
    builder
      .addCase(addAddress.pending, (state) => { state.addressStatus = "loading"; state.addressError = null; state.pendingAddressIds.push("new"); })
      .addCase(updateAddress.pending, (state, action) => { state.pendingAddressIds.push(action.meta.arg.addressId); state.addressError = null; })
      .addCase(deleteAddress.pending, (state, action) => { state.pendingAddressIds.push(action.meta.arg); })
      .addCase(setDefaultAddress.pending, (state, action) => { state.pendingAddressIds.push(action.meta.arg); })
      .addMatcher(
        (action) => /^auth\/(add|update|delete|setDefault)Address\/fulfilled$/.test(action.type),
        (state, action) => {
          state.addressStatus = "succeeded";
          if (state.user) state.user.addresses = action.payload;
          state.addressError = null;
          state.pendingAddressIds = [];
        }
      )
      .addMatcher(
        (action) => /^auth\/(add|update|delete|setDefault)Address\/rejected$/.test(action.type),
        (state, action) => {
          state.addressStatus = "failed";
          state.addressError = action.payload;
          state.pendingAddressIds = [];
        }
      );
  },
});

export const { clearAuthError, clearAddressError } = authSlice.actions;
export default authSlice.reducer;