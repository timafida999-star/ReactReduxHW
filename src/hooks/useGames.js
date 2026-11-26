import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createGame, fetchGames } from '../features/games/gamesThunks';
import { createReset } from '../features/games/gamesSlice';
import { fetchGameDetails } from '../features/gameDetails/gameDetailsThunks';
import {
  selectCatalogPage,
  selectCreateState,
  selectDashboardStats,
  selectGameById,
  selectGamesError,
  selectGamesLoaded,
  selectGamesStatus,
} from '../features/games/gamesSelectors';
import {
  selectDetailsEntry,
  selectSimilarGames,
} from '../features/gameDetails/gameDetailsSelectors';
import {
  selectWishlistGames,
  selectWishlistIds,
  selectWishlistTotal,
} from '../features/wishlist/wishlistSelectors';

const VALID_ID = /^\d+$/;
const NOT_FOUND = { message: 'Game not found', notFound: true, offline: false };

export function useGamesData(enabled = true) {
  const dispatch = useDispatch();
  const status = useSelector(selectGamesStatus);
  const error = useSelector(selectGamesError);
  const loaded = useSelector(selectGamesLoaded);
  const idle = status === 'idle';

  useEffect(() => {
    if (enabled) dispatch(fetchGames());
  }, [dispatch, enabled, idle]);

  const retry = useCallback(() => dispatch(fetchGames({ force: true })), [dispatch]);

  return {
    loading: enabled && !loaded && status !== 'failed',
    error: enabled && !loaded && status === 'failed' ? error : null,
    retry,
  };
}

export function useCatalog(filters) {
  const query = useGamesData();
  const result = useSelector((state) => selectCatalogPage(state, filters));
  return { ...query, result };
}

export function useDashboard(platform) {
  const query = useGamesData();
  const stats = useSelector((state) => selectDashboardStats(state, platform));
  return { ...query, stats };
}

export function useWishlistGames() {
  const ids = useSelector(selectWishlistIds);
  const query = useGamesData(ids.length > 0);
  const games = useSelector(selectWishlistGames);
  const total = useSelector(selectWishlistTotal);
  return { ...query, games, total };
}

export function useGameDetails(id) {
  const dispatch = useDispatch();
  const valid = VALID_ID.test(id);
  const game = useSelector((state) => (valid ? selectGameById(state, id) : undefined));
  const entry = useSelector((state) => (valid ? selectDetailsEntry(state, id) : undefined));
  const similar = useSelector((state) => selectSimilarGames(state, id));
  const status = entry?.status ?? 'idle';
  const idle = status === 'idle';

  useEffect(() => {
    if (valid) dispatch(fetchGameDetails({ id }));
  }, [dispatch, id, valid, idle]);

  const retry = useCallback(() => dispatch(fetchGameDetails({ id, force: true })), [dispatch, id]);

  let error = null;
  if (!valid) error = NOT_FOUND;
  else if (!game && status === 'failed') error = entry.error;

  return { game, similar, loading: !game && !error, error, retry };
}

export function useCreateGame() {
  const dispatch = useDispatch();
  const { status, error } = useSelector(selectCreateState);

  useEffect(() => {
    return () => {
      dispatch(createReset());
    };
  }, [dispatch]);

  const create = useCallback((values) => dispatch(createGame(values)).unwrap(), [dispatch]);

  return { create, saving: status === 'loading', error };
}
