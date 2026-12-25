import { useCallback, useEffect, useRef, useState } from 'react';
import { FiZoomIn, FiZoomOut } from 'react-icons/fi';

/**
 * Pure React + CSS image zoom magnifying the exact original product image.
 * - Desktop (pointer: fine / hover): smooth cursor-following zoom inside container.
 * - Touch / Mobile: tap-to-toggle zoom focused at the tapped position.
 */
export default function ProductImageZoom({ src, alt, onError }) {
  const frameRef = useRef(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isTapZoomed, setIsTapZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  // Reset zoom whenever active gallery image changes.
  useEffect(() => {
    setIsHovering(false);
    setIsTapZoomed(false);
    setOrigin({ x: 50, y: 50 });
  }, [src]);

  const supportsHover = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const updateOriginFromPoint = useCallback((clientX, clientY) => {
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  }, []);

  const handleMouseEnter = (event) => {
    if (!supportsHover()) return;
    updateOriginFromPoint(event.clientX, event.clientY);
    setIsHovering(true);
  };

  const handleMouseMove = (event) => {
    if (!supportsHover()) return;
    updateOriginFromPoint(event.clientX, event.clientY);
  };

  const handleMouseLeave = () => {
    if (!supportsHover()) return;
    setIsHovering(false);
  };

  const handleFrameClick = (event) => {
    // On touch / coarse-pointer devices, tap toggles zoom cleanly at tap location.
    if (supportsHover()) return;
    if (!isTapZoomed) {
      updateOriginFromPoint(event.clientX, event.clientY);
      setIsTapZoomed(true);
    } else {
      setIsTapZoomed(false);
    }
  };

  const handleTouchToggleBtn = (event) => {
    event.stopPropagation();
    setIsTapZoomed((prev) => !prev);
  };

  const zoomed = isHovering || isTapZoomed;

  return (
    <div
      ref={frameRef}
      className={`pdp-zoom${zoomed ? ' is-zoomed' : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleFrameClick}
    >
      <img
        src={src}
        alt={alt}
        className="pdp-zoom__img"
        style={{
          transformOrigin: `${origin.x}% ${origin.y}%`,
          transform: zoomed ? 'scale(2.1)' : 'scale(1)',
        }}
        onError={onError}
        draggable={false}
      />

      <button
        type="button"
        className="pdp-zoom__hint"
        onClick={handleTouchToggleBtn}
        aria-pressed={isTapZoomed}
        aria-label={isTapZoomed ? 'Reset image zoom' : 'Zoom product image'}
      >
        {isTapZoomed ? <FiZoomOut aria-hidden="true" /> : <FiZoomIn aria-hidden="true" />}
        <span className="pdp-zoom__hint-desktop">Hover to zoom</span>
        <span className="pdp-zoom__hint-mobile">
          {isTapZoomed ? 'Tap to reset' : 'Tap to zoom'}
        </span>
      </button>
    </div>
  );
}
