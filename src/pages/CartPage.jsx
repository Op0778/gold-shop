import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingBag, FiTrash2 } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { formatInrPrice, getProductImages } from '../data/categories';
import Breadcrumb from '../components/Breadcrumb';
import QuantitySelector from '../components/QuantitySelector';
import '../styles/collection.css';

function CartItemRow({ item, onUpdateQuantity, onRemove }) {
  const { product, productId, quantity } = item;
  const candidateImages = useMemo(() => getProductImages(product), [product]);
  const [imgIndex, setImgIndex] = useState(0);

  const imageSrc = imgIndex < candidateImages.length ? candidateImages[imgIndex] : null;
  const unitPrice =
    typeof product.price === 'number' && Number.isFinite(product.price)
      ? product.price
      : null;
  const lineSubtotal = unitPrice !== null ? unitPrice * quantity : null;

  return (
    <article className="cart-row">
      <Link to={`/product/${productId}`} className="cart-row__media">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={product.name}
            className="cart-row__img"
            onError={() => setImgIndex((prev) => prev + 1)}
          />
        ) : (
          <div className="plp-card__fallback" role="img" aria-label="Image unavailable">
            <span className="plp-card__fallback-mark" aria-hidden="true" />
          </div>
        )}
      </Link>

      <div className="cart-row__info">
        <Link to={`/product/${productId}`} className="cart-row__name">
          {product.name}
        </Link>
        {product.sku && <p className="cart-row__sku">SKU · {product.sku}</p>}
        {unitPrice !== null && (
          <p className="cart-row__unit-price">{formatInrPrice(unitPrice)}</p>
        )}
      </div>

      <div className="cart-row__qty">
        <QuantitySelector
          quantity={quantity}
          onChange={(nextQty) => onUpdateQuantity(productId, nextQty)}
          label={`Quantity for ${product.name}`}
          compact
        />
      </div>

      <div className="cart-row__subtotal">
        {lineSubtotal !== null ? (
          <span>{formatInrPrice(lineSubtotal)}</span>
        ) : (
          <span className="cart-row__na">—</span>
        )}
      </div>

      <button
        type="button"
        className="cart-row__remove"
        onClick={() => onRemove(productId)}
        aria-label={`Remove ${product.name} from cart`}
        title="Remove item"
      >
        <FiTrash2 aria-hidden="true" />
      </button>
    </article>
  );
}

export default function CartPage() {
  const { items, cartCount, subtotal, hasValidPrices, updateQuantity, removeFromCart } =
    useCart();

  const countLabel = cartCount === 1 ? '1 Item' : `${cartCount} Items`;
  const breadcrumbItems = [
    { label: 'Home', to: '/' },
    { label: 'Cart' },
  ];

  return (
    <main className="plp-page">
      <div className="plp-container">
        <header className="plp-header">
          <Breadcrumb items={breadcrumbItems} />

          <div className="plp-heading-row">
            <h1 className="plp-title">Shopping Cart</h1>
            <span className="plp-count">{countLabel}</span>
          </div>
        </header>

        {items.length > 0 ? (
          <section className="cart-layout" aria-label="Cart items">
            <div className="cart-list">
              {items.map((item) => (
                <CartItemRow
                  key={item.productId}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                />
              ))}
            </div>

            <aside className="cart-summary" aria-label="Cart summary">
              <h2 className="cart-summary__title">Summary</h2>
              <div className="cart-summary__row">
                <span>Items</span>
                <span>{cartCount}</span>
              </div>
              {hasValidPrices && (
                <div className="cart-summary__row cart-summary__row--total">
                  <span>Subtotal</span>
                  <span>{formatInrPrice(subtotal)}</span>
                </div>
              )}
              <p className="cart-summary__note">
                Subtotal reflects listed product prices only. Final order confirmation is
                completed directly with the showroom.
              </p>
              <Link to="/collection/all" className="pdp-btn pdp-btn--secondary cart-summary__btn">
                Continue Browsing
              </Link>
            </aside>
          </section>
        ) : (
          <div className="plp-empty" role="status">
            <FiShoppingBag className="plp-empty__icon" aria-hidden="true" />
            <p className="plp-empty__text">Your cart is currently empty.</p>
            <Link to="/collection/all" className="pdp-btn pdp-btn--primary">
              Explore Products
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
