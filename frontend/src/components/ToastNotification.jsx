const ToastNotification = ({ toast, onClose }) => {
  if (!toast) {
    return null;
  }

  const toneClasses =
    toast.type === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800 shadow-emerald-100/80"
      : "border-red-200 bg-red-50 text-red-800 shadow-red-100/80";

  const iconClasses =
    toast.type === "success"
      ? "bg-emerald-500 text-white"
      : "bg-red-500 text-white";

  return (
    <div
      className={`animate-slide-up rounded-2xl border px-4 py-3 shadow-lg ${toneClasses}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClasses}`}>
          {toast.type === "success" ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m5 13 4 4L19 7" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 8v5" />
              <path d="M12 16h.01" />
              <path d="M10.3 4.9 2.9 18a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.9a2 2 0 0 0-3.4 0Z" />
            </svg>
          )}
        </div>

        <div className="flex-1">
          <p className="text-sm font-semibold">
            {toast.type === "success" ? "Action completed" : "Something needs attention"}
          </p>
          <p className="text-sm opacity-90">{toast.message}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-current/70 transition hover:bg-white/50 hover:text-current"
          aria-label="Dismiss notification"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12" />
            <path d="M18 6 6 18" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ToastNotification;
