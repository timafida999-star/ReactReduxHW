import { createAsyncThunk } from '@reduxjs/toolkit';
import { fetchGameDetails as requestGameDetails } from '../../services/gamesService';
import { isFresh, toRequestError, withRetry } from '../../store/requestUtils';
import { selectDetailsEntry } from './gameDetailsSelectors';

export const fetchGameDetails = createAsyncThunk(
  'gameDetails/fetch',
  async ({ id }, { signal, rejectWithValue }) => {
    try {
      const details = await withRetry(() => requestGameDetails(id, signal));
      return { ...details, fetchedAt: Date.now() };
    } catch (error) {
      return rejectWithValue(toRequestError(error));
    }
  },
  {
    condition: ({ id, force }, { getState }) => {
      if (force) return true;
      const entry = selectDetailsEntry(getState(), id);
      return entry?.status !== 'loading' && !isFresh(entry);
    },
  },
);
