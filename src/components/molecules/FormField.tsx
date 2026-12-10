import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Envoltorio accesible de campo de formulario con etiqueta visible y error por campo.
 */
export function FormField({
  id,
  label,
  required = false,
  error,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cx("space-y-2", className)}>
      <label
        htmlFor={id}
        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
      >
        {label}
        {required ? (
          <span className="ml-1 text-brand-navy" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
