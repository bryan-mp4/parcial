// src/store/cartStore.js
import { create } from "zustand";

export const useCartStore = create((set, get) => ({
  items: [], // { id, name, price, qty, image, partner, optimistic? }

  addItem: (product) => {
    // UI optimista: se agrega inmediatamente al estado
    set((state) => {
      const existing = state.items.find((i) => i.id === product.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === product.id ? { ...i, qty: i.qty + 1, optimistic: true } : i
          ),
        };
      }
      return {
        items: [...state.items, { ...product, qty: 1, optimistic: true }],
      };
    });

    // Simula confirmación del servidor (500ms) → remueve flag optimista
    setTimeout(() => {
      set((state) => ({
        items: state.items.map((i) =>
          i.id === product.id ? { ...i, optimistic: false } : i
        ),
      }));
    }, 500);
  },

  removeItem: (id) => {
    set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
  },

  updateQty: (id, delta) => {
    set((state) => ({
      items: state.items
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    }));
  },

  reorderItems: (newItems) => {
    set({ items: newItems });
  },

  clearCart: () => set({ items: [] }),

  // Sincronización: total de ítems reflejado en header, drawer y badge
  totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),

  subtotal: () =>
    get().items.reduce((sum, i) => sum + i.price * i.qty, 0),

  deliveryFee: () => 5000,

  total: () => {
    const s = get().subtotal();
    return s > 0 ? s + get().deliveryFee() : 0;
  },
}));