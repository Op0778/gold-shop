import { Link } from 'react-router-dom';

export default function Breadcrumb({ items = [] }) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <nav className="plp-breadcrumb" aria-label="Breadcrumb">
      <ol className="plp-breadcrumb__list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="plp-breadcrumb__item">
              {!isLast && item.to ? (
                <Link
                  to={item.to}
                  state={item.state}
                  className="plp-breadcrumb__link"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className="plp-breadcrumb__current"
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
              {!isLast && (
                <span className="plp-breadcrumb__sep" aria-hidden="true">
                  /
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
