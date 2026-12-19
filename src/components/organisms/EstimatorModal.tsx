"use client";

import { ModalShell } from "@/components/molecules/ModalShell";
import { EstimatorWizard } from "@/components/organisms/EstimatorWizard";
import type { QuotePdfBrandInfo } from "@/lib/estimator/types";

interface EstimatorModalProps {
  open: boolean;
  onClose: () => void;
  whatsappNumber: string;
  estimatorNotice?: string;
  brandInfo?: QuotePdfBrandInfo;
}

/**
 * Modal global disparado desde el botón "Cotizar Proyecto" del header.
 * Reutiliza `EstimatorWizard` sin duplicar reglas ni UI.
 */
export function EstimatorModal({
  open,
  onClose,
  whatsappNumber,
  estimatorNotice,
  brandInfo,
}: EstimatorModalProps) {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Cotizador Paramétrico de Obra"
      dialogKey="cotizador-parametrico"
      variant="dialog"
      className="max-w-4xl border border-bone-line bg-canvas p-6 shadow-2xl sm:p-8 lg:p-10"
    >
      <div className="pr-8">
        <EstimatorWizard
          whatsappNumber={whatsappNumber}
          estimatorNotice={estimatorNotice}
          brandInfo={brandInfo}
          mode="modal"
        />
      </div>
    </ModalShell>
  );
}
