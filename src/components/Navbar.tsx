import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandMark';
import type { SitePageId } from '../types/navigation';

interface NavbarProps {
  currentPage: SitePageId;
  onNavigatePage: (pageId: SitePageId, sectionId?: string) => void;
}

const NAV_TABS: Array<{ id: SitePageId; label: string }> = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'intelligence', label: 'Intelligence' },
  { id: 'services', label: 'Services & Consulting' },
  { id: 'bureaux', label: 'Bureaux Paris' },
  { id: 'story', label: 'À propos' },
  { id: 'workspace', label: 'Mon espace' },
];

export function Navbar({ currentPage, onNavigatePage }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const go = (pageId: SitePageId, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigatePage(pageId, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D9DCEB] bg-[#F7F5FA]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 xl:gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1 : Logo de marque (retour Accueil) */}
        <button
          type="button"
          onClick={() => go('accueil')}
          className="inline-flex items-center whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8270D8]"
        >
          <BrandLogo variant="lilac" />
        </button>

        {/* Zone 2 : Onglets unifiés des sections principales */}
        <nav
          role="tablist"
          aria-label="Navigation principale GrowthPilot AI"
          className="hidden lg:flex items-center gap-1 xl:gap-1.5"
        >
          {NAV_TABS.map((tab) => {
            const isActive = currentPage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => go(tab.id)}
                className={`rounded-[10px] px-2.5 xl:px-3 py-1.5 text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8270D8] ${
                  isActive
                    ? 'bg-[#E8E2F5] text-[#5B48B6] font-semibold'
                    : 'text-[#30283E]/80 hover:bg-[#E8E2F5]/60 hover:text-[#30283E]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3 : CTA principal Diagnostic IA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => go('diagnostic')}
            aria-current={currentPage === 'diagnostic' ? 'page' : undefined}
            className={`hidden sm:inline-flex items-center justify-center rounded-[12px] px-3.5 xl:px-4 py-2 text-xs xl:text-sm font-semibold text-white shadow-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8270D8] ${
              currentPage === 'diagnostic'
                ? 'bg-[#5B48B6] ring-2 ring-[#B7A9E8]'
                : 'bg-[#8270D8] hover:bg-[#6E5BC7]'
            }`}
          >
            Diagnostic gratuit
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="inline-flex lg:hidden items-center justify-center rounded-[12px] border border-[#D9DCEB] bg-white p-2 text-[#30283E] hover:bg-[#E8E2F5] min-h-[44px] min-w-[44px]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#D9DCEB] bg-white px-4 py-4 space-y-1">
          {NAV_TABS.map((tab) => {
            const isActive = currentPage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => go(tab.id)}
                className={`block w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium hover:bg-[#E8E2F5]/60 ${
                  isActive
                    ? 'text-[#5B48B6] bg-[#E8E2F5]/70 font-semibold'
                    : 'text-[#30283E]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => go('diagnostic')}
              className="w-full rounded-[12px] bg-[#8270D8] px-4 py-3 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
            >
              Diagnostic gratuit
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
