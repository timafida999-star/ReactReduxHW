import { dataInvalidated, staleDataInvalidated } from './actions';
import { isOnline, subscribeOnline } from '../pwa/network';

export function startAutoRefresh(store) {
  let online = isOnline();

  subscribeOnline(() => {
    const next = isOnline();
    if (next && !online) store.dispatch(dataInvalidated());
    online = next;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isOnline()) {
      store.dispatch(staleDataInvalidated());
    }
  });
}
