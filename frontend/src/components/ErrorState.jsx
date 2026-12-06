export default function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="surface state-panel state-panel-error">
      <h2 className="font-semibold">Something went wrong</h2>
      <p className="text-sm text-red-700 mt-1">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="button mt-4">
          Try again
        </button>
      )}
    </div>
  );
}