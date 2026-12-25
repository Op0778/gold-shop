/**
 * Central configuration for the AI Virtual Jewellery Try-On feature.
 *
 * Security: Never place private AI provider API keys in frontend source code.
 * Connect a secure backend endpoint via VITE_TRYON_API_URL in your .env file.
 */
export const TRYON_CONFIG = {
  // TODO: Set your secure backend endpoint (e.g. '/api/virtual-try-on' or full HTTPS URL)
  apiEndpoint: import.meta.env?.VITE_TRYON_API_URL || '',
  maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB
  maxFileSizeLabel: '10 MB',
  acceptedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  acceptedExtensionsLabel: 'JPG, JPEG, PNG, WEBP',
};

/**
 * Category-specific upload guidance and AI placement instructions.
 * Unsupported categories resolve to null and show a friendly notice.
 */
export const TRYON_CATEGORY_RULES = {
  rings: {
    key: 'rings',
    label: 'Ring',
    instruction: 'Upload a clear photo of your hand with your fingers visible.',
    tips: [
      'Keep your hand positioned naturally against a calm background.',
      'Ensure good, even lighting with fingers clearly separated.',
    ],
    placementDirective:
      'Place the exact selected ring from the reference product image naturally onto the appropriate finger. Preserve the original ring design, stone arrangement, metal colour, and lighting.',
  },
  necklaces: {
    key: 'necklaces',
    label: 'Necklace',
    instruction: 'Upload a front-facing photo showing your face, neck, and upper chest.',
    tips: [
      'Use a natural front-facing portrait or standing pose.',
      'Keep the neck and upper shoulder area unobstructed.',
    ],
    placementDirective:
      'Place the exact selected necklace from the reference product image realistically around the neck. Maintain the original necklace length, design, pendant position, and natural shadows.',
  },
  chains: {
    key: 'chains',
    label: 'Chain',
    instruction: 'Upload a clear front-facing photo showing your neck and upper chest.',
    tips: [
      'Ensure the collarbone and neckline are clearly visible.',
      'Choose a well-lit front-facing photo.',
    ],
    placementDirective:
      'Place the exact selected chain from the reference product image naturally around the neck. Preserve the original chain pattern, thickness, colour, and contact shadows.',
  },
  bangles: {
    key: 'bangles',
    label: 'Bangle',
    instruction: 'Upload a clear photo showing your hand and wrist.',
    tips: [
      'Keep the wrist area uncovered and clearly lit.',
      'Hold your hand at a natural angle facing the camera.',
    ],
    placementDirective:
      'Place the exact selected bangle from the reference product image naturally around the wrist. Preserve the original bangle design, width, colour, and intricate detailing.',
  },
  earrings: {
    key: 'earrings',
    label: 'Earring',
    instruction: 'Upload a clear portrait showing your face and ears.',
    tips: [
      'Move hair away so at least one or both ears are clearly visible.',
      'Use a front-facing or slightly side-facing well-lit portrait.',
    ],
    placementDirective:
      'Place the exact selected earrings from the reference product image accurately on the ears. Preserve the original earring design, size, colour, and detailing.',
  },
};

export function resolveTryOnCategory(product) {
  if (!product) return null;
  const raw = String(product.categorySlug || product.category || product.categoryName || '')
    .trim()
    .toLowerCase();

  if (raw === 'rings' || raw === 'ring') return TRYON_CATEGORY_RULES.rings;
  if (raw === 'necklaces' || raw === 'necklace') return TRYON_CATEGORY_RULES.necklaces;
  if (raw === 'chains' || raw === 'chain') return TRYON_CATEGORY_RULES.chains;
  if (raw === 'bangles' || raw === 'bangle') return TRYON_CATEGORY_RULES.bangles;
  if (raw === 'earrings' || raw === 'earring') return TRYON_CATEGORY_RULES.earrings;

  return null;
}
