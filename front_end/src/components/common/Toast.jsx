export default function Toast({ message, type = 'info', onClose }) {
  if (!message) return null;
  const styles = {
    success: 'bg-emerald-600 text-white',
    error: 'bg-red-600 text-white',
    info: 'bg-navy text-white',
  };
  return (
    <div className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-lg shadow-lg flex items-center gap-3 ${styles[type] || styles.info}`}>
      <span className="text-sm font-medium">{message}</span>
      {onClose && (
        <button onClick={onClose} className="text-xs underline">
          Dismiss
        </button>
      )}
    </div>
  );
}
