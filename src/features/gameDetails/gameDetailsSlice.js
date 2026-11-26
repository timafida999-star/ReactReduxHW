import { createSlice } from '@reduxjs/toolkit';
import { fetchGameDetails } from './gameDetailsThunks';
import { createGame } from '../games/gamesThunks';
import { dataInvalidated, staleDataInvalidated } from '../../store/actions';
import { isFresh, toRequestError } from '../../store/requestUtils';

const EMPTY_ENTRY = { status: 'idle', error: null, similarIds: [], fetchedAt: 0, requestId: null };

function invalidateAll(state) {
  Object.values(state.byId).forEach((entry) => {
    if (entry.status !== 'loading') entry.status = 'idle';
  });
}

function currentEntry(state, action) {
  const entry = state.byId[action.meta.arg.id];
  return entry?.requestId === action.meta.requestId ? entry : null;
}

const gameDetailsSlice = createSlice({
  name: 'gameDetails',
  initialState: { byId: {} },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGameDetails.pending, (state, action) => {
        const { id } = action.meta.arg;
        state.byId[id] = {
          ...EMPTY_ENTRY,
          ...state.byId[id],
          status: 'loading',
          error: null,
          requestId: action.meta.requestId,
        };
      })
      .addCase(fetchGameDetails.fulfilled, (state, action) => {
        const entry = currentEntry(state, action);
        if (!entry) return;
        entry.status = 'succeeded';
        entry.similarIds = action.payload.similar.map((game) => game.id);
        entry.fetchedAt = action.payload.fetchedAt;
        entry.requestId = null;
      })
      .addCase(fetchGameDetails.rejected, (state, action) => {
        const entry = currentEntry(state, action);
        if (!entry) return;
        entry.status = 'failed';
        entry.error = action.payload ?? toRequestError(action.error);
        entry.requestId = null;
      })
      .addCase(createGame.fulfilled, invalidateAll)
      .addCase(dataInvalidated, invalidateAll)
      .addCase(staleDataInvalidated, (state, action) => {
        Object.values(state.byId).forEach((entry) => {
          if (entry.status === 'succeeded' && !isFresh(entry, action.payload)) entry.status = 'idle';
        });
      });
  },
});

export default gameDetailsSlice.reducer;
