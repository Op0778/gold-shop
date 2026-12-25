import { useEffect, useState } from 'react';
import { BsBookmark, BsBookmarkFill } from 'react-icons/bs';
import { useFavorites } from '../context/FavoritesContext';

/**
 * Reusable Bookmark/Tag Favorite control (never Heart or Star).
 * Synchronized globally via FavoritesContext and localStorage.
 */
export default function FavoriteButton({
  productId,
  productName = 'product',
  variant = 'icon',
  className = '',
}) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(productId);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (!pulse) return undefined;
    const timer = window.setTimeout(() => setPulse(false), 320);
    return () => window.clearTimeout(timer);
  }, [pulse]);

  const handleClick = (event) => {
    // Prevent parent product card links from triggering navigation.
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(productId);
    setPulse(true);
  };

  const Icon = favorited ? BsBookmarkFill : BsBookmark;
  const label = favorited
    ? `Remove ${productName} from favorites`
    : `Save ${productName} to favorites`;

  const classes = [
    'fav-btn',
    `fav-btn--${variant}`,
    favorited ? 'is-favorited' : '',
    pulse ? 'is-pulsing' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={handleClick}
      aria-pressed={favorited}
      aria-label={label}
      title={label}
    >
      <Icon className="fav-btn__icon" aria-hidden="true" />
      {variant === 'labeled' && (
        <span className="fav-btn__label">
          {favorited ? 'Saved to Favorites' : 'Save to Favorites'}
        </span>
      )}
    </button>
  );
}
