export default function AdditionalRequirements({ formData, errors, onChange }) {
  return (
    <fieldset className="contact-group">
      <legend className="contact-group__title">Additional Requirements</legend>

      <div className="contact-stack">
        <div className="contact-field">
          <label htmlFor="contact-message" className="contact-label">
            Message / Jewellery Requirements{' '}
            <span className="contact-req" aria-hidden="true">*</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            value={formData.message}
            onChange={onChange}
            className={`contact-input contact-textarea${errors.message ? ' has-error' : ''}`}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'error-message' : undefined}
            placeholder="Tell us what you are looking for. You can mention your preferred jewellery design, weight, budget, occasion, or any other requirements..."
          />
          {errors.message && (
            <p id="error-message" className="contact-error" role="alert">
              {errors.message}
            </p>
          )}
        </div>

        <div className="contact-consent">
          <label className="contact-consent__label" htmlFor="contact-consent">
            <input
              id="contact-consent"
              name="consent"
              type="checkbox"
              required
              checked={formData.consent}
              onChange={onChange}
              className="contact-consent__checkbox"
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? 'error-consent' : undefined}
            />
            <span className="contact-consent__text">
              I agree to be contacted regarding my jewellery enquiry.{' '}
              <span className="contact-req" aria-hidden="true">*</span>
            </span>
          </label>
          {errors.consent && (
            <p id="error-consent" className="contact-error" role="alert">
              {errors.consent}
            </p>
          )}
        </div>
      </div>
    </fieldset>
  );
}
