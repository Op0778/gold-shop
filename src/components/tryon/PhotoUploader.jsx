import { useRef, useState } from 'react';
import { FiUploadCloud } from 'react-icons/fi';
import { TRYON_CONFIG } from '../../config/tryOnConfig';

export default function PhotoUploader({
  instruction,
  tips = [],
  error,
  onFileSelected,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleOpenPicker = () => {
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.click();
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) onFileSelected(file);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  return (
    <div className="tryon-uploader">
      <div
        className={`tryon-dropzone${isDragging ? ' is-dragging' : ''}${
          error ? ' has-error' : ''
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="tryon-dropzone__input"
          onChange={handleFileChange}
          aria-label="Upload your photo"
        />

        <FiUploadCloud className="tryon-dropzone__icon" aria-hidden="true" />
        <h3 className="tryon-dropzone__title">Upload Your Photo</h3>
        <p className="tryon-dropzone__instruction">{instruction}</p>

        <button
          type="button"
          className="tryon-btn tryon-btn--secondary tryon-dropzone__btn"
          onClick={handleOpenPicker}
        >
          Choose Photo
        </button>

        <p className="tryon-dropzone__meta">
          Supported: {TRYON_CONFIG.acceptedExtensionsLabel} · Max {TRYON_CONFIG.maxFileSizeLabel}
        </p>
      </div>

      {error && (
        <p className="tryon-error" role="alert">
          {error}
        </p>
      )}

      {tips.length > 0 && (
        <ul className="tryon-tips">
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
