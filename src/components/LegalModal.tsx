import { useEffect } from 'react';
import { X } from 'lucide-react';

export type LegalDocType = 'mentions' | 'confidentialite' | null;

interface LegalModalProps {
  docType: LegalDocType;
  onClose: () => void;
}

export function LegalModal({ docType, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!docType) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [docType, onClose]);

  if (!docType) return null;

  const isMentions = docType === 'mentions';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#30283E]/55 px-4 py-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-8 shadow-(--shadow-soft)">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fenêtre"
          className="absolute right-4 top-4 rounded-[12px] p-2 text-[#5E5570] hover:bg-[#E8E2F5]/60 hover:text-[#30283E] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <h2
          id="legal-modal-title"
          className="text-xl font-bold text-[#30283E] pr-8"
        >
          {isMentions ? 'Mentions légales' : 'Politique de confidentialité'}
        </h2>

        {isMentions ? (
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#5E5570]">
            <p>
              <strong className="text-[#30283E]">Éditeur du service :</strong> GrowthPilot AI —
              Plateforme d’intelligence artificielle appliquée au Growth Marketing B2B.
            </p>
            <p>
              <strong className="text-[#30283E]">Adresse :</strong> 210 Avenue de Versailles, 75016
              Paris, France.
            </p>
            <p>
              <strong className="text-[#30283E]">Contact :</strong> contact@growthpilot-ai.fr
            </p>
            <p>
              <strong className="text-[#30283E]">Objet du service :</strong> GrowthPilot AI fournit
              des analyses stratégiques, un plan d’action et un assistant IA à titre consultatif.
            </p>
            <p>
              <strong className="text-[#30283E]">Cartographie interactive :</strong> Ce site intègre
              des fonctionnalités Google Maps Platform soumises aux{' '}
              <a
                href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#5B48B6] hover:text-[#30283E]"
              >
                Conditions d’utilisation supplémentaires de Google Maps
              </a>{' '}
              et aux{' '}
              <a
                href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#5B48B6] hover:text-[#30283E]"
              >
                Règles de confidentialité de Google
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#5E5570]">
            <p>
              Les informations saisies dans le diagnostic et vos échanges avec l’assistant servent
              uniquement à personnaliser votre espace et ne sont ni revendues ni partagées à des
              tiers.
            </p>
            <p>
              Votre dernier diagnostic, votre progression et vos échanges restent enregistrés
              localement dans votre navigateur pour faciliter votre retour sur la plateforme.
            </p>
            <p>
              L’affichage de la carte d’accès à nos bureaux parisiens repose sur Google Maps
              Platform, soumis aux{' '}
              <a
                href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#5B48B6] hover:text-[#30283E]"
              >
                Règles de confidentialité de Google
              </a>
              .
            </p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[12px] bg-[#8270D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
