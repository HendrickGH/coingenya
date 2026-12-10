import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

interface ContainerProps {
  children: ReactNode;
  className?: string;
  wide?: boolean;
}

/**
 * Contenedor horizontal uniforme que garantiza bordes alineados entre secciones.
 */
export function Container({
  children,
  className,
  wide = false,
}: ContainerProps) {
  return (
    <div
      className={cx(
        "mx-auto w-full px-5 sm:px-8 lg:px-10",
        wide ? "max-w-[1600px]" : "max-w-7xl",
        className,
      )}
    >
      {children}
    </div>
  );
}
