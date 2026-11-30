import { configureStore } from '@reduxjs/toolkit';
import { workshopApi } from './workshopApi';
import { favoritesReducer } from './favoritesSlice';

export const store = configureStore({
  reducer: {
    [workshopApi.reducerPath]: workshopApi.reducer,
    favorites: favoritesReducer,
  },
  middleware: (getDefault) => getDefault().concat(workshopApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
