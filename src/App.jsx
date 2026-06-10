import { useState, useEffect } from "react";
import { useCartStore } from "./store/cartStore";
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import ProductsSection from "./components/ProductsSection";
import CartDrawer from "./components/CartDrawer";
import FavoritesDrawer from "./components/FavoritesDrawer";
import Notification from "./components/Notification";
import "./App.css";

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [favOpen, setFavOpen] = useState(false);
  const { totalItems } = useCartStore();

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setCartOpen(false);
        setFavOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const closeAll = () => {
    setCartOpen(false);
    setFavOpen(false);
  };

  const drawerOpen = cartOpen || favOpen;

  return (
    <div className="app">
      <Header
        cartCount={totalItems()}
        onCartClick={() => { setFavOpen(false); setCartOpen(true); }}
        onFavClick={() => { setCartOpen(false); setFavOpen(true); }}
      />

      <main>
        <HeroSection />
        <ProductsSection />
      </main>

      {drawerOpen && (
        <div
          className="cart-overlay"
          onClick={closeAll}
          aria-hidden="true"
        />
      )}

      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <FavoritesDrawer isOpen={favOpen} onClose={() => setFavOpen(false)} />
      <Notification />

      <footer className="site-footer" id="contacto">
        <div className="footer-inner">
          <span className="footer-logo">
            <span className="logo-f">F</span>ALCÓN
          </span>
          <p>📬 Mensajería Femenina · Bucaramanga, Floridablanca, Girón, Piedecuesta</p>
          <p className="footer-tagline">No solo entregamos paquetes… entregamos futuro.</p>
          <div className="footer-contact">
            <a href="https://wa.me/573054058984" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              📱 +57 305 405 8984
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
