import { Link } from 'react-router-dom';
import '../styles/footer.css';

export default function PlaceholderPage({ title }) {
  return (
    <main className="policy-placeholder-page">
      <div className="policy-placeholder-container">
        <p className="policy-placeholder__label">Information</p>
        <h1 className="policy-placeholder__title">{title}</h1>
        <span className="policy-placeholder__rule" aria-hidden="true" />
        <p className="policy-placeholder__text">
          Content for this page will be added soon.
        </p>
        <Link to="/" className="policy-placeholder__link">
          <span aria-hidden="true">&larr;</span>
          <span>Return Home</span>
        </Link>
      </div>
    </main>
  );
}
