import { createListenerMiddleware } from '@reduxjs/toolkit';
import { wishlistToggled } from '../features/wishlist/wishlistSlice';
import { createGame, fetchGames } from '../features/games/gamesThunks';
import { saveWishlist } from '../services/storage';

export const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
  actionCreator: wishlistToggled,
  effect: (_action, api) => {
    const { owner, ids } = api.getState().wishlist;
    if (owner) saveWishlist(owner, ids);
  },
});

listenerMiddleware.startListening({
  actionCreator: createGame.fulfilled,
  effect: (_action, api) => {
    api.dispatch(fetchGames({ force: true }));
  },
});
