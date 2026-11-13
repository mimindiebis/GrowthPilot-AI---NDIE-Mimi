import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { DiagnosticApiResponse } from '../types/diagnostic';
import { ExpertConnectSection } from './ExpertConnectSection';

interface ExpertModalProps {
  isOpen: boolean;
  onClose: () => void;
  diagnosticContext?: DiagnosticApiResponse | null;
}

export function ExpertModal({ isOpen, onClose, diagnosticContext }: ExpertModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#30283E]/55 px-4 py-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Demander un accompagnement GrowthPilot AI"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-xl rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-8 shadow-(--shadow-soft)">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fenêtre"
          className="absolute right-4 top-4 rounded-[12px] p-2 text-[#5E5570] hover:bg-[#E8E2F5]/60 hover:text-[#30283E] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <ExpertConnectSection
          diagnosticContext={diagnosticContext}
          onSuccessClose={onClose}
          compact
        />
      </div>
    </div>
  );
}
