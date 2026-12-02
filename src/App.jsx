import { useEffect, useRef, useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import CatalogPage from "./features/catalog/CatalogPage.jsx";
import ProductPage from "./features/catalog/ProductPage.jsx";
import CartPage from "./features/cart/CartPage.jsx";
import CheckoutPage from "./features/checkout/CheckoutPage.jsx";
import { CartProvider, useCart } from "./features/cart/CartContext.jsx";
import styles from "./App.module.css";

const SEARCH_HISTORY_KEY = "searchHistory";
const SEARCH_HISTORY_LIMIT = 5;

function loadSearchHistory() {
  try {
    const savedHistory = localStorage.getItem(SEARCH_HISTORY_KEY);
    const history = savedHistory ? JSON.parse(savedHistory) : [];
    return Array.isArray(history)
      ? history.filter((query) => typeof query === "string").slice(-SEARCH_HISTORY_LIMIT)
      : [];
  } catch {
    return [];
  }
}

function App() {
  const { pathname } = useLocation();

  return (
    <CartProvider>
      <AppContent key={pathname} />
    </CartProvider>
  );
}

function AppContent() {
  const { items } = useCart();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [searchHistory, setSearchHistory] = useState(loadSearchHistory);
  const searchHistoryRef = useRef(searchHistory);
  const [showSearchHistory, setShowSearchHistory] = useState(false);
  const cartCount = items.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    const timeoutId = setTimeout(
      () => setDebouncedSearchQuery(searchQuery),
      500,
    );

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    const query = debouncedSearchQuery.trim();
    if (!query) return;

    const nextHistory = [
      ...searchHistoryRef.current.filter((item) => item !== query),
      query,
    ].slice(-SEARCH_HISTORY_LIMIT);
    searchHistoryRef.current = nextHistory;
    setSearchHistory(nextHistory);
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(nextHistory));
  }, [debouncedSearchQuery]);

  return (
    <>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          HTML Academy Shop
        </Link>
        <div className={styles.searchContainer}>
          <input
            className={styles.search}
            type="search"
            placeholder="Поиск по каталогу"
            aria-label="Поиск по каталогу"
            aria-controls="search-history"
            aria-expanded={showSearchHistory && searchHistory.length > 0}
            value={searchQuery}
            onFocus={() => setShowSearchHistory(true)}
            onBlur={() => setShowSearchHistory(false)}
            onChange={(event) => {
              setSearchQuery(event.target.value);
              setShowSearchHistory(true);
            }}
          />
          {showSearchHistory && searchHistory.length > 0 && (
            <ul
              className={styles.searchHistory}
              id="search-history"
              aria-label="Последние поисковые запросы"
              role="listbox"
            >
              {searchHistory.slice().reverse().map((query) => (
                <li key={query} role="presentation">
                  <button
                    className={styles.searchHistoryItem}
                    type="button"
                    role="option"
                    aria-selected="false"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      setSearchQuery(query);
                      setShowSearchHistory(false);
                    }}
                  >
                    {query}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav className={styles.nav}>
          <Link to="/">Каталог</Link>
          <Link to="/cart">
            Корзина
            {cartCount > 0 && (
              <span
                className={styles.cartCount}
                aria-label={`Товаров в корзине: ${cartCount}`}
                aria-live="polite"
              >
                {cartCount}
              </span>
            )}
          </Link>
        </nav>
      </header>
      <main className={styles.main}>
        <Routes>
          <Route
            path="/"
            element={<CatalogPage searchQuery={searchQuery} />}
          />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
