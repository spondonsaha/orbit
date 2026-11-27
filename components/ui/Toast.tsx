"use client";

export function Toast({
  message,
  onRetry,
  onDismiss,
}: {
  message: string | null;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  if (!message) return null;
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed bottom-5 right-5 z-[70] flex max-w-sm items-start gap-3 rounded-card border border-divider bg-white p-4 shadow-xl"
    >
      <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden="true" />
      <div>
        <p className="text-sm font-medium text-navy">Appointment not sent</p>
        <p className="mt-1 text-sm text-body-gray">{message}</p>
        <div className="mt-3 flex gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="min-h-11 text-sm font-medium text-navy underline underline-offset-4"
            >
              Try again
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="min-h-11 text-sm text-body-gray underline underline-offset-4"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
