import { useState } from "react";
import { products, partners } from "../data/products";
import ProductCard from "./ProductCard";

const SORT_OPTIONS = [
  { value: "default", label: "Predeterminado" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
  { value: "name-asc", label: "Nombre A-Z" },
  { value: "name-desc", label: "Nombre Z-A" },
];

export default function ProductsSection() {
  const [activePartner, setActivePartner] = useState("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = products
    .filter((p) => {
      const matchPartner = activePartner === "all" || p.partner === activePartner;
      const matchSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      return matchPartner && matchSearch;
    })
    .sort((a, b) => {
      switch (sort) {
        case "price-asc": return a.price - b.price;
        case "price-desc": return b.price - a.price;
        case "name-asc": return a.name.localeCompare(b.name);
        case "name-desc": return b.name.localeCompare(a.name);
        default: return 0;
      }
    });

  return (
    <section className="products-section" id="productos" aria-labelledby="products-title">
      <div className="nosotras" id="nosotros" aria-label="Quiénes somos">
        <div className="nosotras-inner">
          <span className="nosotras-badge">🦅 Mensajería Femenina</span>
          <h2>Aliados que confían en nosotras</h2>
          <p>
            Pide tus productos favoritos de los mejores locales de Bucaramanga.
            Falcón los entrega en tu puerta — rápido, seguro y con propósito.
          </p>
        </div>
      </div>

      <div className="products-controls">
        <div className="controls-row">
          <div className="search-wrapper">
            <span className="search-icon" aria-hidden="true">🔍</span>
            <input
              type="search"
              className="search-input"
              placeholder="Buscar productos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar productos"
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch("")} aria-label="Limpiar búsqueda">
                ✕
              </button>
            )}
          </div>

          <div className="controls-right">
            <div className="sort-wrapper">
              <span className="sort-icon" aria-hidden="true">⇅</span>
              <select
                className="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Ordenar productos"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <button
              className="filter-toggle-btn"
              onClick={() => setShowFilters((f) => !f)}
              aria-expanded={showFilters}
              aria-label="Filtrar por aliado"
            >
              🏷️ Filtros {showFilters ? "▲" : "▼"}
            </button>
          </div>
        </div>

        <div className={`partner-tabs-wrapper ${showFilters ? "open" : ""}`}>
          <div className="partner-tabs" role="tablist" aria-label="Filtrar por aliado">
            <button
              role="tab"
              aria-selected={activePartner === "all"}
              className={`partner-tab ${activePartner === "all" ? "active" : ""}`}
              onClick={() => setActivePartner("all")}
            >
              Todos
            </button>
            {partners.map((p) => (
              <button
                key={p.id}
                role="tab"
                aria-selected={activePartner === p.id}
                className={`partner-tab ${activePartner === p.id ? "active" : ""}`}
                style={activePartner === p.id ? { "--tab-color": p.color } : {}}
                onClick={() => setActivePartner(p.id)}
              >
                {p.emoji} {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="results-meta" aria-live="polite">
        <span className="results-count">{filtered.length} productos</span>
        {activePartner !== "all" && (
          <span className="results-filter-badge">
            {partners.find((p) => p.id === activePartner)?.emoji}{" "}
            {partners.find((p) => p.id === activePartner)?.name}
            <button onClick={() => setActivePartner("all")} aria-label="Quitar filtro">✕</button>
          </span>
        )}
        {search && (
          <span className="results-filter-badge">
            "{search}"
            <button onClick={() => setSearch("")} aria-label="Limpiar búsqueda">✕</button>
          </span>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state-enhanced" role="status">
          <div className="empty-icon" aria-hidden="true">🔍</div>
          <p>No encontramos "{search}" en {activePartner === "all" ? "ningún aliado" : partners.find(p => p.id === activePartner)?.name}.</p>
          <button
            className="empty-reset-btn"
            onClick={() => { setSearch(""); setActivePartner("all"); }}
          >
            Ver todos los productos
          </button>
        </div>
      ) : (
        <div className="products-grid" aria-label={`${filtered.length} productos`}>
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
