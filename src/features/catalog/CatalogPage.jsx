import { useState, useMemo, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { products as staticProducts } from "../../data/products.js";
import { useCart } from "../cart/CartContext.jsx";
import { useProducts } from "../../hooks/useProducts.js";
import { calcDiscountPrice } from "../../utils/price.js";
import { filterProducts } from "../../utils/filters.js";
import CatalogFilters from "./CatalogFilters.jsx";
import CatalogSkeleton from "../../components/CatalogSkeleton.jsx";
import styles from "./CatalogPage.module.css";

const PRODUCT_IMAGE_URLS = import.meta.glob("../../assets/images/**/*", {
  eager: true,
  import: "default",
  query: "?url",
});

function getProductImageUrl(imagePath) {
  if (typeof imagePath !== "string" || imagePath.length === 0) return null;

  const imageKey = `../../${imagePath.replace(/^\/+/, "")}`;
  return PRODUCT_IMAGE_URLS[imageKey] ?? null;
}

function parseFiltersFromParams(params) {
  const filters = {};
  const min = params.get("minPrice");
  const max = params.get("maxPrice");
  const cats = params.get("categories");
  if (min) filters.minPrice = Number(min);
  if (max) filters.maxPrice = Number(max);
  if (cats) filters.categories = cats.split(",");
  return filters;
}

function filtersToParams(filters) {
  const params = {};
  if (filters.minPrice !== undefined) params.minPrice = String(filters.minPrice);
  if (filters.maxPrice !== undefined) params.maxPrice = String(filters.maxPrice);
  if (filters.categories && filters.categories.length > 0) {
    params.categories = filters.categories.join(",");
  }
  return params;
}

function highlightMatches(text, query) {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) return text;

  const escapedQuery = normalizedQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const expression = new RegExp(escapedQuery, "gi");
  const parts = [];
  let lastIndex = 0;

  for (const match of text.matchAll(expression)) {
    const matchIndex = match.index;
    if (matchIndex > lastIndex) {
      parts.push(text.slice(lastIndex, matchIndex));
    }
    parts.push(
      <mark key={matchIndex} className={styles.highlight}>
        {match[0]}
      </mark>,
    );
    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function CatalogPage({ searchQuery = "" }) {
  const { addToCart } = useCart();
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [failedImages, setFailedImages] = useState(() => new Set());
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, status, error, retry } = useProducts();

  useEffect(() => {
    const timeoutId = setTimeout(
      () => setDebouncedSearchQuery(searchQuery),
      500,
    );

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const filters = parseFiltersFromParams(searchParams);

  const categories = useMemo(
    () => [...new Set(staticProducts.map((p) => p.category))],
    [],
  );

  function handleFiltersChange(next) {
    setSearchParams(filtersToParams(next));
  }

  let visibleProducts = filterProducts(products, filters);
  if (onlyInStock) {
    visibleProducts = visibleProducts.filter((p) => p.inStock);
  }
  const normalizedSearchQuery = debouncedSearchQuery.trim().toLowerCase();
  if (normalizedSearchQuery) {
    visibleProducts = visibleProducts.filter((product) =>
      product.name.toLowerCase().includes(normalizedSearchQuery),
    );
  }

  return (
    <section>
      <h1 className={styles.title}>Каталог</h1>

      {status === "loading" && (
        <CatalogSkeleton />
      )}

      {status === "retrying" && (
        <>
          <CatalogSkeleton />
          <p className={styles.statusMessage}>Повторяем запрос...</p>
        </>
      )}

      {status === "fallback" && (
        <p className={styles.fallbackNotice}>
          Показаны данные из кеша — API временно недоступен.
        </p>
      )}

      {status === "failed" && (
        <div className={styles.errorBlock}>
          <p>Не удалось загрузить каталог. {error?.message}</p>
          <button className={styles.resetButton} onClick={retry}>
            Попробовать снова
          </button>
        </div>
      )}

      {(status === "success" || status === "fallback") && (
        <>
          <CatalogFilters
            filters={filters}
            categories={categories}
            onChange={handleFiltersChange}
            resultCount={visibleProducts.length}
          />
          <label className={styles.filter}>
            <input
              type="checkbox"
              checked={onlyInStock}
              onChange={(e) => setOnlyInStock(e.target.checked)}
            />
            Только в наличии
          </label>
          {visibleProducts.length === 0 ? (
            <div className={styles.empty}>
              <p>
                {normalizedSearchQuery
                  ? "По вашему запросу ничего не найдено"
                  : "Товары не найдены"}
              </p>
              {!normalizedSearchQuery && (
                <button
                  className={styles.resetButton}
                  onClick={() => {
                    setSearchParams({});
                    setOnlyInStock(false);
                  }}
                >
                  Сбросить фильтры
                </button>
              )}
            </div>
          ) : (
            <div className={styles.grid}>
              {visibleProducts.map((product) => {
                const discountedPrice =
                  product.discount > 0
                    ? calcDiscountPrice(product.price, product.discount)
                    : null;
                const imageUrl = getProductImageUrl(product.image);

                return (
                  <article key={product.id} className={styles.card}>
                    <div className={styles.imagePlaceholder}>
                      {imageUrl && !failedImages.has(product.image) && (
                        <img
                          className={styles.productImage}
                          src={imageUrl}
                          alt={product.name}
                          onError={() =>
                            setFailedImages((previous) =>
                              new Set(previous).add(product.image),
                            )
                          }
                        />
                      )}
                    </div>
                    <h2 className={styles.name}>
                      <Link to={`/product/${product.id}`}>
                        {highlightMatches(product.name, debouncedSearchQuery)}
                      </Link>
                    </h2>
                    {discountedPrice !== null ? (
                      <div className={styles.priceRow}>
                        <span className={styles.priceOld}>{product.price} ₽</span>
                        <span className={styles.price}>{discountedPrice} ₽</span>
                        <span className={styles.badge}>-{product.discount}%</span>
                      </div>
                    ) : (
                      <p className={styles.price}>{product.price} ₽</p>
                    )}
                    <button
                      className={styles.button}
                      disabled={!product.inStock}
                      onClick={() => addToCart(product)}
                    >
                      {product.inStock ? "В корзину" : "Нет в наличии"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default CatalogPage;
