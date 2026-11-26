# Save Point

A library of famous indie games, built with React and React Router. This version moves the global state and all server data of Save Point to Redux Toolkit. Everything from the previous homeworks is kept: routing, Firebase Authentication, search, filters, pagination, adding games, the installable PWA and offline mode.

Live: https://timafida999-star.github.io/ReactReduxHW/

## Pages

| Route         | Page                                           |
| ------------- | ---------------------------------------------- |
| `/`           | Home                                           |
| `/about`      | About the project                              |
| `/games`      | All games: search, filters, sorting, pages     |
| `/games/:id`  | Game page                                      |
| `/games/new`  | Add a game (logged in players only)            |
| `/wishlist`   | Wishlist                                       |
| `/dashboard`  | Statistics (logged in players only)            |
| `/login`      | Email/password and Google login                |
| `/signup`     | Registration with validation                   |
| `/profile`    | Email, UID, age group and logout (protected)   |
| `/offline`    | Offline page with a Retry Connection button    |
| `*`           | 404                                            |

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with the config of your Firebase web app:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

`.env.local` is ignored by git. In Firebase Console enable Email/Password and Google in Authentication, and add the deployment domain to Authorized domains.

Open http://localhost:5173/ReactReduxHW/

The Service Worker is registered only in the production build. To try the PWA locally:

```bash
npm run build
npm run preview
```

Open http://localhost:4173/ReactReduxHW/

## PWA

### Manifest and installation

- `public/manifest.json` has `name`, `short_name`, `start_url`, `scope`, `display: "standalone"`, `theme_color`, `background_color`, 192×192 and 512×512 icons (normal and maskable) and shortcuts to Games and Wishlist.
- `index.html` links the manifest, the theme color and the Apple touch icon.
- The browser shows its own install button. When the browser fires `beforeinstallprompt`, the menu also shows an **Install app** button (`src/pwa/install.js`).

### Service Worker

The Service Worker is written by hand in `src/sw.js`. The Vite plugin `plugins/serviceWorker.js` builds it: it takes the list of built files, adds the public shell files, computes a version hash from their content and writes `dist/sw.js`.

| Event      | What happens                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------ |
| `install`  | Pre-caches the app shell into `save-point-shell-<version>`: `index.html`, all built JS and CSS, the Latin font files, icons, `manifest.json` and `offline.html`. |
| `activate` | Deletes every `save-point-*` cache that is not used by this version, then takes control of open pages (`clients.claim`). |
| `fetch`    | Picks a strategy for each request (see the table below).                                         |
| `message`  | `SKIP_WAITING` activates a waiting version, `CACHE_URLS` saves the files the first visit loaded before the worker took control. |

**Updates.** `src/pwa/serviceWorker.js` registers the worker with `updateViaCache: 'none'` and checks for a new version every 30 minutes and when the tab becomes visible. When a new version is installed and waiting, a banner says **New version available** with an **Update now** button. The button sends `SKIP_WAITING`; the new worker activates, removes the old shell cache, and the page reloads once on `controllerchange`. The user never has to clear storage. The version number is shown in the footer.

### Runtime caching

| Request                                              | Strategy                                                      | Cache                       | Limit                 |
| ---------------------------------------------------- | ------------------------------------------------------------- | --------------------------- | --------------------- |
| Page navigation                                      | App shell from the pre-cache, then network, then `offline.html` | `save-point-shell-<version>` | replaced every version |
| `api/games.json` (list), `api/games/:id.json` (details) | **Network-first** with a 4 second timeout, cache as fallback  | `save-point-api-v1`         | 60 entries, 7 days    |
| Images (Steam covers), fonts, icons                  | **Cache-first**                                               | `save-point-static-v1`      | 100 entries           |
| Firebase Auth, Google sign-in, requests with an `Authorization` header, non-GET requests | Not cached, always network | none | none |

- When the API answer comes from the cache, the worker adds the headers `x-sw-source: cache` and `x-sw-cached-at`. The pages show a **Cached** badge with the time the data was saved.
- If a request fails and nothing is cached, the worker returns a network error and the app shows the offline page instead of crashing.
- Tokens and user data are never stored in these caches. The Firebase session stays in Firebase's own storage.

### Offline mode

- The navbar shows an **Online/Offline** indicator. It does not trust `navigator.onLine` alone: it sends a real request (`HEAD manifest.json`) and checks again every 15 seconds while offline (`src/pwa/network.js`).
- A yellow bar under the navbar says when you are offline, and a green bar says when the connection is back.
- Pages and games you opened before work offline, and so do pages whose code is already pre-cached (About, Login, the 404 page).
- If a page needs data that is not cached (for example a game you never opened), the app goes to `/offline`. The page shows which address failed, the connection status and a **Retry Connection** button. When the connection returns, it goes back to that page by itself.
- `offline.html` is a separate static page in the pre-cache. The worker shows it if a navigation cannot be served at all.
- Requests always go to `fetch`, so they reach the Service Worker cache when the browser is offline. When the connection returns, the Redux data is invalidated and loaded again, and the Cached badge disappears.
- Login and signup show a message and disable their buttons offline, because Firebase needs the internet.

### Mobile

- Responsive navigation: below 1024px the links move into a burger menu with a backdrop. Escape, a tap outside or a route change closes it.
- Filters on the Games page fold into a **Filters** button on narrow screens.
- Cards, the game page, the facts table, the dashboard stats and bars, forms and the offline page all have layouts for 320–480px screens.
- Buttons and form controls are at least 44px high. Hover effects are turned off on touch screens so cards do not stay shifted after a tap.
- Checked with no horizontal scrolling at 320×568, 360×740, 375×667, 414×896, 568×320, 740×360, 844×390, 768×1024, 1024×768 and 1280×800.

### How to check it

1. Open the live site in Chrome. After a moment a message says **Ready to work offline**.
2. DevTools → Application → Manifest: no errors, the app is installable.
3. Application → Service workers: `sw.js` is activated. Cache storage shows the shell, api and static caches.
4. Open some games, then turn on **Offline** in the Network tab. Reload: the app, the opened games and the list still work, with the Cached badge.
5. Open a game you did not visit: the app goes to `/offline`. Turn the network back on and the game opens.
6. To test an update, change something, push, and reload the open tab. The **New version available** banner appears.

## Games API

`public/api/games.json` is the list endpoint. The Vite plugin `plugins/gamesApi.js` creates one details endpoint per game, `api/games/<id>.json`, with the game and similar games. In development the same endpoints are served by a dev server middleware.

## Authentication

- `src/firebase.js` initializes Firebase from the `VITE_` variables.
- `src/services/authService.js` wraps the Firebase calls and translates error codes.
- `AuthContext` exposes `user`, `loading`, `error`, `signup`, `login`, `loginWithGoogle` and `logout`, and follows the session with `onAuthStateChanged`.
- The session is stored with `browserLocalPersistence`, so it survives a refresh and works offline.
- `ProtectedRoute` waits for the loading state, then redirects guests to `/login`. Protected pages: `/games/new`, `/dashboard`, `/profile`.
- The NavBar shows Login and Signup for guests, Profile and Logout for logged in players.
- The age group that unlocks PEGI ratings is chosen on the profile page and stored per user id.

## State management (Redux Toolkit)

### Structure

```
src/
  store/
    index.js          configureStore with the three slices and the listener middleware
    actions.js        shared actions: dataInvalidated, staleDataInvalidated
    listeners.js      side effects: save the wishlist, refresh data after a mutation
    autoRefresh.js    refresh on reconnect and when the tab becomes visible
    requestUtils.js   staleTime, retry and error serialization
  features/
    games/            gamesSlice, gamesThunks, gamesSelectors, gamesAdapter
    gameDetails/      gameDetailsSlice, gameDetailsThunks, gameDetailsSelectors
    wishlist/         wishlistSlice, wishlistSelectors
  services/
    gamesService.js   API requests (list, details, create)
    authService.js    Firebase Authentication calls
    storage.js        localStorage
  hooks/
    useGames.js       useCatalog, useDashboard, useWishlistGames, useGameDetails, useCreateGame
    useWishlist.js    useWishlistSync, useWishlistItem, useWishlistCount
```

`main.jsx` wraps the app in `<Provider store={store}>`. Components never import slices, thunks or services. They use the custom hooks, and the hooks use `useSelector` and `useDispatch`.

### What stays outside Redux

| State | Where | Why |
| ----- | ----- | --- |
| Firebase user, auth loading and errors, age group | `AuthContext` | Firebase keeps the session itself and calls `onAuthStateChanged`. The context only follows it. |
| Search, filters, sorting, page | URL search parameters | The URL is the single source of truth. Copying it to Redux would duplicate state. |
| Search input before debounce, open menu, open filters, form values and validation, dashboard platform switch | `useState` in the component | Temporary UI state that no other page needs. |
| Online status, Service Worker update, install prompt | `src/pwa/*` | Browser events and the non-serializable `beforeinstallprompt` event. |

### Slices

| Slice | State | Handles |
| ----- | ----- | ------- |
| `games` | All games normalized with `createEntityAdapter` (`ids`, `entities`), `status`, `error`, `fetchedAt`, `requestId`, and `create: { status, error }` | `fetchGames`, `createGame`, `fetchGameDetails.fulfilled` (upserts the game and its similar games), invalidation actions |
| `gameDetails` | `byId[id]: { status, error, similarIds, fetchedAt, requestId }` | `fetchGameDetails`, `createGame.fulfilled`, invalidation actions |
| `wishlist` | `owner` (Firebase uid, `null` for a guest), `ids` | `wishlistLoaded`, `wishlistToggled` |

Every game is stored once, in `games.entities`. The details slice stores only the ids of similar games, and the wishlist stores only game ids. Lists, pages, statistics and the wishlist are computed by selectors, so the same game is never kept in two places.

### Async thunks

| Thunk | Type | What it does |
| ----- | ---- | ------------ |
| `fetchGames` | list | Loads all games from `api/games.json` plus the games added on this device |
| `fetchGameDetails({ id })` | details | Loads `api/games/<id>.json`: the game and similar games |
| `createGame(values)` | mutation | Checks that the title is unique, saves the game, returns it |

All three handle `pending`, `fulfilled` and `rejected` in `extraReducers`.

- **Loading.** `pending` sets `status: 'loading'`. Pages show a loading message only while there is no data yet. Data already loaded stays on screen during a background refresh.
- **Errors.** Errors are stored as plain objects `{ message, offline, notFound }` with `rejectWithValue`. An offline error opens `/offline`, a missing game shows "Game not found", any other error shows a **Continue?** button that retries with `force: true`.
- **Retries.** A failed request is retried once automatically (`withRetry`), except offline and "not found" errors.
- **Empty results.** The Games page shows "No games found" with a Clear filters button, the Wishlist page shows "Your wishlist is empty".
- **Stale requests.** `pending` saves `action.meta.requestId`. `fulfilled` and `rejected` are ignored if a newer request for the same data has started since, so an old answer can never overwrite a newer one. Details are stored per id, so a slow answer for another game never appears on the current page.
- **No unnecessary requests.** The `condition` option skips a thunk when the same request is already running or the data is younger than 1 minute (`STALE_TIME`). Changing filters, sorting, pages or search sends no request at all, because they are applied by selectors. The Wishlist page does not load games when the wishlist is empty. An id that is not a number is "not found" without a request. `createGame` cannot run twice at the same time.
- **Refresh after a mutation.** When `createGame` is fulfilled, the new game is added to `games.entities` at once, a listener dispatches `fetchGames({ force: true })`, and all game details are marked for refresh because their similar games can change.
- **Other refreshes.** When the connection comes back, `dataInvalidated` marks loaded data for refresh. When the tab becomes visible, `staleDataInvalidated` marks data older than 1 minute. The pages that are open load it again.

### Selectors

| Selector | Memoized | Used by |
| -------- | -------- | ------- |
| `selectFilteredGames(state, filters)` | `createSelector` | Search, genre, platform, mode, price and sorting |
| `selectCatalogPage(state, filters)` | `createSelector` | One page of the filtered list with `total`, `page`, `pages` |
| `selectDashboardStats(state, platform)` | `createSelector` | Counts, average Metascore, bars and the top 5 on the dashboard |
| `selectWishlistGames`, `selectWishlistTotal` | `createSelector` | Wishlist cards and the total price |
| `selectSimilarGames(state, id)` | `createSelector` | Similar games on the game page |
| `selectAllGames`, `selectGameEntities` | entity adapter | Base selectors for the ones above |
| `selectGameById`, `selectDetailsEntry` | no | Game page |
| `selectIsInWishlist`, `selectWishlistCount` | no | Heart buttons and the navbar counter |
| `selectGamesStatus`, `selectGamesError`, `selectGamesLoaded`, `selectCreateState` | no | Loading, error and saving states |

The filter selectors take each filter as a separate input, so they return the same result while the filters and the games are the same, even though the page passes a new object on every render.

### Wishlist

`useWishlistSync` follows the user from `AuthContext` and dispatches `wishlistLoaded` with that player's saved list. A listener saves the list to `localStorage` under the user id after every `wishlistToggled`. A guest list lives in the store until the page is reloaded.

## Extra features

- PEGI age ratings: guests see games up to 12, older ones are locked until login.
- Dashboard bars and the top 5 are links to filtered lists and game pages.
- Similar games of the same genre on the game page.
- Wishlist with total price. Every player has their own wishlist, saved on the device under their user id. Logging out empties it, logging in shows that player's list. A guest list lives only until the page is reloaded.

## Images

Covers are loaded from the Steam store (`header.jpg` of each game) and cached by the Service Worker. If an image does not load, the card shows a pixel icon of the genre instead.
