import { create } from "zustand";

let nextId = 0;

export const useNotificationStore = create((set, get) => ({
  notifications: [],

  notify: (message, type = "success", duration = 3000) => {
    const id = ++nextId;
    set({ notifications: [...get().notifications, { id, message, type }] });
    setTimeout(() => {
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      }));
    }, duration);
  },

  dismiss: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },
}));
