import ContactForm from '../components/contact/ContactForm';
import '../styles/contact.css';

export default function ContactPage() {
  return (
    <main className="contact-page">
      <div className="contact-container">
        <header className="contact-header">
          <p className="contact-header__label">Contact Us</p>
          <h1 className="contact-header__title">Jewellery Enquiry</h1>
          <div className="contact-header__ornament" aria-hidden="true">
            <span className="contact-header__line" />
            <span className="contact-header__diamond" />
            <span className="contact-header__line" />
          </div>
          <p className="contact-header__note">
            Fields marked with <span aria-hidden="true">*</span> are required.
          </p>
        </header>

        <ContactForm />
      </div>
    </main>
  );
}
