"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { LineDrawingFrame } from "@/components/atoms/LineDrawingFrame";
import { Reveal } from "@/components/atoms/Reveal";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
import { BeforeAfterSlider } from "@/components/molecules/BeforeAfterSlider";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ImageLightbox } from "@/components/organisms/ImageLightbox";
import type { HomePageContent } from "@/types/content";

interface AboutSplitBandProps {
  content: HomePageContent["aboutSummary"];
  tone?: SectionTone;
}

/**
 * Bloque de resumen institucional con comparativa interactiva Before / after slider
 * (modelo 3D vs obra real) enmarcada con trazado CAD.
 */
export function AboutSplitBand({
  content,
  tone = "canvas",
}: AboutSplitBandProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const pair = [content.leftImage, content.rightImage];

  return (
    <Section tone={tone}>
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <SectionHeading
              eyebrow={content.eyebrow}
              heading={content.heading}
              body={content.lead}
            />
            <Reveal variant="blur-up" delay={0.14} className="space-y-6">
              <Text variant="base" className="text-ink-muted">
                {content.supporting}
              </Text>
              <div className="pt-2">
                <Button href={content.ctaHref} variant="ghost" arrow>
                  {content.ctaLabel}
                </Button>
              </div>
            </Reveal>
          </div>

          <Reveal variant="clip" delay={0.08} className="lg:col-span-7">
            <LineDrawingFrame tone="light" delay={0.2}>
              <BeforeAfterSlider
                before={content.leftImage}
                after={content.rightImage}
                beforeLabel={content.leftImage.stage || "Previsualización 3D"}
                afterLabel={content.rightImage.stage || "Obra construida"}
                aspect="4/3"
                sizes="(max-width: 1024px) 100vw, 58vw"
                onInspect={() => setLightboxIndex(0)}
              />
            </LineDrawingFrame>
          </Reveal>
        </div>
      </Container>

      <ImageLightbox
        items={pair}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </Section>
  );
}
