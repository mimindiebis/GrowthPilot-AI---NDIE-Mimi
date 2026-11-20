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
  { id: 'story', label: 'À propos' },
  { id: 'workspace', label: 'Mon espace' },
];

export function Navbar({ currentPage, onNavigatePage }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#D9DCEB] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1 : Logo de marque (retour Accueil) */}
        <button
          type="button"
          onClick={() => onNavigatePage('accueil')}
          className="inline-flex items-center whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8270D8]"
        >
          <BrandLogo variant="lilac" />
        </button>

        {/* Zone 2 : Navigation typographique directe sur desktop */}
        <nav
          role="tablist"
          aria-label="Navigation principale GrowthPilot AI"
          className="hidden lg:flex items-center gap-6"
        >
          {NAV_TABS.map((tab) => {
            const isActive = currentPage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onNavigatePage(tab.id)}
                className={`relative py-5 text-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8270D8] ${
                  isActive
                    ? 'font-semibold text-[#5B48B6]'
                    : 'font-medium text-[#5E5570] hover:text-[#30283E]'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#8270D8]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3 : CTA principal toujours accessible */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigatePage('diagnostic')}
            aria-current={currentPage === 'diagnostic' ? 'page' : undefined}
            className={`inline-flex items-center justify-center rounded-[12px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8270D8] ${
              currentPage === 'diagnostic'
                ? 'bg-[#5B48B6] ring-2 ring-[#B7A9E8]'
                : 'bg-[#8270D8] hover:bg-[#6E5BC7]'
            }`}
          >
            <span className="sm:hidden">Diagnostic</span>
            <span className="hidden sm:inline">Diagnostic gratuit</span>
          </button>
        </div>
      </div>

      {/* Navigation directe en 1 tap sur mobile & tablette (sans menu tiroir) */}
      <nav
        role="tablist"
        aria-label="Navigation rapide mobile"
        className="flex lg:hidden items-center gap-1 overflow-x-auto border-t border-[#D9DCEB]/80 bg-[#F7F5FA]/80 px-4 py-1.5"
      >
        {NAV_TABS.map((tab) => {
          const isActive = currentPage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onNavigatePage(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-white text-[#5B48B6] font-semibold shadow-xs border border-[#D9DCEB]'
                  : 'font-medium text-[#5E5570] hover:text-[#30283E]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
