"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/atoms/Icon";

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  variant?: "dialog" | "fullscreen" | "lightbox";
  children: ReactNode;
  className?: string;
}

/**
 * Contenedor modal accesible con bloqueo de scroll, foco atrapado, cierre por
 * `Escape` y restauración de foco al disparador original.
 */
export function ModalShell({
  open,
  onClose,
  title,
  variant = "dialog",
  children,
  className,
}: ModalShellProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;

    triggerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const panel = panelRef.current;
    const focusables = panel?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab" && panel) {
        const list = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => !el.hasAttribute("disabled"));

        if (list.length === 0) return;
        const first = list[0];
        const last = list[list.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      triggerRef.current?.focus();
    };
  }, [open, onClose]);

  const isFullscreen = variant === "fullscreen";
  const isLightbox = variant === "lightbox";

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
          className={cx(
            "fixed inset-0 z-50 flex items-center justify-center",
            isLightbox ? "bg-ink/95 p-4 sm:p-8" : "bg-ink/75 p-0 sm:p-6",
          )}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            initial={
              reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
            className={cx(
              "relative overflow-y-auto rounded-none",
              isFullscreen && "h-full w-full max-w-none bg-canvas text-ink",
              isLightbox && "max-h-full w-full max-w-6xl bg-transparent",
              !isFullscreen &&
                !isLightbox &&
                "max-h-[90vh] w-full max-w-3xl bg-canvas p-6 text-ink sm:p-10",
              className,
            )}
          >
            {!isFullscreen ? (
              <button
                type="button"
                onClick={onClose}
                aria-label={`Cerrar ${title}`}
                className={cx(
                  "absolute right-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center transition-colors cursor-pointer",
                  isLightbox
                    ? "bg-ink text-white hover:bg-brand-navy"
                    : "bg-bone text-ink hover:bg-bone-hover",
                )}
              >
                <Icon name="close" className="h-5 w-5" />
              </button>
            ) : null}
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
