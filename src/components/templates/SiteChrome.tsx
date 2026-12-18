import type { ReactNode } from "react";
import { MotionProvider } from "@/components/atoms/MotionProvider";
import { ScrollProgress } from "@/components/atoms/ScrollProgress";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { SiteHeader } from "@/components/organisms/SiteHeader";
import { WhatsAppFloat } from "@/components/organisms/WhatsAppFloat";
import type { SiteConfig } from "@/types/content";

interface SiteChromeProps {
  site: SiteConfig;
  estimatorNotice?: string;
  children: ReactNode;
}

/**
 * Marco global de navegación, barra de progreso al scroll, pie de página y acceso rápido por WhatsApp.
 */
export function SiteChrome({
  site,
  estimatorNotice,
  children,
}: SiteChromeProps) {
  return (
    <MotionProvider>
      <div className="flex min-h-screen flex-col">
        <ScrollProgress />
        <SiteHeader site={site} estimatorNotice={estimatorNotice} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter site={site} />
        <WhatsAppFloat
          phoneNumber={site.whatsappNumber}
          defaultMessage={site.whatsappDefaultMessage}
        />
      </div>
    </MotionProvider>
  );
}
