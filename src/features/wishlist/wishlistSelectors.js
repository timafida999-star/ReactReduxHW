import { createSelector } from '@reduxjs/toolkit';
import { selectGameEntities } from '../games/gamesSelectors';

export const selectWishlistIds = (state) => state.wishlist.ids;
export const selectWishlistCount = (state) => state.wishlist.ids.length;
export const selectIsInWishlist = (state, id) => state.wishlist.ids.includes(id);

export const selectWishlistGames = createSelector(
  [selectWishlistIds, selectGameEntities],
  (ids, entities) => ids.map((id) => entities[id]).filter(Boolean),
);

export const selectWishlistTotal = createSelector([selectWishlistGames], (games) =>
  games.reduce((sum, game) => sum + game.price, 0),
);
