import { createSelector } from '@reduxjs/toolkit';
import { selectGameEntities } from '../games/gamesSelectors';

const NO_IDS = [];

export const selectDetailsEntry = (state, id) =>
  Object.hasOwn(state.gameDetails.byId, id) ? state.gameDetails.byId[id] : undefined;

export const selectSimilarGames = createSelector(
  [selectGameEntities, (state, id) => selectDetailsEntry(state, id)?.similarIds ?? NO_IDS],
  (entities, ids) => ids.map((id) => entities[id]).filter(Boolean),
);
