/**
 * Central shop configuration for WhatsApp Enquiry and brand details.
 *
 * IMPORTANT: Replace WHATSAPP_NUMBER with the actual shop WhatsApp number
 * in international format WITHOUT '+' or spaces (for example: '919876543210').
 * Leave empty until configured — the app will NOT invent a fake phone number.
 */
export const SHOP_CONFIG = {
  brandName: 'Sri Harikrishna Nagai Maligai',
  // TODO: Set actual shop WhatsApp number (e.g. '919876543210')
  WHATSAPP_NUMBER: '',
};

/**
 * Builds the official WhatsApp click-to-chat URL with a properly URL-encoded
 * enquiry message using ONLY the product's actual available fields.
 */
export function buildWhatsAppEnquiryUrl({ name, sku, formattedPrice, quantity }) {
  const lines = ['Hello, I am interested in this jewellery product.', ''];

  if (name) lines.push(`Product: ${name}`);
  if (sku) lines.push(`SKU: ${sku}`);
  if (formattedPrice) lines.push(`Price: ${formattedPrice}`);
  if (quantity) lines.push(`Quantity: ${quantity}`);

  lines.push('', 'Could you please provide more details?');

  const encodedMessage = encodeURIComponent(lines.join('\n'));
  const sanitizedNumber = String(SHOP_CONFIG.WHATSAPP_NUMBER || '').replace(/\D/g, '');

  return sanitizedNumber
    ? `https://wa.me/${sanitizedNumber}?text=${encodedMessage}`
    : `https://wa.me/?text=${encodedMessage}`;
}
