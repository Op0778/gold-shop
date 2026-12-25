/**
 * Central configuration for the Contact & Jewellery Enquiry page.
 *
 * IMPORTANT: Replace the placeholder values below with your actual
 * showroom contact details and backend API endpoint.
 * - `whatsappNumber`: International format WITHOUT '+', spaces, or symbols
 *   (example: '919876543210'). Leave empty until configured.
 * - `enquiryApiEndpoint`: Optional backend POST endpoint (or set
 *   VITE_ENQUIRY_API_URL in your .env file).
 */
export const CONTACT_CONFIG = {
  // TODO: Replace with actual showroom WhatsApp number (e.g. '919876543210')
  whatsappNumber: '',
  // TODO: Replace with actual showroom email address
  contactEmail: '',
  // TODO: Replace with actual showroom phone number
  contactPhone: '',
  // TODO: Replace with backend enquiry endpoint when API is ready
  enquiryApiEndpoint: import.meta.env?.VITE_ENQUIRY_API_URL || '',
};
