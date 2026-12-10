import { cx } from "@/lib/cx";

interface RuleProps {
  tone?: "light" | "dark";
  className?: string;
}

/**
 * Separador lineal sutil para tablas técnicas o pies de sección.
 */
export function Rule({ tone = "light", className }: RuleProps) {
  return (
    <hr
      className={cx(
        "h-px w-full border-0",
        tone === "dark" ? "bg-white/15" : "bg-bone-line",
        className,
      )}
    />
  );
}
