import type { ReactNode } from "react";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { SiteHeader } from "@/components/organisms/SiteHeader";
import { WhatsAppFloat } from "@/components/organisms/WhatsAppFloat";
import type { SiteConfig } from "@/types/content";

interface SiteChromeProps {
  site: SiteConfig;
  children: ReactNode;
}

/**
 * Marco global de navegación, pie de página y acceso rápido por WhatsApp.
 */
export function SiteChrome({ site, children }: SiteChromeProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader site={site} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter site={site} />
      <WhatsAppFloat
        phoneNumber={site.whatsappNumber}
        defaultMessage={site.whatsappDefaultMessage}
      />
    </div>
  );
}
