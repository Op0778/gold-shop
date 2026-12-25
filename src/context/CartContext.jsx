import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getProductById } from '../data/categories';

const CART_STORAGE_KEY = 'shnm_cart_v1';

const CartContext = createContext(null);

function sanitizeQty(qty) {
  const num = Number(qty);
  if (!Number.isFinite(num) || num < 1) return 1;
  return Math.floor(num);
}

function readStoredCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const merged = new Map();
    parsed.forEach((entry) => {
      if (!entry || entry.productId === undefined || entry.productId === null) return;
      const key = String(entry.productId);
      const qty = sanitizeQty(entry.quantity);
      merged.set(key, (merged.get(key) || 0) + qty);
    });
    return Array.from(merged.entries()).map(([productId, quantity]) => ({
      productId,
      quantity,
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [entries, setEntries] = useState(readStoredCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage errors gracefully.
    }
  }, [entries]);

  const addToCart = useCallback((productId, quantity = 1) => {
    if (productId === undefined || productId === null) return;
    const key = String(productId);
    const amount = sanitizeQty(quantity);

    setEntries((prev) => {
      const idx = prev.findIndex((item) => item.productId === key);
      if (idx === -1) {
        return [...prev, { productId: key, quantity: amount }];
      }
      const next = [...prev];
      next[idx] = { ...next[idx], quantity: next[idx].quantity + amount };
      return next;
    });
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    if (productId === undefined || productId === null) return;
    const key = String(productId);
    const safeQty = sanitizeQty(quantity);

    setEntries((prev) =>
      prev.map((item) =>
        item.productId === key ? { ...item, quantity: safeQty } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    if (productId === undefined || productId === null) return;
    const key = String(productId);
    setEntries((prev) => prev.filter((item) => item.productId !== key));
  }, []);

  const clearCart = useCallback(() => {
    setEntries([]);
  }, []);

  // Resolve entries against live product catalog so backend updates stay accurate.
  const items = useMemo(
    () =>
      entries
        .map((entry) => {
          const product = getProductById(entry.productId);
          if (!product) return null;
          return {
            productId: entry.productId,
            quantity: entry.quantity,
            product,
          };
        })
        .filter(Boolean),
    [entries]
  );

  const cartCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  // Sum subtotal strictly from valid numeric prices.
  const { subtotal, hasValidPrices } = useMemo(() => {
    let total = 0;
    let valid = false;
    items.forEach((item) => {
      if (typeof item.product.price === 'number' && Number.isFinite(item.product.price)) {
        total += item.product.price * item.quantity;
        valid = true;
      }
    });
    return { subtotal: total, hasValidPrices: valid };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      cartCount,
      subtotal,
      hasValidPrices,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [items, cartCount, subtotal, hasValidPrices, addToCart, updateQuantity, removeFromCart, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
