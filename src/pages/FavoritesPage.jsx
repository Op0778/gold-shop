import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BsBookmark } from 'react-icons/bs';
import { useFavorites } from '../context/FavoritesContext';
import { getProductById } from '../data/categories';
import Breadcrumb from '../components/Breadcrumb';
import ProductGrid from '../components/ProductGrid';
import '../styles/collection.css';

export default function FavoritesPage() {
  const { favoriteIds } = useFavorites();

  const favoriteProducts = useMemo(
    () => favoriteIds.map((id) => getProductById(id)).filter(Boolean),
    [favoriteIds]
  );

  const count = favoriteProducts.length;
  const countLabel = count === 1 ? '1 Saved Piece' : `${count} Saved Pieces`;

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Favorites' },
  ];

  return (
    <main className="plp-page">
      <div className="plp-container">
        <header className="plp-header">
          <Breadcrumb items={breadcrumbItems} />

          <div className="plp-heading-row">
            <h1 className="plp-title">Favorites</h1>
            <span className="plp-count">{countLabel}</span>
          </div>
        </header>

        <section className="plp-content" aria-label="Saved favorite jewellery">
          {count > 0 ? (
            <ProductGrid products={favoriteProducts} />
          ) : (
            <div className="plp-empty" role="status">
              <BsBookmark className="plp-empty__icon" aria-hidden="true" />
              <p className="plp-empty__text">You have no saved favorites yet.</p>
              <Link
                to="/"
                state={{ scrollTo: 'collection' }}
                className="pdp-btn pdp-btn--primary"
              >
                Return to Collections
              </Link>
            </div>
          )}
        </section>

        {count > 0 && (
          <footer className="plp-footer">
            <Link to="/" state={{ scrollTo: 'collection' }} className="plp-back-link">
              <span aria-hidden="true">&larr;</span>
              <span>Back to Collections</span>
            </Link>
            <Link to="/collection/all" className="plp-all-link">
              Browse All Products
            </Link>
          </footer>
        )}
      </div>
    </main>
  );
}
