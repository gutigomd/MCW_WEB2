import { createSelector, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from './store';

interface FavoritesState {
  selectedIds: string[];
}

const initialState: FavoritesState = {
  selectedIds: [],
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    toggleFavoriteId(state, action: PayloadAction<string>) {
      const idx = state.selectedIds.indexOf(action.payload);
      if (idx >= 0) {
        state.selectedIds.splice(idx, 1);
      } else {
        state.selectedIds.push(action.payload);
      }
    },
    clearFavorites(state) {
      state.selectedIds = [];
    },
  },
});

export const { toggleFavoriteId, clearFavorites } = favoritesSlice.actions;
export const favoritesReducer = favoritesSlice.reducer;

export const selectFavoriteIds = (state: RootState) => state.favorites.selectedIds;
export const selectFavoritesCount = createSelector([selectFavoriteIds], (ids) => ids.length);
