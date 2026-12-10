"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
import { GalleryTile } from "@/components/molecules/GalleryTile";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ImageLightbox } from "@/components/organisms/ImageLightbox";
import type { HomePageContent } from "@/types/content";

interface AboutSplitBandProps {
  content: HomePageContent["aboutSummary"];
  tone?: SectionTone;
}

/**
 * Bloque de resumen institucional con comparativa visual modelo 3D vs obra real.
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
            <Text variant="base" className="text-ink-muted">
              {content.supporting}
            </Text>
            <div className="pt-2">
              <Button href={content.ctaHref} variant="ghost" arrow>
                {content.ctaLabel}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-7">
            <GalleryTile
              media={content.leftImage}
              aspect="4/5"
              sizes="(max-width: 1024px) 50vw, 28vw"
              onSelect={() => setLightboxIndex(0)}
            />
            <GalleryTile
              media={content.rightImage}
              aspect="4/5"
              sizes="(max-width: 1024px) 50vw, 28vw"
              onSelect={() => setLightboxIndex(1)}
            />
          </div>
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
