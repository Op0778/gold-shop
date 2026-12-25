export default function CustomerInformation({ formData, errors, onChange }) {
  return (
    <fieldset className="contact-group">
      <legend className="contact-group__title">Customer Information</legend>

      <div className="contact-grid">
        <div className="contact-field">
          <label htmlFor="contact-fullName" className="contact-label">
            Full Name <span className="contact-req" aria-hidden="true">*</span>
          </label>
          <input
            id="contact-fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={formData.fullName}
            onChange={onChange}
            className={`contact-input${errors.fullName ? ' has-error' : ''}`}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'error-fullName' : undefined}
            placeholder="Enter your full name"
          />
          {errors.fullName && (
            <p id="error-fullName" className="contact-error" role="alert">
              {errors.fullName}
            </p>
          )}
        </div>

        <div className="contact-field">
          <label htmlFor="contact-mobileNumber" className="contact-label">
            Mobile Number <span className="contact-req" aria-hidden="true">*</span>
          </label>
          <input
            id="contact-mobileNumber"
            name="mobileNumber"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            value={formData.mobileNumber}
            onChange={onChange}
            className={`contact-input${errors.mobileNumber ? ' has-error' : ''}`}
            aria-invalid={Boolean(errors.mobileNumber)}
            aria-describedby={errors.mobileNumber ? 'error-mobileNumber' : undefined}
            placeholder="Enter your mobile number"
          />
          {errors.mobileNumber && (
            <p id="error-mobileNumber" className="contact-error" role="alert">
              {errors.mobileNumber}
            </p>
          )}
        </div>

        <div className="contact-field">
          <label htmlFor="contact-email" className="contact-label">
            Email Address <span className="contact-opt">(Optional)</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={onChange}
            className={`contact-input${errors.email ? ' has-error' : ''}`}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'error-email' : undefined}
            placeholder="Enter your email address"
          />
          {errors.email && (
            <p id="error-email" className="contact-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className="contact-field">
          <label htmlFor="contact-city" className="contact-label">
            City / Location <span className="contact-opt">(Optional)</span>
          </label>
          <input
            id="contact-city"
            name="city"
            type="text"
            autoComplete="address-level2"
            value={formData.city}
            onChange={onChange}
            className="contact-input"
            placeholder="Enter your city or location"
          />
        </div>
      </div>
    </fieldset>
  );
}
