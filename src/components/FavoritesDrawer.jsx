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
import { useFavoritesStore } from "../store/favoritesStore";
import { useNotificationStore } from "../store/notificationStore";
import { partners } from "../data/products";

function FavItem({ item, onRemove, isDragging }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  const partner = partners.find((p) => p.id === item.partner);

  return (
    <li ref={setNodeRef} style={style} className="fav-item">
      <button
        className="drag-handle"
        {...attributes}
        {...listeners}
        aria-label="Arrastrar para reordenar"
        title="Arrastrar"
      >
        ⠿
      </button>
      <span className="fav-item-img">{item.image}</span>
      <div className="fav-item-info">
        <p className="fav-item-name">{item.name}</p>
        <p className="fav-item-partner">{partner?.emoji} {partner?.name || item.partner}</p>
      </div>
      <button
        className="fav-remove-btn"
        onClick={() => onRemove(item.id)}
        aria-label={`Quitar ${item.name} de favoritos`}
        title="Quitar de favoritos"
      >
        ♥
      </button>
    </li>
  );
}

export default function FavoritesDrawer({ isOpen, onClose }) {
  const { favorites, removeFavorite, reorderFavorites, favoritesCount } = useFavoritesStore();
  const { notify } = useNotificationStore();
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragStart = ({ active }) => setActiveId(active.id);

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null);
    if (!over || active.id === over.id) return;
    const oldIndex = favorites.findIndex((i) => i.id === active.id);
    const newIndex = favorites.findIndex((i) => i.id === over.id);
    const newItems = arrayMove(favorites, oldIndex, newIndex);
    reorderFavorites(newItems);
    notify("Favoritos reordenados", "info", 1500);
  };

  const activeItem = favorites.find((i) => i.id === activeId);

  const handleRemove = (id) => {
    const item = favorites.find((f) => f.id === id);
    removeFavorite(id);
    notify(`${item?.name || "Producto"} eliminado de favoritos`, "info", 2000);
  };

  return (
    <aside
      className={`fav-drawer ${isOpen ? "open" : ""}`}
      aria-modal="true"
      role="dialog"
      aria-label="Tus favoritos"
    >
      <div className="drawer-header">
        <h2>
          ♥ Favoritos
          {favoritesCount() > 0 && (
            <span className="drawer-count">{favoritesCount()} items</span>
          )}
        </h2>
        <button className="drawer-close" onClick={onClose} aria-label="Cerrar favoritos">✕</button>
      </div>

      {favorites.length === 0 ? (
        <div className="drawer-empty">
          <span aria-hidden="true">♥</span>
          <p>No tienes favoritos aún</p>
          <p style={{ fontSize: ".82rem", color: "var(--text-muted)" }}>
            Haz clic en el ♡ de cada producto para guardarlo aquí
          </p>
          <button onClick={onClose}>Explorar productos</button>
        </div>
      ) : (
        <>
          <p className="drag-hint">⠿ Arrastrá para reordenar favoritos</p>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={favorites.map((f) => f.id)} strategy={verticalListSortingStrategy}>
              <ul className="cart-list">
                {favorites.map((item) => (
                  <FavItem
                    key={item.id}
                    item={item}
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
        </>
      )}
    </aside>
  );
}
