import { configureStore } from '@reduxjs/toolkit';
import gamesReducer from '../features/games/gamesSlice';
import gameDetailsReducer from '../features/gameDetails/gameDetailsSlice';
import wishlistReducer from '../features/wishlist/wishlistSlice';
import { listenerMiddleware } from './listeners';

export const store = configureStore({
  reducer: {
    games: gamesReducer,
    gameDetails: gameDetailsReducer,
    wishlist: wishlistReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(listenerMiddleware.middleware),
});
