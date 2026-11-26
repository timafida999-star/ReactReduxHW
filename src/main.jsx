import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App';
import { store } from './store';
import { startAutoRefresh } from './store/autoRefresh';
import { AuthProvider } from './context/AuthContext';
import { registerServiceWorker } from './pwa/serviceWorker';
import { startNetworkWatcher } from './pwa/network';
import { listenForInstallPrompt } from './pwa/install';
import '@fontsource/press-start-2p';
import '@fontsource/rubik/400.css';
import '@fontsource/rubik/500.css';
import '@fontsource/rubik/700.css';
import './styles/index.css';

listenForInstallPrompt();
startNetworkWatcher();
startAutoRefresh(store);
registerServiceWorker();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Provider>
  </StrictMode>,
);
  