import { createSlice } from '@reduxjs/toolkit';

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { owner: undefined, ids: [] },
  reducers: {
    wishlistLoaded(state, action) {
      state.owner = action.payload.owner;
      state.ids = action.payload.ids;
    },
    wishlistToggled(state, action) {
      const id = action.payload;
      state.ids = state.ids.includes(id)
        ? state.ids.filter((item) => item !== id)
        : [...state.ids, id];
    },
  },
});

export const { wishlistLoaded, wishlistToggled } = wishlistSlice.actions;
export default wishlistSlice.reducer;
