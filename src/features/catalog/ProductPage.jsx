import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { products } from "../../data/products.js";
import { useCart } from "../cart/CartContext.jsx";
import QuantitySelector from "../../components/QuantitySelector.jsx";
import styles from "./ProductPage.module.css";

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

function ProductPage() {
  const { id } = useParams();
  const product = products.find((p) => p.id === Number(id));
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [failedImages, setFailedImages] = useState(() => new Set());
  const imageUrl = getProductImageUrl(product?.image);

  if (!product) {
    return (
      <p>
        Товар не найден. <Link to="/">Вернуться в каталог</Link>
      </p>
    );
  }

  return (
    <section className={styles.product}>
      <div className={styles.imagePlaceholder}>
        {imageUrl && !failedImages.has(product.image) && (
          <img
            className={styles.productImage}
            src={imageUrl}
            alt={product.name}
            onError={() =>
              setFailedImages((previous) => new Set(previous).add(product.image))
            }
          />
        )}
      </div>
      <div className={styles.info}>
        <h1 className={styles.name}>{product.name}</h1>
        <p className={styles.description}>{product.description}</p>
        <p className={styles.price}>{product.price} ₽</p>
        <QuantitySelector onChange={setQuantity} />
        <button
          className={styles.button}
          disabled={!product.inStock}
          onClick={() => addToCart(product, quantity)}
        >
          {product.inStock ? "В корзину" : "Нет в наличии"}
        </button>
        <Link to="/" className={styles.back}>
          ← Каталог
        </Link>
      </div>
    </section>
  );
}

export default ProductPage;
