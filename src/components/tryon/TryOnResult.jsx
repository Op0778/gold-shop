import { useState } from 'react';

export default function TryOnResult({
  resultUrl,
  originalUrl,
  productName,
  onTryAnother,
  onClose,
}) {
  const [view, setView] = useState('result');

  const showingOriginal = view === 'original' && Boolean(originalUrl);
  const displaySrc = showingOriginal ? originalUrl : resultUrl;

  return (
    <div className="tryon-result">
      <div className="tryon-result__tabs" role="tablist" aria-label="Compare preview">
        <button
          type="button"
          role="tab"
          aria-selected={!showingOriginal}
          className={`tryon-result__tab${!showingOriginal ? ' is-active' : ''}`}
          onClick={() => setView('result')}
        >
          Try-On Preview
        </button>
        {originalUrl && (
          <button
            type="button"
            role="tab"
            aria-selected={showingOriginal}
            className={`tryon-result__tab${showingOriginal ? ' is-active' : ''}`}
            onClick={() => setView('original')}
          >
            Original Photo
          </button>
        )}
      </div>

      <div className="tryon-preview__stage">
        <img
          src={displaySrc}
          alt={
            showingOriginal
              ? 'Original uploaded photo'
              : `Virtual try-on preview of ${productName}`
          }
          className="tryon-preview__img"
        />
      </div>

      <p className="tryon-disclaimer">
        AI preview is for visualization only and may not reflect exact physical size,
        weight, or fit.
      </p>

      <div className="tryon-result__actions">
        <button
          type="button"
          className="tryon-btn tryon-btn--secondary"
          onClick={onTryAnother}
        >
          Try Another Photo
        </button>
        <button
          type="button"
          className="tryon-btn tryon-btn--primary"
          onClick={onClose}
        >
          Close Preview
        </button>
      </div>
    </div>
  );
}
