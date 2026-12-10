import Image from "next/image";
import { cx } from "@/lib/cx";

interface LogoProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

/**
 * Renderiza el logotipo oficial de la firma sin deformar su proporción.
 */
export function Logo({ src, alt, className, priority = false }: LogoProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={166}
      height={127}
      priority={priority}
      className={cx("h-10 w-auto object-contain sm:h-12", className)}
    />
  );
}
