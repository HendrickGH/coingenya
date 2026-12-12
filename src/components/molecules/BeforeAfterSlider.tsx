"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/atoms/Icon";
import { Photo, type PhotoAspect } from "@/components/atoms/Photo";
import { ARCHITECTURAL_EASE } from "@/lib/motion/presets";
import type { MediaAsset } from "@/types/content";

export interface BeforeAfterSliderProps {
  before: MediaAsset;
  after: MediaAsset;
  beforeLabel?: string;
  afterLabel?: string;
  aspect?: PhotoAspect;
  sizes: string;
  onInspect?: () => void;
  className?: string;
}

/**
 * Comparador interactivo arrastrable (`Before / after slider`) con fotografía
 * limpia sin textos encima y barra inferior de control arquitectónico.
 */
export function BeforeAfterSlider({
  before,
  after,
  beforeLabel = "Previsualización 3D",
  afterLabel = "Obra ejecutada",
  aspect = "4/3",
  sizes,
  onInspect,
  className,
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { once: true, amount: "some" });
  const prefersReducedMotion = useReducedMotion();
  const hasInteracted = useRef(false);
  const teaserAnimRef = useRef<{ stop: () => void } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [ariaPercent, setAriaPercent] = useState(52);

  const percent = useMotionValue(52);
  const clipPath = useTransform(percent, (v) => `inset(0 ${100 - v}% 0 0)`);
  const leftPercent = useTransform(percent, (v) => `${v}%`);

  useEffect(() => {
    if (!inView || prefersReducedMotion || hasInteracted.current) return;

    const c1 = animate(percent, 30, {
      duration: 0.72,
      delay: 0.2,
      ease: ARCHITECTURAL_EASE,
      onComplete: () => {
        if (hasInteracted.current) return;
        const c2 = animate(percent, 52, {
          duration: 0.78,
          ease: ARCHITECTURAL_EASE,
        });
        teaserAnimRef.current = c2;
      },
    });
    teaserAnimRef.current = c1;

    return () => {
      teaserAnimRef.current?.stop();
    };
  }, [inView, percent, prefersReducedMotion]);

  const stopTeaser = () => {
    hasInteracted.current = true;
    teaserAnimRef.current?.stop();
  };

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(94, Math.max(6, raw));
    percent.set(clamped);
    return Math.round(clamped);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    stopTeaser();
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    const val = updateFromClientX(e.clientX);
    if (val !== undefined) setAriaPercent(val);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setDragging(false);
    setAriaPercent(Math.round(percent.get()));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stopTeaser();
      const next = Math.max(6, Math.round(percent.get() - 5));
      percent.set(next);
      setAriaPercent(next);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stopTeaser();
      const next = Math.min(94, Math.round(percent.get() + 5));
      percent.set(next);
      setAriaPercent(next);
    }
  };

  return (
    <div className={cx("flex flex-col bg-ink text-canvas", className)}>
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label={`Deslizar comparativa entre ${beforeLabel} y ${afterLabel}`}
        aria-valuemin={6}
        aria-valuemax={94}
        aria-valuenow={ariaPercent}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDragStart={(e) => e.preventDefault()}
        className="group relative select-none overflow-hidden rounded-none bg-surface-elevated touch-pan-y cursor-ew-resize"
      >
        <div className="pointer-events-none select-none">
          <Photo
            src={after.src}
            alt={after.alt}
            aspect={aspect}
            sizes={sizes}
            surface="ink"
            className="w-full"
          />
        </div>

        <motion.div
          style={{ clipPath }}
          className="pointer-events-none absolute inset-0"
        >
          <Photo
            src={before.src}
            alt={before.alt}
            aspect={aspect}
            sizes={sizes}
            surface="ink"
            className="h-full w-full"
          />
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ left: leftPercent }}
          className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
        >
          <div className="h-full w-[2px] bg-canvas" />
          <div
            className={cx(
              "absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-0.5 bg-brand-navy text-white transition-transform duration-150",
              dragging ? "scale-110 bg-ink" : "group-hover:scale-105",
            )}
          >
            <Icon name="arrow-left" className="h-3.5 w-3.5" />
            <Icon name="arrow-right" className="h-3.5 w-3.5" />
          </div>
        </motion.div>
      </div>

      {/* Barra técnica de comparativa debajo de la imagen */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs uppercase tracking-[0.12em]">
        <div className="flex items-center gap-3">
          <span className="font-display font-medium text-canvas">
            {beforeLabel}
          </span>
          <span aria-hidden="true" className="text-brand-champagne">
            ⇄
          </span>
          <span className="font-display font-medium text-brand-champagne">
            {afterLabel}
          </span>
        </div>

        {onInspect ? (
          <button
            type="button"
            onClick={onInspect}
            className="inline-flex min-h-[44px] items-center gap-2 bg-surface-elevated px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.12em] text-canvas transition-colors hover:bg-brand-navy cursor-pointer"
          >
            <span>Ampliar comparativa</span>
            <Icon name="arrow-right" className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
