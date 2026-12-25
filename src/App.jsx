import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FavoritesProvider } from './context/FavoritesContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import CinematicScroll from './components/CinematicScroll';
import CollectionSection from './components/CollectionSection';
import { HOME_COLLECTIONS } from './data/collections';
import CategoryPage from './pages/CategoryPage';
import AllProductsPage from './pages/AllProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import FavoritesPage from './pages/FavoritesPage';
import CartPage from './pages/CartPage';
import AboutPage from './pages/AboutPage';
import BlogPage from './pages/BlogPage';
import BlogDetailPage from './pages/BlogDetailPage';
import ContactPage from './pages/ContactPage';
import PlaceholderPage from './pages/PlaceholderPage';
import Footer from './components/Footer';

function getSectionStart(sectionId) {
  if (sectionId === 'collection') {
    const st = ScrollTrigger.getById('collections-vertical-scroll');
    if (st && typeof st.start === 'number') {
      return Math.max(0, Math.round(st.start));
    }
  }
  const el = document.getElementById(sectionId);
  if (!el) return null;
  return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY));
}

function ScrollToTopOnRouteChange() {
  const { pathname, state } = useLocation();

  useEffect(() => {
    if (state?.scrollTo) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, state]);

  return null;
}

function HomePage({ onNavbarVisibilityChange }) {
  const location = useLocation();

  // If navigated from another route with a section target (e.g. Navbar Collection click),
  // wait until Hero & Collections ScrollTriggers have mounted and refreshed, then scroll cleanly.
  useEffect(() => {
    const targetId = location.state?.scrollTo || (location.hash ? location.hash.slice(1) : null);
    if (!targetId) return undefined;

    let timerId = null;
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      timerId = window.setTimeout(() => {
        const top = getSectionStart(targetId);
        if (top !== null) {
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }, 60);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [location.hash, location.key, location.state]);

  return (
    <>
      <CinematicScroll onNavbarVisibilityChange={onNavbarVisibilityChange} />
      <CollectionSection collections={HOME_COLLECTIONS} id="collection" />
    </>
  );
}

export default function App() {
  const [showHomeNavbar, setShowHomeNavbar] = useState(false);
  const { pathname } = useLocation();

  const isLightPageRoute =
    pathname === '/collection' ||
    pathname.startsWith('/collection/') ||
    pathname.startsWith('/product/') ||
    pathname === '/favorites' ||
    pathname === '/cart' ||
    pathname === '/about' ||
    pathname === '/blog' ||
    pathname.startsWith('/blog/') ||
    pathname === '/contact' ||
    pathname === '/terms-and-conditions' ||
    pathname === '/refund-policy' ||
    pathname === '/shipping-policy' ||
    pathname === '/privacy-policy' ||
    pathname === '/careers';

  const navbarVisible = isLightPageRoute ? true : showHomeNavbar;

  useEffect(() => {
    if (!isLightPageRoute) {
      setShowHomeNavbar(false);
    }
  }, [isLightPageRoute]);

  return (
    <FavoritesProvider>
      <CartProvider>
        <ScrollToTopOnRouteChange />
        <Navbar isVisible={navbarVisible} isCollectionRoute={isLightPageRoute} />
        <Routes>
          <Route
            path="/"
            element={<HomePage onNavbarVisibilityChange={setShowHomeNavbar} />}
          />
          <Route path="/collection" element={<Navigate to="/collection/all" replace />} />
          <Route path="/collection/all" element={<AllProductsPage />} />
          <Route path="/collection/:category" element={<CategoryPage />} />
          <Route path="/product/:productId" element={<ProductDetailPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="/terms-and-conditions"
            element={<PlaceholderPage title="Terms & Conditions" />}
          />
          <Route
            path="/refund-policy"
            element={<PlaceholderPage title="Refund & Cancellation Policy" />}
          />
          <Route
            path="/shipping-policy"
            element={<PlaceholderPage title="Shipping Policy" />}
          />
          <Route
            path="/privacy-policy"
            element={<PlaceholderPage title="Privacy Policy" />}
          />
          <Route
            path="/careers"
            element={<PlaceholderPage title="Careers" />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
      </CartProvider>
    </FavoritesProvider>
  );
}
