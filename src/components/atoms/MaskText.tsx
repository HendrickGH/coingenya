"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { cx } from "@/lib/cx";
import { EditorialText } from "@/components/atoms/EditorialText";
import { ARCHITECTURAL_EASE, VIEWPORT_ONCE } from "@/lib/motion/presets";
import {
  parseEditorialSegments,
  type EditorialSegment,
} from "@/lib/typography/editorial-spans";

export interface MaskTextProps {
  text: string;
  tone?: "light" | "dark";
  trigger?: "inView" | "mount";
  delay?: number;
  stagger?: number;
  className?: string;
  nowrapLines?: boolean;
}

interface MaskWord {
  chunks: EditorialSegment[];
}

function tokenizeLineWords(input: string): MaskWord[] {
  const segments = parseEditorialSegments(input.trim());
  const words: MaskWord[] = [];
  let current: EditorialSegment[] = [];

  for (const segment of segments) {
    const tokens = segment.text.split(/(\s+)/);
    for (const token of tokens) {
      if (!token) continue;
      if (/^\s+$/.test(token)) {
        if (current.length > 0) {
          words.push({ chunks: current });
          current = [];
        }
      } else {
        current.push({ text: token, emphasis: segment.emphasis });
      }
    }
  }

  if (current.length > 0) {
    words.push({ chunks: current });
  }

  return words;
}

const wordVariants: Variants = {
  hidden: {
    opacity: 0,
    y: "105%",
    filter: "blur(5px)",
  },
  visible: {
    opacity: 1,
    y: "0%",
    filter: "blur(0px)",
    transition: {
      duration: 0.56,
      ease: ARCHITECTURAL_EASE,
    },
  },
};

/**
 * Revela titulares palabra por palabra desde una máscara ortogonal con suavizado
 * `Blur` inicial (`Mask` + `Reveal`).
 */
export function MaskText({
  text,
  tone = "light",
  trigger = "inView",
  delay = 0,
  stagger = 0.032,
  className,
  nowrapLines = false,
}: MaskTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (prefersReducedMotion) {
    return (
      <EditorialText
        text={text}
        tone={tone}
        className={className}
        nowrapLines={nowrapLines}
      />
    );
  }

  return (
    <motion.span
      className={className}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      initial="hidden"
      animate={trigger === "mount" ? "visible" : undefined}
      whileInView={trigger === "inView" ? "visible" : undefined}
      viewport={trigger === "inView" ? VIEWPORT_ONCE : undefined}
    >
      {lines.map((line, lineIdx) => {
        const words = tokenizeLineWords(line);
        const renderedWords = words.map((word, idx) => (
          <span key={`${lineIdx}-${word.chunks.map((c) => c.text).join("")}-${idx}`}>
            <span className="inline-block overflow-clip align-baseline px-[0.04em] -mx-[0.04em] pt-[0.08em] -mt-[0.08em] pb-[0.18em] -mb-[0.18em]">
              <motion.span
                className="inline-block align-baseline will-change-transform"
                variants={wordVariants}
              >
                {word.chunks.map((chunk, cIdx) =>
                  chunk.emphasis ? (
                    <em
                      key={`${chunk.text}-${cIdx}`}
                      className={cx(
                        "font-editorial italic font-normal text-[1.05em] leading-[inherit] tracking-[-0.01em] align-baseline",
                        tone === "dark"
                          ? "text-brand-champagne"
                          : "text-brand-bronze",
                      )}
                    >
                      {chunk.text}
                    </em>
                  ) : (
                    <span key={`${chunk.text}-${cIdx}`}>{chunk.text}</span>
                  ),
                )}
              </motion.span>
            </span>
            {idx < words.length - 1 ? " " : ""}
          </span>
        ));

        if (lines.length === 1) {
          return <span key={lineIdx}>{renderedWords}</span>;
        }

        return (
          <span
            key={lineIdx}
            className={cx("block", nowrapLines && "whitespace-nowrap")}
          >
            {renderedWords}
          </span>
        );
      })}
    </motion.span>
  );
}
