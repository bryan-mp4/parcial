import { useEffect, useState } from "react";

const slides = [
  { emoji: "🦅", headline: "Entregas que empoderan", sub: "Cada pedido le da trabajo a una mujer bumanguesa" },
  { emoji: "⚡", headline: "Rápido, confiable, con propósito", sub: "Bucaramanga · Floridablanca · Girón · Piedecuesta" },
  { emoji: "💪", headline: "No solo entregamos paquetes", sub: "Entregamos futuro" },
];

export default function HeroSection() {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx((i) => (i + 1) % slides.length);
        setVisible(true);
      }, 400);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const slide = slides[idx];

  return (
    <section className="hero" id="inicio" aria-label="Bienvenida">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-blur-1" />
        <div className="hero-blur-2" />
        <div className="hero-pattern" />
      </div>

      <div className={`hero-content ${visible ? "fade-in" : "fade-out"}`}>
        <div className="hero-emoji" aria-hidden="true">{slide.emoji}</div>
        <h1 className="hero-headline">{slide.headline}</h1>
        <p className="hero-sub">{slide.sub}</p>
      </div>

      <div className="hero-pills" aria-hidden="true">
        <span className="pill pill-pink" data-tooltip="Servicio exprés">🏍️ Express</span>
        <span className="pill pill-green" data-tooltip="Paga al recibir">✅ Contraentrega</span>
        <span className="pill pill-pink" data-tooltip="Rastrea tu pedido">📦 Seguimiento en vivo</span>
        <span className="pill pill-green" data-tooltip="Solo mujeres repartidoras">👩 100% Femenino</span>
      </div>

      <a href="#productos" className="hero-cta">
        Ver tienda de aliados
        <span className="cta-arrow" aria-hidden="true">→</span>
      </a>

      <div className="hero-scroll-indicator" aria-hidden="true">
        <div className="scroll-dot" />
      </div>
    </section>
  );
}
