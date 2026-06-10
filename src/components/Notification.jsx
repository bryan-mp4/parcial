import { useNotificationStore } from "../store/notificationStore";

export default function Notification() {
  const { notifications, dismiss } = useNotificationStore();

  if (notifications.length === 0) return null;

  const icons = { success: "✅", error: "❌", info: "ℹ️" };

  return (
    <div className="notification-container">
      {notifications.map((n) => (
        <div key={n.id} className={`notification ${n.type}`} role="alert">
          <span>{icons[n.type] || "ℹ️"}</span>
          <span>{n.message}</span>
          <button className="notif-dismiss" onClick={() => dismiss(n.id)} aria-label="Cerrar">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
