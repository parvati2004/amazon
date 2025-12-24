import { createSlice } from "@reduxjs/toolkit";

const initialState = (() => {
  try {
    const raw = localStorage.getItem("auth");
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { user: null, token: null };
})();

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      try {
        localStorage.setItem("auth", JSON.stringify({ user, token }));
      } catch (e) {}
    },
    clearCredentials: (state) => {
      state.user = null;
      state.token = null;
      try {
        localStorage.removeItem("auth");
      } catch (e) {}
    }
  }
});

export const { setCredentials, clearCredentials } = authSlice.actions;
export default authSlice.reducer;
