import { createAsyncThunk } from '@reduxjs/toolkit';
import { createGame as saveGame, fetchGames as requestGames } from '../../services/gamesService';
import { isFresh, toRequestError, withRetry } from '../../store/requestUtils';

export const fetchGames = createAsyncThunk(
  'games/fetchList',
  async (_arg, { signal, rejectWithValue }) => {
    try {
      const games = await withRetry(() => requestGames(signal));
      return { games, fetchedAt: Date.now() };
    } catch (error) {
      return rejectWithValue(toRequestError(error));
    }
  },
  {
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { games } = getState();
      return games.status !== 'loading' && !isFresh(games);
    },
  },
);

export const createGame = createAsyncThunk(
  'games/create',
  async (values, { rejectWithValue }) => {
    try {
      return await saveGame(values);
    } catch (error) {
      return rejectWithValue(toRequestError(error));
    }
  },
  {
    condition: (_values, { getState }) => getState().games.create.status !== 'loading',
  },
);
