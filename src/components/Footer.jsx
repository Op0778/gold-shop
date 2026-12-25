import { Link } from 'react-router-dom';
import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa';
import { SITE_CONFIG } from '../config/siteConfig';
import '../styles/footer.css';

const COMPANY_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Collections', to: '/', state: { scrollTo: 'collection' } },
  { label: 'Blog', to: '/blog' },
  { label: 'Terms & Conditions', to: '/terms-and-conditions' },
  { label: 'Refund & Cancellation Policy', to: '/refund-policy' },
  { label: 'Shipping Policy', to: '/shipping-policy' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Contact', to: '/contact' },
  { label: 'Careers', to: '/careers' },
];

const SOCIAL_ITEMS = [
  { key: 'facebook', label: 'Facebook', Icon: FaFacebookF },
  { key: 'instagram', label: 'Instagram', Icon: FaInstagram },
  { key: 'youtube', label: 'YouTube', Icon: FaYoutube },
];

function toTelHref(phone) {
  return `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;
}

export default function Footer() {
  const {
    brandName,
    logoSrc,
    logoAlt,
    footerHeading,
    contact,
    socialLinks,
    copyrightYear,
    poweredBy,
  } = SITE_CONFIG;

  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="site-footer__inner">
        <div className="site-footer__grid">
          {/* Column 1: Image-based Logo Container */}
          <div className="site-footer__col site-footer__col--logo">
            <Link to="/" className="site-footer__logo-link" aria-label={brandName}>
              <div className="footer-logo-container">
                <img
                  src={logoSrc || '/images/hkn-log.png'}
                  alt='Nagai Maligai Logo'
                  className="footer-logo"
                />
              </div>
            </Link>
          </div>

          {/* Column 2: Main Heading & Contact Information */}
          <div className="site-footer__col site-footer__col--contact">
            <h2 className="site-footer__heading">{footerHeading}</h2>

            <div className="site-footer__contact-groups">
              <div className="site-footer__contact-group">
                <h3 className="site-footer__subheading">Call Our Office</h3>
                <ul className="site-footer__contact-list">
                  <li className="site-footer__contact-item">
                    <span className="site-footer__contact-label">Tel:</span>
                    <a
                      href={toTelHref(contact.telephone)}
                      className="site-footer__contact-value site-footer__nowrap"
                    >
                      {/* {contact.telephone} */}
                      1234567890
                    </a>
                  </li>
                  <li className="site-footer__contact-item">
                    <span className="site-footer__contact-label">Mob:</span>
                    <a
                      href={toTelHref(contact.mobile)}
                      className="site-footer__contact-value site-footer__nowrap"
                    >
                      {/* {contact.mobile} */}
                      1234567890
                    </a>
                  </li>
                </ul>
              </div>

              <div className="site-footer__contact-group">
                <h3 className="site-footer__subheading">Send a Message</h3>
                <ul className="site-footer__contact-list">
                  <li className="site-footer__contact-item site-footer__contact-item--email">
                    <span className="site-footer__contact-label">Email:</span>
                    <a
                      href={`mailto:${contact.email}`}
                      className="site-footer__contact-value site-footer__email"
                    >
                      {/* {contact.email} */}
                      [EMAIL_ADDRESS]
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Column 3: Company / Quick Links */}
          <div className="site-footer__col site-footer__col--links">
            <h3 className="site-footer__subheading">Company</h3>
            <nav aria-label="Company links">
              <ul className="site-footer__links-list">
                {COMPANY_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      state={item.state}
                      className="site-footer__link"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Column 4: Follow Us */}
          <div className="site-footer__col site-footer__col--social">
            <h3 className="site-footer__subheading">Follow Us</h3>
            <ul className="site-footer__social-list">
              {SOCIAL_ITEMS.map(({ key, label, Icon }) => {
                const url = socialLinks?.[key]?.trim();
                if (url) {
                  return (
                    <li key={key}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="site-footer__social-link"
                        aria-label={label}
                      >
                        <Icon aria-hidden="true" />
                      </a>
                    </li>
                  );
                }

                return (
                  <li key={key}>
                    <span
                      className="site-footer__social-link is-placeholder"
                      role="link"
                      aria-disabled="true"
                      title={`${label} URL not configured yet (set in src/config/siteConfig.js)`}
                    >
                      <Icon aria-hidden="true" />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="site-footer__bottom">
          <p className="site-footer__copyright">
            Copyright &copy; {copyrightYear} - {brandName}. All rights reserved.
          </p>
          <p className="site-footer__powered">
            Powered by {poweredBy}
          </p>
        </div>
      </div>
    </footer>
  );
}
