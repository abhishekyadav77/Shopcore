export default function EmptyState({ title, message, action }) {
  return (
    <div className="surface state-panel">
      <h2 className="section-title">{title}</h2>
      {message && <p className="text-sm text-gray-600 mt-2">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}