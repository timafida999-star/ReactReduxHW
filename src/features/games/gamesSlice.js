import { createSlice } from '@reduxjs/toolkit';
import { gamesAdapter } from './gamesAdapter';
import { createGame, fetchGames } from './gamesThunks';
import { fetchGameDetails } from '../gameDetails/gameDetailsThunks';
import { dataInvalidated, staleDataInvalidated } from '../../store/actions';
import { isFresh, toRequestError } from '../../store/requestUtils';

const initialState = gamesAdapter.getInitialState({
  status: 'idle',
  error: null,
  fetchedAt: 0,
  requestId: null,
  create: { status: 'idle', error: null },
});

const gamesSlice = createSlice({
  name: 'games',
  initialState,
  reducers: {
    createReset(state) {
      state.create = { status: 'idle', error: null };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGames.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchGames.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        gamesAdapter.setAll(state, action.payload.games);
        state.status = 'succeeded';
        state.fetchedAt = action.payload.fetchedAt;
        state.requestId = null;
      })
      .addCase(fetchGames.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = 'failed';
        state.error = action.payload ?? toRequestError(action.error);
        state.requestId = null;
      })
      .addCase(fetchGameDetails.fulfilled, (state, action) => {
        gamesAdapter.upsertMany(state, [action.payload.game, ...action.payload.similar]);
      })
      .addCase(createGame.pending, (state) => {
        state.create = { status: 'loading', error: null };
      })
      .addCase(createGame.fulfilled, (state, action) => {
        gamesAdapter.addOne(state, action.payload);
        state.create = { status: 'succeeded', error: null };
      })
      .addCase(createGame.rejected, (state, action) => {
        state.create = {
          status: 'failed',
          error: action.payload ?? toRequestError(action.error),
        };
      })
      .addCase(dataInvalidated, (state) => {
        if (state.status === 'succeeded' || state.status === 'failed') state.status = 'idle';
      })
      .addCase(staleDataInvalidated, (state, action) => {
        if (state.status === 'succeeded' && !isFresh(state, action.payload)) state.status = 'idle';
      });
  },
});

export const { createReset } = gamesSlice.actions;
export default gamesSlice.reducer;
