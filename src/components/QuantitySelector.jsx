import { FiMinus, FiPlus } from 'react-icons/fi';

export default function QuantitySelector({
  quantity,
  onChange,
  min = 1,
  label = 'Quantity',
  compact = false,
}) {
  const safeMin = Math.max(1, min);
  const canDecrease = quantity > safeMin;

  const handleDecrease = () => {
    if (!canDecrease) return;
    onChange(Math.max(safeMin, quantity - 1));
  };

  const handleIncrease = () => {
    onChange(quantity + 1);
  };

  return (
    <div
      className={`qty-selector${compact ? ' qty-selector--compact' : ''}`}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className="qty-selector__btn"
        onClick={handleDecrease}
        disabled={!canDecrease}
        aria-label="Decrease quantity"
      >
        <FiMinus aria-hidden="true" />
      </button>

      <span className="qty-selector__value" aria-live="polite" aria-atomic="true">
        {quantity}
      </span>

      <button
        type="button"
        className="qty-selector__btn"
        onClick={handleIncrease}
        aria-label="Increase quantity"
      >
        <FiPlus aria-hidden="true" />
      </button>
    </div>
  );
}
