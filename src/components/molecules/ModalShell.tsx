"use client";

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from "motion/react";
import { cx } from "@/lib/cx";
import {
  acquireBodyScrollLock,
  registerModalLayer,
} from "@/lib/dom/modal-manager";
import { Icon } from "@/components/atoms/Icon";
import { ARCHITECTURAL_EASE, POP_SPRING } from "@/lib/motion/presets";

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  dialogKey?: string;
  variant?: "dialog" | "fullscreen" | "lightbox";
  onKeyDown?: (event: KeyboardEvent) => void;
  onExitComplete?: () => void;
  children: ReactNode;
  className?: string;
}

const subscribeNoop = () => () => {};

interface ModalBackdropProps {
  title: string;
  isFullscreen: boolean;
  isLightbox: boolean;
  reduceMotion: boolean | null;
  panelRef: RefObject<HTMLDivElement | null>;
  onBackdropClick: () => void;
  className?: string;
  children: ReactNode;
}

function ModalBackdrop({
  title,
  isFullscreen,
  isLightbox,
  reduceMotion,
  panelRef,
  onBackdropClick,
  className,
  children,
}: ModalBackdropProps) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      role={isPresent ? "dialog" : undefined}
      aria-modal={isPresent ? "true" : undefined}
      aria-hidden={!isPresent || undefined}
      aria-label={isPresent ? title : undefined}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: reduceMotion ? 0 : 0.18, ease: ARCHITECTURAL_EASE },
      }}
      transition={{ duration: reduceMotion ? 0 : 0.24, ease: ARCHITECTURAL_EASE }}
      className={cx(
        "fixed inset-0 z-[60] flex items-center justify-center backdrop-blur-[3px]",
        isLightbox ? "bg-ink/95 p-4 sm:p-8" : "bg-ink/75 p-0 sm:p-6",
        !isPresent && "pointer-events-none",
      )}
      onClick={(e) => {
        if (isPresent && e.target === e.currentTarget) onBackdropClick();
      }}
    >
      <motion.div
        ref={panelRef}
        tabIndex={-1}
        layoutScroll
        initial={
          reduceMotion
            ? { opacity: 1 }
            : isFullscreen
              ? { opacity: 0, y: 24 }
              : { opacity: 0, y: 18, scale: 0.93 }
        }
        animate={
          isFullscreen
            ? { opacity: 1, y: 0 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        exit={
          reduceMotion
            ? { opacity: 0 }
            : isFullscreen
              ? {
                  opacity: 0,
                  y: 16,
                  transition: { duration: 0.18, ease: ARCHITECTURAL_EASE },
                }
              : {
                  opacity: 0,
                  y: 12,
                  scale: 0.96,
                  transition: { duration: 0.18, ease: ARCHITECTURAL_EASE },
                }
        }
        transition={reduceMotion ? { duration: 0 } : POP_SPRING}
        style={{ transformOrigin: "center bottom" }}
        className={cx(
          "relative overflow-y-auto rounded-none focus:outline-none",
          isFullscreen && "h-full w-full max-w-none bg-canvas text-ink",
          isLightbox && "max-h-full w-full max-w-6xl bg-transparent",
          !isFullscreen &&
            !isLightbox &&
            "max-h-[90vh] w-full max-w-3xl bg-canvas p-6 text-ink sm:p-10",
          className,
        )}
      >
        {!isFullscreen ? (
          <motion.button
            type="button"
            onClick={() => {
              if (isPresent) onBackdropClick();
            }}
            whileHover={reduceMotion ? undefined : { rotate: 90 }}
            whileTap={reduceMotion ? undefined : { scale: 0.9 }}
            transition={{ duration: 0.2, ease: ARCHITECTURAL_EASE }}
            aria-label={`Cerrar ${title}`}
            className={cx(
              "absolute right-4 top-4 z-20 inline-flex h-11 w-11 items-center justify-center transition-colors cursor-pointer",
              isLightbox
                ? "bg-ink text-white hover:bg-brand-navy"
                : "bg-bone text-ink hover:bg-bone-hover",
            )}
          >
            <Icon name="close" className="h-5 w-5" />
          </motion.button>
        ) : null}
        {children}
      </motion.div>
    </motion.div>
  );
}

/**
 * Contenedor modal accesible renderizado en portal sobre `document.body` con
 * bloqueo de scroll por conteo de referencias, pila para `Escape`/foco en capas
 * anidadas y restauración segura del elemento disparador.
 */
export function ModalShell({
  open,
  onClose,
  title,
  dialogKey = "modal",
  variant = "dialog",
  onKeyDown,
  onExitComplete,
  children,
  className,
}: ModalShellProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const onKeyDownRef = useRef(onKeyDown);
  const reduceMotion = useReducedMotion();
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    onKeyDownRef.current = onKeyDown;
  }, [onKeyDown]);

  useEffect(() => {
    if (!open) return;

    triggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const releaseScrollLock = acquireBodyScrollLock();
    const layer = registerModalLayer();

    const rafId = window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length > 0) {
        focusables[0].focus({ preventScroll: true });
      } else {
        panel.focus({ preventScroll: true });
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!layer.isTop()) return;

      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab" && panelRef.current) {
        const list = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );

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
        return;
      }

      onKeyDownRef.current?.(event);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("keydown", handleKeyDown);
      layer.unregister();
      releaseScrollLock();

      const trigger = triggerRef.current;
      triggerRef.current = null;
      if (trigger && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!isClient) return null;

  const isFullscreen = variant === "fullscreen";
  const isLightbox = variant === "lightbox";

  return createPortal(
    <AnimatePresence onExitComplete={onExitComplete}>
      {open ? (
        <ModalBackdrop
          key={dialogKey}
          title={title}
          isFullscreen={isFullscreen}
          isLightbox={isLightbox}
          reduceMotion={reduceMotion}
          panelRef={panelRef}
          onBackdropClick={() => onCloseRef.current()}
          className={className}
        >
          {children}
        </ModalBackdrop>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
