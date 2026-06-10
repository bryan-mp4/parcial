import { create } from "zustand";

export const useFavoritesStore = create((set, get) => ({
  favorites: [],

  toggleFavorite: (product) => {
    const exists = get().favorites.some((f) => f.id === product.id);
    if (exists) {
      set({ favorites: get().favorites.filter((f) => f.id !== product.id) });
      return false;
    } else {
      set({
        favorites: [
          ...get().favorites,
          { ...product, addedAt: Date.now() },
        ],
      });
      return true;
    }
  },

  isFavorite: (id) => get().favorites.some((f) => f.id === id),

  removeFavorite: (id) => {
    set({ favorites: get().favorites.filter((f) => f.id !== id) });
  },

  reorderFavorites: (newOrder) => set({ favorites: newOrder }),

  favoritesCount: () => get().favorites.length,
}));
