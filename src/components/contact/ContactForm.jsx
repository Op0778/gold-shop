import { useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import {
  INITIAL_CONTACT_FORM,
  openContactWhatsApp,
  submitContactEnquiry,
  validateContactForm,
} from '../../services/contactService';
import CustomerInformation from './CustomerInformation';
import JewelleryEnquiryFields from './JewelleryEnquiryFields';
import AdditionalRequirements from './AdditionalRequirements';

export default function ContactForm() {
  const [formData, setFormData] = useState(INITIAL_CONTACT_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleChange = (event) => {
    const { name, type, value, checked } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: nextValue,
    }));

    // Clear field-level validation message as the user corrects it.
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }

    if (feedback) {
      setFeedback(null);
    }
  };

  const focusFirstError = (validationErrors) => {
    const firstKey = Object.keys(validationErrors)[0];
    if (!firstKey) return;
    const target = document.getElementById(`contact-${firstKey}`);
    if (target) target.focus();
  };

  const runValidation = () => {
    const validationErrors = validateContactForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setFeedback({
        type: 'error',
        message: 'Please review the required fields highlighted above.',
      });
      focusFirstError(validationErrors);
      return false;
    }
    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!runValidation()) return;

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const result = await submitContactEnquiry(formData);
      if (result.ok) {
        setFeedback({ type: 'success', message: result.message });
        setFormData(INITIAL_CONTACT_FORM);
      } else {
        setFeedback({
          type: result.status === 'not_configured' ? 'info' : 'error',
          message: result.message,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppEnquiry = () => {
    if (!runValidation()) return;

    openContactWhatsApp(formData);
    // Do NOT clear the form automatically after opening WhatsApp.
    setFeedback({
      type: 'info',
      message:
        'WhatsApp opened in a new tab with your pre-filled enquiry. Please review and press Send.',
    });
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <CustomerInformation
        formData={formData}
        errors={errors}
        onChange={handleChange}
      />

      <JewelleryEnquiryFields
        formData={formData}
        errors={errors}
        onChange={handleChange}
      />

      <AdditionalRequirements
        formData={formData}
        errors={errors}
        onChange={handleChange}
      />

      {feedback && (
        <div
          className={`contact-feedback contact-feedback--${feedback.type}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          {feedback.message}
        </div>
      )}

      <div className="contact-actions">
        <button
          type="submit"
          className="contact-btn contact-btn--primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting…' : 'Submit Enquiry'}
        </button>

        <button
          type="button"
          className="contact-btn contact-btn--whatsapp"
          disabled={isSubmitting}
          onClick={handleWhatsAppEnquiry}
        >
          <FaWhatsapp aria-hidden="true" />
          <span>Enquire via WhatsApp</span>
        </button>
      </div>
    </form>
  );
}
