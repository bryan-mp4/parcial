import { useState } from "react";
import { useCartStore } from "../store/cartStore";
import { useFavoritesStore } from "../store/favoritesStore";
import { useNotificationStore } from "../store/notificationStore";
import { partners } from "../data/products";

export default function ProductCard({ product }) {
  const { addItem, items } = useCartStore();
  const { toggleFavorite, isFavorite } = useFavoritesStore();
  const { notify } = useNotificationStore();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const partner = partners.find((p) => p.id === product.partner);
  const inCart = items.find((i) => i.id === product.id);
  const fav = isFavorite(product.id);

  const handleAdd = () => {
    setAdding(true);
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      partner: partner?.name || product.partner,
    });
    notify(`${product.name} agregado al carrito`, "success", 2000);
    setTimeout(() => {
      setAdding(false);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }, 300);
  };

  const handleFav = () => {
    const wasAdded = toggleFavorite({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      partner: partner?.id || product.partner,
    });
    notify(
      wasAdded ? `${product.name} agregado a favoritos` : `${product.name} eliminado de favoritos`,
      "info",
      2000
    );
  };

  const formatPrice = (n) =>
    new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

  return (
    <article
      className={`product-card ${adding ? "adding" : ""}`}
      aria-label={product.name}
    >
      <button
        className={`fav-btn ${fav ? "active" : ""}`}
        onClick={handleFav}
        aria-label={fav ? "Quitar de favoritos" : "Agregar a favoritos"}
        data-tooltip={fav ? "Quitar de favoritos" : "Agregar a favoritos"}
      >
        <span className="heart-icon">{fav ? "♥" : "♡"}</span>
      </button>

      {product.tag && (
        <span className="product-tag" style={{ background: partner?.color }}>
          {product.tag}
        </span>
      )}

      <div className="product-img" aria-hidden="true">
        <span className="product-emoji">{product.image}</span>
        <span
          className="product-partner-badge"
          style={{ background: partner?.color + "22", color: partner?.color, border: `1px solid ${partner?.color}44` }}
        >
          {partner?.emoji} {partner?.name}
        </span>
      </div>

      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <span className="product-price">{formatPrice(product.price)}</span>

          <div className="product-actions">
            {inCart && (
              <span className="in-cart-badge" aria-live="polite">
                {inCart.qty} en carrito
              </span>
            )}
            <button
              className={`add-btn ${added ? "added" : ""}`}
              onClick={handleAdd}
              aria-label={`Agregar ${product.name} al carrito`}
              data-tooltip={inCart ? "Agregar otro" : "Agregar al carrito"}
            >
              {added ? "✓ Agregado" : adding ? "…" : "Agregar"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
