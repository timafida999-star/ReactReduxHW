import { Link } from 'react-router';
import { useWishlistGames } from '../hooks/useGames';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../data/options';
import GameCard from '../components/GameCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import CachedBadge from '../components/CachedBadge';

export default function Wishlist() {
  const { user, loading: authLoading } = useAuth();
  const { loading, error, retry, games, total } = useWishlistGames();
  const ready = !loading && !error;

  return (
    <div>
      <div className="page-head">
        <h1>Wishlist</h1>
        {ready && games.length > 0 && (
          <span className="tag tag--big">Total: {formatPrice(total)}</span>
        )}
      </div>
      {!authLoading && !user && (
        <p className="note">
          You are a guest, so this list lives only until you reload or close the page.{' '}
          <Link to="/login">Log in</Link> to keep your own wishlist.
        </p>
      )}
      {ready && games.length > 0 && <CachedBadge />}

      {loading && <Loading />}
      {error && <ErrorMessage error={error} onRetry={retry} />}
      {ready && games.length === 0 && (
        <div className="message">
          <h3>Your wishlist is empty</h3>
          <p>Press ♡ on any game to save it here.</p>
          <Link to="/games" className="btn">
            Browse games
          </Link>
        </div>
      )}
      {ready && games.length > 0 && (
        <div className="grid">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}
