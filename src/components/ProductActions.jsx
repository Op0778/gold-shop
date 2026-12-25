import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { FiCamera, FiCheck, FiShoppingBag } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { formatInrPrice } from '../data/categories';
import { buildWhatsAppEnquiryUrl } from '../config/shopConfig';
import QuantitySelector from './QuantitySelector';
import FavoriteButton from './FavoriteButton';
import VirtualTryOnModal from './tryon/VirtualTryOnModal';

export default function ProductActions({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [tryOnOpen, setTryOnOpen] = useState(false);

  // Reset quantity when switching between products.
  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
    setTryOnOpen(false);
  }, [product?.id]);

  useEffect(() => {
    if (!addedFeedback) return undefined;
    const timer = window.setTimeout(() => setAddedFeedback(false), 2200);
    return () => window.clearTimeout(timer);
  }, [addedFeedback]);

  const handleAddToCart = () => {
    addToCart(product.id, quantity);
    setAddedFeedback(true);
  };

  const handleBuyNow = () => {
    addToCart(product.id, quantity);
    navigate('/cart');
  };

  const whatsappUrl = buildWhatsAppEnquiryUrl({
    name: product?.name,
    sku: product?.sku,
    formattedPrice: formatInrPrice(product?.price),
    quantity,
  });

  return (
    <div className="pdp-actions">
      <div className="pdp-actions__qty-row">
        <span className="pdp-actions__qty-label">Quantity</span>
        <QuantitySelector quantity={quantity} onChange={setQuantity} />
      </div>

      <div className="pdp-actions__buttons">
        <button
          type="button"
          className={`pdp-btn pdp-btn--primary${addedFeedback ? ' is-added' : ''}`}
          onClick={handleAddToCart}
        >
          {addedFeedback ? (
            <>
              <FiCheck aria-hidden="true" />
              <span>Added to Cart</span>
            </>
          ) : (
            <>
              <FiShoppingBag aria-hidden="true" />
              <span>Add to Cart</span>
            </>
          )}
        </button>

        <button
          type="button"
          className="pdp-btn pdp-btn--secondary"
          onClick={handleBuyNow}
        >
          Buy Now
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pdp-btn pdp-btn--whatsapp"
        >
          <FaWhatsapp aria-hidden="true" />
          <span>WhatsApp Enquiry</span>
        </a>

        <button
          type="button"
          className="pdp-btn pdp-btn--tryon"
          onClick={() => setTryOnOpen(true)}
        >
          <FiCamera aria-hidden="true" />
          <span>Try It On</span>
        </button>

        <FavoriteButton
          productId={product?.id}
          productName={product?.name}
          variant="labeled"
          className="pdp-actions__fav-btn"
        />
      </div>

      <VirtualTryOnModal
        isOpen={tryOnOpen}
        onClose={() => setTryOnOpen(false)}
        product={product}
      />
    </div>
  );
}
