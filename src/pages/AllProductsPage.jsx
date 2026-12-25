import { Link } from 'react-router-dom';
import { COLLECTION_CATEGORIES, getAllProducts } from '../data/categories';
import Breadcrumb from '../components/Breadcrumb';
import ProductGrid from '../components/ProductGrid';
import '../styles/collection.css';

export default function AllProductsPage() {
  const products = getAllProducts();
  const countLabel = products.length === 1 ? '1 Product' : `${products.length} Products`;

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Collection', to: '/', state: { scrollTo: 'collection' } },
    { label: 'All Products' },
  ];

  return (
    <main className="plp-page">
      <div className="plp-container">
        <header className="plp-header">
          <Breadcrumb items={breadcrumbItems} />

          <div className="plp-heading-row">
            <h1 className="plp-title">All Products</h1>
            <span className="plp-count">{countLabel}</span>
          </div>

          <nav className="plp-catnav" aria-label="Collection categories">
            <Link
              to="/collection/all"
              className="plp-catnav__link is-active"
              aria-current="page"
            >
              All Products
            </Link>
            {COLLECTION_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/collection/${cat.slug}`}
                className="plp-catnav__link"
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </header>

        <section className="plp-content" aria-label="All products">
          <ProductGrid
            products={products}
            emptyMessage="No products are available right now."
          />
        </section>

        <footer className="plp-footer">
          <Link to="/" state={{ scrollTo: 'collection' }} className="plp-back-link">
            <span aria-hidden="true">&larr;</span>
            <span>Back to Collections</span>
          </Link>
        </footer>
      </div>
    </main>
  );
}
