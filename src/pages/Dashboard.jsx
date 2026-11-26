import { useState } from 'react';
import { Link } from 'react-router';
import { useDashboard } from '../hooks/useGames';
import { useWishlistCount } from '../hooks/useWishlist';
import { useAuth } from '../context/AuthContext';
import { PLATFORMS } from '../data/options';
import BarList from '../components/BarList';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import CachedBadge from '../components/CachedBadge';

export default function Dashboard() {
  const { nickname } = useAuth();
  const wishlistCount = useWishlistCount();
  const [platform, setPlatform] = useState('');
  const { loading, error, retry, stats } = useDashboard(platform);

  if (loading) return <Loading text="Counting games..." />;
  if (error) return <ErrorMessage error={error} onRetry={retry} />;

  const platformQuery = platform ? `&platform=${platform}` : '';
  const byGenre = stats.byGenre.map((row) => ({
    ...row,
    to: `/games?genre=${row.label}${platformQuery}`,
  }));
  const byMode = stats.byMode.map((row) => ({
    ...row,
    to: `/games?mode=${row.label}${platformQuery}`,
  }));

  return (
    <div>
      <div className="page-head">
        <h1>Dashboard</h1>
        <div className="switch">
          <button className={platform === '' ? 'active' : ''} onClick={() => setPlatform('')}>
            All
          </button>
          {PLATFORMS.map((p) => (
            <button
              key={p}
              className={platform === p ? 'active' : ''}
              onClick={() => setPlatform(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
      <p className="muted">Player: {nickname}</p>
      <CachedBadge />

      <div className="stats">
        <div className="stat stat--pink">
          <strong>{stats.total}</strong>
          <span>games</span>
        </div>
        <div className="stat stat--yellow">
          <strong>{stats.avgRating}</strong>
          <span>average Metascore</span>
        </div>
        <div className="stat stat--cyan">
          <strong>{stats.freeGames}</strong>
          <span>free to play</span>
        </div>
        <div className="stat stat--green">
          <strong>{stats.multiplayer}</strong>
          <span>co-op or online</span>
        </div>
        <Link to="/wishlist" className="stat stat--purple">
          <strong>{wishlistCount}</strong>
          <span>in your wishlist →</span>
        </Link>
      </div>

      <div className="dash-grid">
        <BarList title="By genre" rows={byGenre} />
        <div>
          <BarList title="By mode" rows={byMode} />
          <section className="panel">
            <h2>Top 5</h2>
            <ol className="top">
              {stats.top.map((game) => (
                <li key={game.id}>
                  <Link to={`/games/${game.id}`}>{game.title}</Link>
                  <span className="tag">★ {game.rating}</span>
                </li>
              ))}
            </ol>
            <Link to={`/games?sort=rating-desc${platformQuery}`}>See full ranking →</Link>
          </section>
        </div>
      </div>
    </div>
  );
}
