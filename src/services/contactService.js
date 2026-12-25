import { CONTACT_CONFIG } from '../config/contactConfig.js';

export const ENQUIRY_TYPE_OPTIONS = [
  'Gold Jewellery',
  'Diamond Jewellery',
  'Silver Jewellery',
  'Bridal Jewellery',
  'Necklace',
  'Bangles',
  'Earrings',
  'Rings',
  'Chains',
  'Pendants',
  'Custom Jewellery Design',
  'Jewellery Repair',
  'Jewellery Exchange',
  'Other Enquiry',
];

export const OCCASION_OPTIONS = [
  'Wedding',
  'Engagement',
  'Festival',
  'Birthday',
  'Anniversary',
  'Daily Wear',
  'Gift',
  'Other',
];

export const BUDGET_OPTIONS = [
  'Below ₹10,000',
  '₹10,000 – ₹25,000',
  '₹25,000 – ₹50,000',
  '₹50,000 – ₹1,00,000',
  '₹1,00,000 – ₹2,00,000',
  'Above ₹2,00,000',
  'Not Decided Yet',
];

export const CONTACT_METHOD_OPTIONS = ['Phone Call', 'WhatsApp', 'Email'];

export const INITIAL_CONTACT_FORM = {
  fullName: '',
  mobileNumber: '',
  email: '',
  city: '',
  enquiryType: '',
  occasion: '',
  budget: '',
  preferredVisitDate: '',
  preferredContactMethod: '',
  message: '',
  consent: false,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Shared validation used by BOTH "Submit Enquiry" and "Enquire via WhatsApp".
 * Returns an object keyed by field name (empty object means valid).
 */
export function validateContactForm(formData) {
  const errors = {};

  if (!formData.fullName?.trim()) {
    errors.fullName = 'Please enter your full name.';
  }

  const rawMobile = formData.mobileNumber?.trim() || '';
  const mobileDigits = rawMobile.replace(/\D/g, '');
  if (!rawMobile) {
    errors.mobileNumber = 'Please enter your mobile number.';
  } else if (mobileDigits.length < 10 || mobileDigits.length > 15) {
    errors.mobileNumber = 'Please enter a valid mobile number (10–15 digits).';
  }

  const rawEmail = formData.email?.trim() || '';
  if (rawEmail && !EMAIL_PATTERN.test(rawEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!formData.enquiryType?.trim()) {
    errors.enquiryType = 'Please select an enquiry type.';
  }

  if (!formData.message?.trim()) {
    errors.message = 'Please share your jewellery requirements.';
  }

  if (!formData.consent) {
    errors.consent = 'Please confirm that you agree to be contacted.';
  }

  return errors;
}

/**
 * Formats the dynamic WhatsApp enquiry message using only actual
 * entered customer values (omits empty optional fields cleanly).
 */
export function buildContactWhatsAppMessage(formData) {
  const lines = ['Jewellery Enquiry', ''];

  lines.push(`Name: ${formData.fullName.trim()}`);
  lines.push(`Mobile: ${formData.mobileNumber.trim()}`);
  if (formData.email?.trim()) {
    lines.push(`Email: ${formData.email.trim()}`);
  }
  if (formData.city?.trim()) {
    lines.push(`Location: ${formData.city.trim()}`);
  }

  lines.push('');
  lines.push(`Enquiry Type: ${formData.enquiryType.trim()}`);
  if (formData.occasion?.trim()) {
    lines.push(`Occasion: ${formData.occasion.trim()}`);
  }
  if (formData.budget?.trim()) {
    lines.push(`Budget: ${formData.budget.trim()}`);
  }
  if (formData.preferredVisitDate?.trim()) {
    lines.push(`Preferred Visit Date: ${formData.preferredVisitDate.trim()}`);
  }
  if (formData.preferredContactMethod?.trim()) {
    lines.push(`Preferred Contact Method: ${formData.preferredContactMethod.trim()}`);
  }

  lines.push('');
  lines.push('Additional Requirements:');
  lines.push(formData.message.trim());
  lines.push('');
  lines.push(`Consent: ${formData.consent ? 'Agreed' : 'Not Agreed'}`);
  lines.push('');
  lines.push('Thank you.');

  return lines.join('\n');
}

/**
 * Builds the official WhatsApp click-to-chat URL with URL-encoded message.
 */
export function getContactWhatsAppUrl(formData) {
  const message = buildContactWhatsAppMessage(formData);
  const encodedMessage = encodeURIComponent(message);
  const sanitizedNumber = String(CONTACT_CONFIG.whatsappNumber || '').replace(/\D/g, '');

  return sanitizedNumber
    ? `https://wa.me/${sanitizedNumber}?text=${encodedMessage}`
    : `https://wa.me/?text=${encodedMessage}`;
}

/**
 * Opens WhatsApp in a new tab with the pre-filled enquiry message.
 * Does NOT send automatically — customer reviews and presses Send.
 */
export function openContactWhatsApp(formData) {
  const url = getContactWhatsAppUrl(formData);
  window.open(url, '_blank', 'noopener,noreferrer');
  return url;
}

/**
 * Submits the enquiry payload to the configured backend endpoint.
 * Never falsely reports success when no backend endpoint is configured.
 */
export async function submitContactEnquiry(formData) {
  const endpoint = CONTACT_CONFIG.enquiryApiEndpoint?.trim();

  const payload = {
    fullName: formData.fullName.trim(),
    mobileNumber: formData.mobileNumber.trim(),
    email: formData.email.trim() || null,
    city: formData.city.trim() || null,
    enquiryType: formData.enquiryType,
    occasion: formData.occasion || null,
    budget: formData.budget || null,
    preferredVisitDate: formData.preferredVisitDate || null,
    preferredContactMethod: formData.preferredContactMethod || null,
    message: formData.message.trim(),
    consent: Boolean(formData.consent),
    submittedAt: new Date().toISOString(),
  };

  if (!endpoint) {
    return {
      ok: false,
      status: 'not_configured',
      message:
        'Online enquiry submission is not connected to a server yet. Please use "Enquire via WhatsApp" below to send your enquiry directly, or configure CONTACT_CONFIG.enquiryApiEndpoint.',
      payload,
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Server responded with HTTP ${response.status}`);
    }

    return {
      ok: true,
      status: 'submitted',
      message:
        'Thank you. Your jewellery enquiry has been received. Our showroom team will contact you shortly.',
    };
  } catch {
    return {
      ok: false,
      status: 'error',
      message:
        'Unable to submit your enquiry right now. Please try again shortly or use "Enquire via WhatsApp".',
    };
  }
}
