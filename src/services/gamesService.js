import { loadCustomGames, saveCustomGames } from './storage';
import { trackResponse } from '../pwa/dataSource';
import { reportOffline } from '../pwa/network';

const API_URL = `${import.meta.env.BASE_URL}api`;
const SIMILAR_COUNT = 4;

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

function offlineError() {
  const error = new Error('No connection, and this data is not saved on your device yet.');
  error.offline = true;
  return error;
}

function notFoundError(id) {
  const error = new Error(`Game #${id} not found`);
  error.notFound = true;
  return error;
}

async function request(path, signal) {
  let response;
  try {
    response = await fetch(`${API_URL}/${path}`, { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    reportOffline();
    throw offlineError();
  }
  trackResponse(response);
  return response;
}

function isJson(response) {
  return Boolean(response.headers.get('content-type')?.includes('json'));
}

function findSimilar(games, game) {
  return games
    .filter((item) => item.genre === game.genre && item.id !== game.id)
    .slice(0, SIMILAR_COUNT);
}

async function loadGames(signal) {
  await wait(350, signal);
  const response = await request('games.json', signal);
  if (!response.ok) throw new Error(`Server error: ${response.status}`);
  const games = await response.json();
  return [...loadCustomGames(), ...games];
}

export async function fetchGameDetails(id, signal) {
  const custom = loadCustomGames();
  const own = custom.find((item) => String(item.id) === id);
  if (own) {
    const games = await loadGames(signal);
    return { game: own, similar: findSimilar(games, own) };
  }

  await wait(350, signal);
  const response = await request(`games/${encodeURIComponent(id)}.json`, signal);
  if (response.status === 404 || (response.ok && !isJson(response))) throw notFoundError(id);
  if (!response.ok) throw new Error(`Server error: ${response.status}`);

  const { game, similar } = await response.json();
  const ownSimilar = custom.filter((item) => item.genre === game.genre);
  return { game, similar: [...ownSimilar, ...similar].slice(0, SIMILAR_COUNT) };
}

export function fetchGames(signal) {
  return loadGames(signal);
}

export async function createGame(values) {
  const games = await loadGames();
  const title = values.title.trim();
  if (games.some((game) => game.title.toLowerCase() === title.toLowerCase())) {
    throw new Error('A game with this title already exists');
  }
  const game = {
    ...values,
    id: Math.max(...games.map((item) => item.id)) + 1,
    title,
    developer: values.developer.trim(),
    description: values.description.trim(),
    releaseYear: Number(values.releaseYear),
    rating: Number(values.rating),
    price: Number(values.price),
    ageRating: Number(values.ageRating),
    playtime: Number(values.playtime),
    image: '',
  };
  saveCustomGames([game, ...loadCustomGames()]);
  return game;
}
