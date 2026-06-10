import { useEffect, useState, useRef } from "react";
import { useFavoritesStore } from "../store/favoritesStore";

export default function Header({ cartCount, onCartClick, onFavClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const prevCount = useRef(cartCount);
  const favoritesCount = useFavoritesStore((s) => s.favorites.length);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (cartCount > prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 400);
      prevCount.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCount.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e) => { if (e.key === "Escape") setMobileOpen(false); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [mobileOpen]);

  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      <div className="header-inner">
        <a href="#" className="header-brand" aria-label="Falcón Mensajería Femenina">
          <span className="brand-icon">🦅</span>
          <span>
            <span className="brand-name">FALCÓN</span>
            <span className="brand-sub">Mensajería Femenina</span>
          </span>
        </a>

        <nav className="header-nav" aria-label="Navegación principal">
          <a href="#productos" onClick={() => setMobileOpen(false)}>Tienda</a>
          <a href="#nosotros" onClick={() => setMobileOpen(false)}>Nosotras</a>
          <a href="#contacto" onClick={() => setMobileOpen(false)}>Contacto</a>
        </nav>

        <div className="header-actions">
          <button
            className="fav-btn-header"
            onClick={onFavClick}
            aria-label={`Favoritos, ${favoritesCount} productos`}
            data-tooltip="Favoritos"
          >
            <span className={`heart-icon ${favoritesCount > 0 ? "has-favs" : ""}`}>
              {favoritesCount > 0 ? "♥" : "♡"}
            </span>
            {favoritesCount > 0 && (
              <span className="fav-badge" aria-live="polite">{favoritesCount}</span>
            )}
          </button>

          <button
            className={`cart-btn ${bump ? "bump" : ""}`}
            onClick={onCartClick}
            aria-label={`Abrir carrito, ${cartCount} productos`}
            data-tooltip="Carrito"
          >
            <span className="cart-icon" aria-hidden="true">🛍️</span>
            {cartCount > 0 && (
              <span className="cart-badge" aria-live="polite">{cartCount}</span>
            )}
          </button>

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menú de navegación"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-dropdown" role="navigation" aria-label="Navegación móvil">
          <a href="#productos" onClick={() => setMobileOpen(false)}>🛍️ Tienda</a>
          <a href="#nosotros" onClick={() => setMobileOpen(false)}>🦅 Nosotras</a>
          <a href="#contacto" onClick={() => setMobileOpen(false)}>📬 Contacto</a>
        </div>
      )}
    </header>
  );
}
