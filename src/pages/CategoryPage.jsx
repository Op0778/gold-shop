import { Link, Navigate, useParams } from 'react-router-dom';
import {
  COLLECTION_CATEGORIES,
  getCategoryBySlug,
  getProductsByCategorySlug,
} from '../data/categories';
import Breadcrumb from '../components/Breadcrumb';
import ProductGrid from '../components/ProductGrid';
import '../styles/collection.css';

export default function CategoryPage() {
  const { category: categorySlug } = useParams();
  const category = getCategoryBySlug(categorySlug);

  if (!category) {
    return <Navigate to="/collection/all" replace />;
  }

  const products = getProductsByCategorySlug(category.slug);
  const countLabel = products.length === 1 ? '1 Product' : `${products.length} Products`;

  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Collection', to: '/', state: { scrollTo: 'collection' } },
    { label: category.name },
  ];

  return (
    <main className="plp-page">
      <div className="plp-container">
        <header className="plp-header">
          <Breadcrumb items={breadcrumbItems} />

          <div className="plp-heading-row">
            <h1 className="plp-title">{category.name}</h1>
            <span className="plp-count">{countLabel}</span>
          </div>

          <nav className="plp-catnav" aria-label="Collection categories">
            <Link to="/collection/all" className="plp-catnav__link">
              All Products
            </Link>
            {COLLECTION_CATEGORIES.map((cat) => {
              const isActive = cat.slug === category.slug;
              return (
                <Link
                  key={cat.id}
                  to={`/collection/${cat.slug}`}
                  className={`plp-catnav__link${isActive ? ' is-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {cat.name}
                </Link>
              );
            })}
          </nav>
        </header>

        <section className="plp-content" aria-label={`${category.name} products`}>
          <ProductGrid
            products={products}
            emptyMessage={`No products found in ${category.name} yet.`}
          />
        </section>

        <footer className="plp-footer">
          <Link to="/" state={{ scrollTo: 'collection' }} className="plp-back-link">
            <span aria-hidden="true">&larr;</span>
            <span>Back to Collections</span>
          </Link>
          <Link to="/collection/all" className="plp-all-link">
            View All Products
          </Link>
        </footer>
      </div>
    </main>
  );
}
