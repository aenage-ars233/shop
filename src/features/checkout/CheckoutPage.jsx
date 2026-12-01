import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../cart/CartContext.jsx";
import { OrderForm } from "./OrderForm.jsx";
import styles from "./CheckoutPage.module.css";

function CheckoutPage() {
  const { items, promo, getSubtotal, getDelivery, getTotal, clearCart } = useCart();
  const [status, setStatus] = useState("idle");

  if (items.length === 0 && status !== "success") {
    return (
      <section className={styles.page}>
        <h1 className={styles.title}>Оформление заказа</h1>
        <p>
          Корзина пуста. <Link to="/">Перейти в каталог</Link>
        </p>
      </section>
    );
  }

  if (status === "success") {
    return (
      <section className={styles.page}>
        <h1 className={styles.title}>Заказ оформлен</h1>
        <p className={styles.success}>
          Спасибо! Ваш заказ оформлен.
        </p>
        <Link to="/" className={styles.backLink}>Вернуться в каталог</Link>
      </section>
    );
  }

  const subtotal = getSubtotal();
  const delivery = getDelivery();
  const total = getTotal();
  const discountAmount = subtotal + delivery - total;

  function handleOrderSubmit() {
    clearCart();
    setStatus("success");
  }

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Оформление заказа</h1>

      <div className={styles.layout}>
        <OrderForm onSubmit={handleOrderSubmit} />

        <aside className={styles.summary}>
          <h2 className={styles.summaryTitle}>Ваш заказ</h2>
          <ul className={styles.summaryList}>
            {items.map((item) => (
              <li key={item.id} className={styles.summaryItem}>
                <span>{item.name} &times; {item.quantity}</span>
                <span>{item.price * item.quantity} ₽</span>
              </li>
            ))}
          </ul>
          <div className={styles.summaryTotals}>
            <div className={styles.summaryRow}>
              <span>Подытог:</span>
              <span>{subtotal} ₽</span>
            </div>
            {discountAmount > 0 && (
              <div className={styles.summaryRow}>
                <span>Скидка ({promo.discount}%):</span>
                <span className={styles.discount}>-{discountAmount} ₽</span>
              </div>
            )}
            <div className={styles.summaryRow}>
              <span>Доставка:</span>
              <span>{delivery === 0 ? "Бесплатно" : `${delivery} ₽`}</span>
            </div>
            <div className={styles.summaryRowTotal}>
              <span>Итого:</span>
              <span>{total} ₽</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default CheckoutPage;
