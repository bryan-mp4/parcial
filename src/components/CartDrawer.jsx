import { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useCartStore } from "../store/cartStore";
import { useNotificationStore } from "../store/notificationStore";
import Modal from "./Modal";

function CartItem({ item, onQtyChange, onRemove, isDragging }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  const formatPrice = (n) =>
    new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`cart-item ${item.optimistic ? "optimistic" : ""}`}
      aria-label={item.name}
    >
      <button
        className="drag-handle"
        {...attributes}
        {...listeners}
        aria-label="Arrastrar para reordenar"
        title="Arrastrar"
      >
        ⠿
      </button>

      <div className="cart-item-img" aria-hidden="true">{item.image}</div>

      <div className="cart-item-info">
        <p className="cart-item-name">{item.name}</p>
        <p className="cart-item-partner">{item.partner}</p>
        {item.optimistic && <span className="optimistic-badge">Confirmando…</span>}
      </div>

      <div className="cart-item-controls">
        <div className="qty-controls">
          <button
            className="qty-btn"
            onClick={() => onQtyChange(item.id, -1)}
            aria-label={`Quitar uno de ${item.name}`}
          >
            −
          </button>
          <span className="qty-value" aria-live="polite">{item.qty}</span>
          <button
            className="qty-btn"
            onClick={() => onQtyChange(item.id, 1)}
            aria-label={`Agregar uno más de ${item.name}`}
          >
            +
          </button>
        </div>
        <p className="cart-item-price">{formatPrice(item.price * item.qty)}</p>
        <button
          className="remove-btn"
          onClick={() => {
            onRemove(item.id);
          }}
          aria-label={`Eliminar ${item.name}`}
          data-tooltip="Eliminar"
        >
          🗑
        </button>
      </div>
    </li>
  );
}

export default function CartDrawer({ isOpen, onClose }) {
  const { items, updateQty, removeItem, reorderItems, subtotal, deliveryFee, total, clearCart } = useCartStore();
  const { notify } = useNotificationStore();
  const [activeId, setActiveId] = useState(null);
  const [ordered, setOrdered] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const formatPrice = (n) =>
    new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

  const handleDragStart = ({ active }) => setActiveId(active.id);

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null);
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    const newItems = arrayMove(items, oldIndex, newIndex);
    reorderItems(newItems);
    setOrdered(true);
    notify("Orden actualizada", "info", 1500);
    setTimeout(() => setOrdered(false), 1200);
  };

  const handleRemove = (id) => {
    const item = items.find((i) => i.id === id);
    removeItem(id);
    notify(`${item?.name || "Producto"} eliminado del carrito`, "info", 2000);
  };

  const handleClear = () => {
    clearCart();
    setConfirmClear(false);
    notify("Carrito vaciado", "info", 2000);
  };

  const activeItem = items.find((i) => i.id === activeId);

  return (
    <>
      <aside
        className={`cart-drawer ${isOpen ? "open" : ""}`}
        aria-modal="true"
        role="dialog"
        aria-label="Tu carrito de compras"
      >
        <div className="drawer-header">
          <h2>
            🛍️ Tu pedido
            {items.length > 0 && (
              <span className="drawer-count" aria-live="polite">
                {items.reduce((s, i) => s + i.qty, 0)} ítems
              </span>
            )}
          </h2>
          <button className="drawer-close" onClick={onClose} aria-label="Cerrar carrito">✕</button>
        </div>

        {items.length === 0 ? (
          <div className="drawer-empty">
            <span aria-hidden="true">🛍️</span>
            <p>Tu carrito está vacío</p>
            <p style={{ fontSize: ".82rem", color: "var(--text-muted)" }}>
              Agrega productos desde la tienda
            </p>
            <button onClick={onClose}>Ver productos</button>
          </div>
        ) : (
          <>
            {ordered && (
              <div className="reorder-toast" role="status" aria-live="polite">
                ✅ Orden actualizada
              </div>
            )}

            <p className="drag-hint" aria-hidden="true">⠿ Arrastrá para reordenar</p>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                <ul className="cart-list">
                  {items.map((item) => (
                    <CartItem
                      key={item.id}
                      item={item}
                      onQtyChange={updateQty}
                      onRemove={handleRemove}
                      isDragging={activeId === item.id}
                    />
                  ))}
                </ul>
              </SortableContext>

              <DragOverlay>
                {activeItem && (
                  <div className="drag-ghost">
                    <span>{activeItem.image}</span> {activeItem.name}
                  </div>
                )}
              </DragOverlay>
            </DndContext>

            <div className="drawer-totals" aria-label="Resumen del pedido">
              <div className="totals-row">
                <span>Subtotal</span>
                <span aria-live="polite">{formatPrice(subtotal())}</span>
              </div>
              <div className="totals-row">
                <span>Domicilio Falcón</span>
                <span>{formatPrice(deliveryFee())}</span>
              </div>
              <div className="totals-row total-row">
                <span>Total</span>
                <span aria-live="polite">{formatPrice(total())}</span>
              </div>
            </div>

            <div className="drawer-cta">
              <button
                className="checkout-btn"
                onClick={() => {
                  const msg = `Hola Falcón 🦅 Quiero hacer un pedido:\n\n${items.map(i => `${i.qty}x ${i.name} (${i.partner})`).join("\n")}\n\nTotal: ${formatPrice(total())}`;
                  window.open(`https://wa.me/573054058984?text=${encodeURIComponent(msg)}`, "_blank");
                }}
              >
                Pedir por WhatsApp 💬
              </button>
              <button className="clear-btn" onClick={() => setConfirmClear(true)}>
                Vaciar carrito
              </button>
            </div>
          </>
        )}
      </aside>

      <Modal isOpen={confirmClear} onClose={() => setConfirmClear(false)} title="Vaciar carrito">
        <p style={{ marginBottom: "1.25rem", color: "var(--text-muted)" }}>
          ¿Estás segura de que querés vaciar el carrito? Todos los productos serán eliminados.
        </p>
        <div style={{ display: "flex", gap: ".75rem", justifyContent: "flex-end" }}>
          <button
            className="add-btn"
            onClick={() => setConfirmClear(false)}
            style={{ background: "var(--surface-3)", color: "var(--text)" }}
          >
            Cancelar
          </button>
          <button className="checkout-btn" onClick={handleClear} style={{ padding: ".5rem 1.4rem" }}>
            Vaciar
          </button>
        </div>
      </Modal>
    </>
  );
}
