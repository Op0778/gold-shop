import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BsBookmark, BsBookmarkFill } from 'react-icons/bs';
import { HiOutlineShoppingBag } from 'react-icons/hi2';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import '../styles/navbar.css';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', to: '/', isRoute: true },
  { id: 'collection', label: 'Collection', href: '#collection', isRoute: false },
  { id: 'about', label: 'About', to: '/about', isRoute: true },
  { id: 'blog', label: 'Blog', to: '/blog', isRoute: true },
  { id: 'contact', label: 'Contact', to: '/contact', isRoute: true },
];

function getCollectionsScrollTop() {
  const st = ScrollTrigger.getById('collections-vertical-scroll');
  if (st && typeof st.start === 'number') {
    return Math.max(0, Math.round(st.start));
  }
  const el = document.getElementById('collection');
  if (!el) return null;
  return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
}

export default function Navbar({ isVisible = false, isCollectionRoute = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { favoriteCount } = useFavorites();
  const { cartCount } = useCart();

  const isSecondaryCatalogRoute =
    location.pathname.startsWith('/collection') ||
    location.pathname.startsWith('/product/');
  const isAboutRoute = location.pathname === '/about';
  const isBlogRoute =
    location.pathname === '/blog' || location.pathname.startsWith('/blog/');
  const isContactRoute = location.pathname === '/contact';
  const isFavoritesRoute = location.pathname === '/favorites';
  const isCartRoute = location.pathname === '/cart';

  const [activeId, setActiveId] = useState(() => {
    if (isAboutRoute) return 'about';
    if (isBlogRoute) return 'blog';
    if (isContactRoute) return 'contact';
    if (isSecondaryCatalogRoute) return 'collection';
    if (isFavoritesRoute || isCartRoute) return '';
    return 'home';
  });
  const [menuOpen, setMenuOpen] = useState(false);

  const previousOverflowRef = useRef('');

  // Keep active indicator synchronized with the current route and scroll position on Home.
  useEffect(() => {
    if (isAboutRoute) {
      setActiveId('about');
    } else if (isBlogRoute) {
      setActiveId('blog');
    } else if (isContactRoute) {
      setActiveId('contact');
    } else if (isSecondaryCatalogRoute) {
      setActiveId('collection');
    } else if (isFavoritesRoute || isCartRoute) {
      setActiveId('');
    } else if (location.pathname === '/') {
      const top = getCollectionsScrollTop();
      if (top !== null && window.scrollY >= top - 40) {
        setActiveId('collection');
      } else {
        setActiveId((prev) =>
          prev === 'collection' ||
          prev === 'about' ||
          prev === 'blog' ||
          prev === 'contact' ||
          prev === ''
            ? 'home'
            : prev
        );
      }
    }
    setMenuOpen(false);
  }, [isAboutRoute, isBlogRoute, isCartRoute, isContactRoute, isFavoritesRoute, isSecondaryCatalogRoute, location.pathname]);

  // Reflect active section smoothly while scrolling between Hero and Collections on '/'.
  useEffect(() => {
    if (location.pathname !== '/') return undefined;

    let rafId = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const collectionTop = getCollectionsScrollTop();
        if (collectionTop === null) return;
        const nextActive = window.scrollY >= collectionTop - 40 ? 'collection' : 'home';
        setActiveId((prev) => (prev === nextActive ? prev : nextActive));
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.pathname]);

  // Close mobile drawer automatically if user scrolls back before the nameboard scene.
  useEffect(() => {
    if (!isVisible && menuOpen) {
      setMenuOpen(false);
    }
  }, [isVisible, menuOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    previousOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      document.body.style.overflow = previousOverflowRef.current;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [menuOpen]);

  const handleNavClick = useCallback(
    (event, item) => {
      event.preventDefault();
      setActiveId(item.id);
      setMenuOpen(false);

      if (item.id === 'home') {
        if (location.pathname === '/') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          navigate('/');
        }
        return;
      }

      if (item.id === 'about') {
        if (location.pathname === '/about') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          navigate('/about');
        }
        return;
      }

      if (item.id === 'blog') {
        if (location.pathname === '/blog') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          navigate('/blog');
        }
        return;
      }

      if (item.id === 'contact') {
        if (location.pathname === '/contact') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          navigate('/contact');
        }
        return;
      }

      if (item.id === 'collection') {
        if (location.pathname !== '/') {
          navigate('/', { state: { scrollTo: 'collection' } });
          return;
        }
        const targetTop = getCollectionsScrollTop();
        if (targetTop !== null) {
          window.scrollTo({ top: targetTop, behavior: 'smooth' });
        }
        return;
      }

      if (location.pathname !== '/') {
        navigate('/', { state: { scrollTo: item.id } });
        return;
      }

      const target = document.getElementById(item.id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [location.pathname, navigate]
  );

  const navClassName = [
    'luxury-nav',
    isVisible ? 'luxury-nav--visible' : 'luxury-nav--hidden',
    isCollectionRoute ? 'luxury-nav--collection' : '',
    menuOpen ? 'luxury-nav--menu-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const renderLink = (item, className, isDrawer = false) => {
    const isActive = activeId === item.id;
    const finalClassName = `${className}${isActive ? ` ${className}--active` : ''}`;
    const tabIndex = isDrawer ? (menuOpen ? 0 : -1) : isVisible ? 0 : -1;

    if (item.isRoute) {
      return (
        <Link
          to={item.to}
          tabIndex={tabIndex}
          className={finalClassName}
          aria-current={isActive ? 'page' : undefined}
          onClick={(event) => handleNavClick(event, item)}
        >
          {item.label}
        </Link>
      );
    }

    return (
      <a
        href={item.href}
        tabIndex={tabIndex}
        className={finalClassName}
        aria-current={isActive ? 'page' : undefined}
        onClick={(event) => handleNavClick(event, item)}
      >
        {item.label}
      </a>
    );
  };

  const hasFavorites = favoriteCount > 0;
  const FavIcon = hasFavorites ? BsBookmarkFill : BsBookmark;

  return (
    <>
      <header className={navClassName} aria-hidden={!isVisible && !menuOpen}>
        <nav className="luxury-nav__inner" aria-label="Primary">
          <ul className="luxury-nav__list">
            {NAV_ITEMS.map((item) => (
              <li key={item.id} className="luxury-nav__item">
                {renderLink(item, 'luxury-nav__link', false)}
              </li>
            ))}
          </ul>

          <div className="luxury-nav__utilities">
            <Link
              to="/favorites"
              tabIndex={isVisible ? 0 : -1}
              className={`luxury-nav__icon-btn${
                hasFavorites ? ' has-items' : ''
              }${isFavoritesRoute ? ' is-active' : ''}`}
              aria-label={
                hasFavorites
                  ? `Favorites (${favoriteCount} saved)`
                  : 'Favorites'
              }
              aria-current={isFavoritesRoute ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <FavIcon aria-hidden="true" />
              {hasFavorites && (
                <span className="luxury-nav__badge" aria-hidden="true">
                  {favoriteCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              tabIndex={isVisible ? 0 : -1}
              className={`luxury-nav__icon-btn${
                cartCount > 0 ? ' has-items' : ''
              }${isCartRoute ? ' is-active' : ''}`}
              aria-label={cartCount > 0 ? `Cart (${cartCount} items)` : 'Cart'}
              aria-current={isCartRoute ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <HiOutlineShoppingBag aria-hidden="true" />
              {cartCount > 0 && (
                <span className="luxury-nav__badge" aria-hidden="true">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              tabIndex={isVisible ? 0 : -1}
              className={`luxury-nav__toggle${menuOpen ? ' luxury-nav__toggle--open' : ''}`}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className="luxury-nav__toggle-line luxury-nav__toggle-line--top" />
              <span className="luxury-nav__toggle-line luxury-nav__toggle-line--bottom" />
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-navigation-drawer"
        className={`luxury-nav__drawer${menuOpen ? ' luxury-nav__drawer--open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <ul className="luxury-nav__drawer-list">
          {NAV_ITEMS.map((item) => (
            <li key={item.id} className="luxury-nav__drawer-item">
              {renderLink(item, 'luxury-nav__drawer-link', true)}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
