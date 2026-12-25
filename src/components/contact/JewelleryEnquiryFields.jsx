import {
  BUDGET_OPTIONS,
  CONTACT_METHOD_OPTIONS,
  ENQUIRY_TYPE_OPTIONS,
  OCCASION_OPTIONS,
} from '../../services/contactService';

export default function JewelleryEnquiryFields({ formData, errors, onChange }) {
  return (
    <fieldset className="contact-group">
      <legend className="contact-group__title">Jewellery Enquiry Details</legend>

      <div className="contact-grid">
        <div className="contact-field">
          <label htmlFor="contact-enquiryType" className="contact-label">
            Enquiry Type <span className="contact-req" aria-hidden="true">*</span>
          </label>
          <select
            id="contact-enquiryType"
            name="enquiryType"
            required
            value={formData.enquiryType}
            onChange={onChange}
            className={`contact-input contact-select${errors.enquiryType ? ' has-error' : ''}`}
            aria-invalid={Boolean(errors.enquiryType)}
            aria-describedby={errors.enquiryType ? 'error-enquiryType' : undefined}
          >
            <option value="">Select enquiry type</option>
            {ENQUIRY_TYPE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.enquiryType && (
            <p id="error-enquiryType" className="contact-error" role="alert">
              {errors.enquiryType}
            </p>
          )}
        </div>

        <div className="contact-field">
          <label htmlFor="contact-occasion" className="contact-label">
            Jewellery Occasion <span className="contact-opt">(Optional)</span>
          </label>
          <select
            id="contact-occasion"
            name="occasion"
            value={formData.occasion}
            onChange={onChange}
            className="contact-input contact-select"
          >
            <option value="">Select occasion</option>
            {OCCASION_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="contact-field">
          <label htmlFor="contact-budget" className="contact-label">
            Approximate Budget <span className="contact-opt">(Optional)</span>
          </label>
          <select
            id="contact-budget"
            name="budget"
            value={formData.budget}
            onChange={onChange}
            className="contact-input contact-select"
          >
            <option value="">Select approximate budget</option>
            {BUDGET_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="contact-field">
          <label htmlFor="contact-preferredVisitDate" className="contact-label">
            Preferred Visit Date <span className="contact-opt">(Optional)</span>
          </label>
          <input
            id="contact-preferredVisitDate"
            name="preferredVisitDate"
            type="date"
            value={formData.preferredVisitDate}
            onChange={onChange}
            className="contact-input"
          />
        </div>

        <div className="contact-field contact-field--full">
          <label htmlFor="contact-preferredContactMethod" className="contact-label">
            Preferred Contact Method <span className="contact-opt">(Optional)</span>
          </label>
          <select
            id="contact-preferredContactMethod"
            name="preferredContactMethod"
            value={formData.preferredContactMethod}
            onChange={onChange}
            className="contact-input contact-select"
          >
            <option value="">Select contact method</option>
            {CONTACT_METHOD_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
    </fieldset>
  );
}
