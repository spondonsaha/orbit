import { clsx } from "clsx";
import type { ReactNode } from "react";

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  required = false,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode | ((props: { describedBy?: string }) => ReactNode);
  className?: string;
}) {
  const describedBy = [error ? `${htmlFor}-error` : "", hint ? `${htmlFor}-hint` : ""]
    .filter(Boolean)
    .join(" ") || undefined;
  return (
    <div className={clsx("flex flex-col gap-2", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-navy">
        {label}
        {required && (
          <span className="ml-1 text-gold" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {typeof children === "function" ? children({ describedBy }) : children}
      {hint && !error && (
        <p id={`${htmlFor}-hint`} className="text-xs text-body-gray">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClasses =
  "h-12 w-full rounded-button border border-divider bg-white px-3 text-base text-navy placeholder:text-body-gray/70 focus-visible:border-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 aria-[invalid=true]:border-red-600";
