import { createAction } from '@reduxjs/toolkit';

export const dataInvalidated = createAction('data/invalidated');

export const staleDataInvalidated = createAction('data/staleInvalidated', () => ({
  payload: Date.now(),
}));
