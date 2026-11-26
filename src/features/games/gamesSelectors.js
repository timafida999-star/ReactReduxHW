import { createSelector } from '@reduxjs/toolkit';
import { gamesAdapter } from './gamesAdapter';
import { GENRES, MODES, PAGE_SIZE } from '../../data/options';

const TOP_COUNT = 5;

export const { selectAll: selectAllGames, selectEntities: selectGameEntities } =
  gamesAdapter.getSelectors((state) => state.games);

export const selectGamesStatus = (state) => state.games.status;
export const selectGamesError = (state) => state.games.error;
export const selectGamesLoaded = (state) => state.games.fetchedAt > 0;
export const selectCreateState = (state) => state.games.create;

export const selectGameById = (state, id) =>
  Object.hasOwn(state.games.entities, id) ? state.games.entities[id] : undefined;

const sorters = {
  'rating-desc': (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
  'year-desc': (a, b) => b.releaseYear - a.releaseYear,
  'year-asc': (a, b) => a.releaseYear - b.releaseYear,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  'title-asc': (a, b) => a.title.localeCompare(b.title),
};

function matches(game, { search, genre, platform, mode, price }) {
  if (search && !`${game.title} ${game.developer}`.toLowerCase().includes(search)) return false;
  if (genre && game.genre !== genre) return false;
  if (platform && !game.platforms.includes(platform)) return false;
  if (mode && game.mode !== mode) return false;
  if (price === 'free' && game.price > 0) return false;
  if (price === 'paid' && game.price === 0) return false;
  return true;
}

export const selectFilteredGames = createSelector(
  [
    selectAllGames,
    (_state, filters) => filters.q,
    (_state, filters) => filters.genre,
    (_state, filters) => filters.platform,
    (_state, filters) => filters.mode,
    (_state, filters) => filters.price,
    (_state, filters) => filters.sort,
  ],
  (games, q, genre, platform, mode, price, sort) => {
    const search = q.trim().toLowerCase();
    const result = games.filter((game) => matches(game, { search, genre, platform, mode, price }));
    return sorters[sort] ? [...result].sort(sorters[sort]) : result;
  },
);

export const selectCatalogPage = createSelector(
  [selectFilteredGames, (_state, filters) => filters.page],
  (games, page) => {
    const pages = Math.max(1, Math.ceil(games.length / PAGE_SIZE));
    const current = Math.min(Math.max(1, Number(page) || 1), pages);
    return {
      items: games.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
      total: games.length,
      page: current,
      pages,
    };
  },
);

export const selectDashboardStats = createSelector(
  [selectAllGames, (_state, platform) => platform],
  (all, platform) => {
    const games = platform ? all.filter((game) => game.platforms.includes(platform)) : all;
    const rated = games.filter((game) => game.rating);

    return {
      total: games.length,
      avgRating: rated.length
        ? Math.round(rated.reduce((sum, game) => sum + game.rating, 0) / rated.length)
        : 0,
      freeGames: games.filter((game) => game.price === 0).length,
      multiplayer: games.filter((game) => game.mode !== 'Single player').length,
      byGenre: GENRES.map((genre) => ({
        label: genre,
        count: games.filter((game) => game.genre === genre).length,
      })).sort((a, b) => b.count - a.count),
      byMode: MODES.map((mode) => ({
        label: mode,
        count: games.filter((game) => game.mode === mode).length,
      })),
      top: [...rated].sort((a, b) => b.rating - a.rating).slice(0, TOP_COUNT),
    };
  },
);
