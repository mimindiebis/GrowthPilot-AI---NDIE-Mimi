import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { ShoppingBag } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { LandingSection } from './components/LandingSection';
import { WorkspaceView } from './components/WorkspaceView';
import type { WorkspaceTab } from './components/WorkspaceView';
import { BrandStoryPage } from './components/BrandStoryPage';
import { AdminDashboard } from './components/AdminDashboard';
import { OfficeMapSection } from './components/OfficeMapSection';
import { resolvePageFromHash, SITE_PAGES } from './types/navigation';
import type { SitePageId } from './types/navigation';
import { AccompanimentModal } from './components/AccompanimentModal';
import type { AccompanimentModalMode } from './components/AccompanimentModal';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { ExpertModal } from './components/ExpertModal';
import { LegalModal } from './components/LegalModal';
import type { LegalDocType } from './components/LegalModal';
import { BrandLogo } from './components/BrandMark';
import {
  DEFAULT_ADMIN_CONSULTING_OFFERS,
  DEFAULT_ADMIN_SERVICES,
  DEFAULT_COMMERCIAL_SETTINGS,
} from './data/catalogDefaults';
import { formatCurrencyEur } from './utils/pricing';
import { workspaceStorage } from './utils/storage';
import type {
  CommercialSettings,
  CompanyBillingProfile,
  ExpertiseDomain,
  OrderPreparationRecord,
  PublicCatalogResponse,
  PublicCommercialService,
  PublicConsultingOffer,
  QuoteRequestRecord,
} from './types/commercial';
import type {
  AssistantMessage,
  DiagnosticApiResponse,
  DiagnosticInput,
  UserWorkspaceState,
} from './types/diagnostic';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';

const DEFAULT_INPUT: DiagnosticInput = {
  companyName: '',
  sector: 'SaaS et technologies',
  companySize: '10 à 25 salariés',
  clientType: 'PME et ETI B2B',
  website: '',
  monthlyBudget: '',
  acquisitionChannels: [],
  digitalMaturity: 'Intermédiaire — site vitrine et actions ponctuelles',
  primaryGoal: '',
  mainChallenge: '',
};

export default function App() {
  const [workspace, setWorkspace] = useState<UserWorkspaceState>(() => workspaceStorage.load());
  const [activePage, setActivePage] = useState<SitePageId>(() => {
    if (typeof window !== 'undefined') {
      return resolvePageFromHash(window.location.hash)?.pageId ?? 'accueil';
    }
    return 'accueil';
  });
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('overview');
  const [lastInput, setLastInput] = useState<DiagnosticInput>(
    () => workspace.lastDiagnostic?.input ?? DEFAULT_INPUT,
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expertModalOpen, setExpertModalOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Catalogue commercial centralisé (source unique de vérité synchronisée avec /api/catalog)
  const [catalogServices, setCatalogServices] = useState<PublicCommercialService[]>(
    DEFAULT_ADMIN_SERVICES,
  );
  const [consultingOffers, setConsultingOffers] = useState<PublicConsultingOffer[]>(
    DEFAULT_ADMIN_CONSULTING_OFFERS,
  );
  const [commercialSettings, setCommercialSettings] = useState<CommercialSettings>(
    DEFAULT_COMMERCIAL_SETTINGS,
  );

  // Modales commerciales
  const [inspectedService, setInspectedService] = useState<PublicCommercialService | null>(null);
  const [accompanimentModalOpen, setAccompanimentModalOpen] = useState(false);
  const [accompanimentModalMode, setAccompanimentModalMode] = useState<AccompanimentModalMode>({
    type: 'services',
  });

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) return;
      const data = (await res.json()) as PublicCatalogResponse;
      if (Array.isArray(data.services)) setCatalogServices(data.services);
      if (Array.isArray(data.consultingOffers)) setConsultingOffers(data.consultingOffers);
      if (data.settings) setCommercialSettings(data.settings);
    } catch {
      // Garde les valeurs initiales si hors ligne
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const handleQuotaExceeded = () => {
      setMapsQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const resolved = resolvePageFromHash(window.location.hash);
      if (resolved) {
        setActivePage(resolved.pageId);
        if (resolved.sectionId) {
          setTimeout(() => {
            document
              .getElementById(resolved.sectionId!)
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateToPage = useCallback(
    (pageId: SitePageId, options?: { tab?: WorkspaceTab; sectionId?: string }) => {
      if (pageId === 'workspace' && options?.tab) {
        setWorkspaceTab(options.tab);
      }
      setActivePage(pageId);
      const targetHash = `#${options?.sectionId ?? SITE_PAGES[pageId].hash}`;
      if (typeof window !== 'undefined' && window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      if (options?.sectionId) {
        setTimeout(() => {
          document
            .getElementById(options.sectionId!)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [],
  );

  const handleGenerateDiagnostic = async (input: DiagnosticInput) => {
    setLastInput(input);
    setError(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/diagnostic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(
          payload.error ||
            "L'analyse IA n'a pas pu aboutir. Veuillez vérifier vos informations et réessayer.",
        );
      }

      const apiResponse = payload as DiagnosticApiResponse;
      setWorkspace((prev) => workspaceStorage.updateDiagnostic(prev, apiResponse));
      navigateToPage('workspace', { tab: 'overview' });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Une erreur inattendue est survenue lors de la génération du diagnostic.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleAction = (actionId: string) => {
    setWorkspace((prev) => workspaceStorage.toggleAction(prev, actionId));
  };

  const handleAppendAssistantMessages = (messages: AssistantMessage[]) => {
    setWorkspace((prev) => workspaceStorage.appendAssistantMessages(prev, messages));
  };

  const handleToggleService = (serviceId: string) => {
    setWorkspace((prev) => {
      const exists = prev.selectedServiceIds.includes(serviceId);
      const nextIds = exists
        ? prev.selectedServiceIds.filter((id) => id !== serviceId)
        : [...prev.selectedServiceIds, serviceId];
      return workspaceStorage.setSelectedServiceIds(prev, nextIds);
    });
  };

  const handleEnsureServiceAndOpenOrder = (serviceId: string) => {
    setWorkspace((prev) => {
      const nextIds = prev.selectedServiceIds.includes(serviceId)
        ? prev.selectedServiceIds
        : [...prev.selectedServiceIds, serviceId];
      return workspaceStorage.setSelectedServiceIds(prev, nextIds);
    });
    setInspectedService(null);
    setAccompanimentModalMode({ type: 'services' });
    setAccompanimentModalOpen(true);
  };

  const handleSelectConsultingOffer = (offer: PublicConsultingOffer) => {
    if (offer.requiresCustomProposal) {
      setAccompanimentModalMode({
        type: 'quote',
        preselectedDomains: ['Stratégie marketing', 'Acquisition et prospection'],
        relatedOfferId: offer.id,
      });
    } else {
      setAccompanimentModalMode({ type: 'consulting', offer });
    }
    setAccompanimentModalOpen(true);
  };

  const handleOpenCustomQuoteWithDomains = (domains: ExpertiseDomain[]) => {
    setAccompanimentModalMode({ type: 'quote', preselectedDomains: domains });
    setAccompanimentModalOpen(true);
  };

  const handleOrderPrepared = (
    order: OrderPreparationRecord,
    billingProfile: CompanyBillingProfile,
  ) => {
    setWorkspace((prev) => {
      const withRef = workspaceStorage.addTrackedReferenceId(prev, order.referenceId);
      return workspaceStorage.updateCompanyProfile(withRef, billingProfile);
    });
  };

  const handleQuoteSubmitted = (quote: QuoteRequestRecord) => {
    setWorkspace((prev) => workspaceStorage.addTrackedReferenceId(prev, quote.referenceId));
  };

  const handleSaveCompanyProfile = (profile: CompanyBillingProfile) => {
    setWorkspace((prev) => workspaceStorage.updateCompanyProfile(prev, profile));
  };

  const selectedServicesTotalHt = catalogServices
    .filter((s) => workspace.selectedServiceIds.includes(s.id))
    .reduce((sum, s) => sum + s.priceHt, 0);

  const wrapWithMapsProvider = (content: ReactNode) => {
    if (!MAPS_API_KEY) return content;
    return (
      <APIProvider
        apiKey={MAPS_API_KEY}
        language="fr"
        region="FR"
        libraries={['places', 'marker']}
      >
        {content}
      </APIProvider>
    );
  };

  return wrapWithMapsProvider(
    <div className="min-h-screen flex flex-col bg-[#F7F5FA] text-[#30283E]">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar
        currentPage={activePage}
        onNavigatePage={(pageId, sectionId) => navigateToPage(pageId, { sectionId })}
      />

      <main className="flex-1">
        {activePage === 'admin' ? (
          <AdminDashboard
            onBackToLanding={() => navigateToPage('accueil')}
            onCatalogUpdated={refreshCatalog}
          />
        ) : activePage === 'workspace' ? (
          <WorkspaceView
            workspace={workspace}
            activeTab={workspaceTab}
            catalogServices={catalogServices}
            commercialSettings={commercialSettings}
            onChangeTab={setWorkspaceTab}
            onToggleAction={handleToggleAction}
            onAppendAssistantMessages={handleAppendAssistantMessages}
            onToggleService={handleToggleService}
            onInspectService={(svc) => setInspectedService(svc)}
            onOpenParcoursA={() => {
              setAccompanimentModalMode({ type: 'services' });
              setAccompanimentModalOpen(true);
            }}
            onOpenParcoursB={() => {
              setAccompanimentModalMode({ type: 'quote' });
              setAccompanimentModalOpen(true);
            }}
            onSaveCompanyProfile={handleSaveCompanyProfile}
            onStartNewDiagnostic={() => {
              setLastInput(DEFAULT_INPUT);
              setError(null);
              navigateToPage('diagnostic');
            }}
            onEditDiagnostic={() => navigateToPage('diagnostic')}
            onBackToLanding={() => navigateToPage('accueil')}
          />
        ) : activePage === 'story' ? (
          <BrandStoryPage
            onBackToLanding={() => navigateToPage('accueil')}
            onStartDiagnostic={() => navigateToPage('diagnostic')}
            onOpenExpertModal={() => setExpertModalOpen(true)}
          />
        ) : (
          <LandingSection
            activePage={activePage}
            initialInput={lastInput}
            savedWorkspace={workspace}
            isGenerating={isGenerating}
            error={error}
            catalogServices={catalogServices}
            consultingOffers={consultingOffers}
            commercialSettings={commercialSettings}
            onGenerate={handleGenerateDiagnostic}
            onResumeWorkspace={() => navigateToPage('workspace', { tab: 'overview' })}
            onNavigatePage={(pageId, sectionId) => navigateToPage(pageId, { sectionId })}
            onOpenExpertModal={() => setExpertModalOpen(true)}
            onInspectService={(svc) => setInspectedService(svc)}
            onToggleService={handleToggleService}
            onOpenSelectionCheckout={() => {
              setAccompanimentModalMode({ type: 'services' });
              setAccompanimentModalOpen(true);
            }}
            onSelectConsultingOffer={handleSelectConsultingOffer}
            onOpenCustomQuoteWithDomains={handleOpenCustomQuoteWithDomains}
          />
        )}
      </main>

      {/* Bouton flottant « Mon accompagnement » lorsqu'au moins 1 prestation est sélectionnée */}
      {workspace.selectedServiceIds.length > 0 && activePage !== 'admin' && (
        <button
          type="button"
          onClick={() => {
            setAccompanimentModalMode({ type: 'services' });
            setAccompanimentModalOpen(true);
          }}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-[14px] bg-[#30283E] px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-lg hover:bg-[#463B59] transition-colors"
        >
          <ShoppingBag className="h-4 w-4 text-[#B7A9E8]" />
          <span>
            Mon accompagnement ({workspace.selectedServiceIds.length})
          </span>
          <span className="font-mono text-[#B7A9E8] tabular-nums">
            {formatCurrencyEur(selectedServicesTotalHt)} HT
          </span>
        </button>
      )}

      <footer className="border-t border-[#D9DCEB] bg-white text-[#5E5570]">
        {/* Bureaux à Paris, horaires et carte interactive dans le footer */}
        <OfficeMapSection
          onOpenExpertModal={() => setExpertModalOpen(true)}
          hasMapsApiKey={Boolean(MAPS_API_KEY)}
        />

        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-5 space-y-3">
              <BrandLogo variant="lilac" />
              <p className="text-xs font-semibold text-[#5B48B6]">Think Growth. Powered by AI.</p>
              <p className="text-sm leading-relaxed text-[#5E5570] max-w-sm">
                Plateforme hybride d’intelligence artificielle et d’accompagnement marketing B2B
                conçue pour les PME françaises, dirigeantes et équipes en croissance.
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-semibold text-[#30283E]">Navigation</p>
              <ul className="space-y-2 text-sm text-[#5E5570]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('intelligence')}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    Méthode &amp; Solutions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('services')}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    Growth Services
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('services', { sectionId: 'consulting' })}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    Growth Consulting
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('services', { sectionId: 'configurateur' })}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    Configurateur
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('diagnostic')}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    Diagnostic IA gratuit
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('story')}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    À propos &amp; Brand Story
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('accueil', { sectionId: 'faq' })}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    FAQ &amp; Réassurance
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('workspace', { tab: 'overview' })}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    Mon espace
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToPage('admin')}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    Espace administration
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <p className="text-xs font-semibold text-[#30283E]">Informations &amp; contact</p>
              <ul className="space-y-2 text-sm text-[#5E5570]">
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById('rencontre')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }
                    className="hover:text-[#5B48B6] transition-colors text-left"
                  >
                    210 Avenue de Versailles, 75016 Paris
                  </button>
                </li>
                <li className="text-xs text-[#5E5570] tabular-nums">
                  Horaires : Lun – Ven · 9h00 – 18h30 (sur rendez-vous)
                </li>
                <li>
                  <a
                    href="mailto:contact@growthpilot-ai.fr"
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    contact@growthpilot-ai.fr
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setExpertModalOpen(true)}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    Contact &amp; accompagnement
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalDoc('mentions')}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    Mentions légales
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalDoc('confidentialite')}
                    className="hover:text-[#5B48B6] transition-colors"
                  >
                    Politique de confidentialité
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-[#D9DCEB] pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#5E5570]">
            <p>© {new Date().getFullYear()} GrowthPilot AI. Tous droits réservés.</p>
            <p>Think Growth. Powered by AI.</p>
          </div>
        </div>
      </footer>

      <ServiceDetailModal
        service={inspectedService}
        settings={commercialSettings}
        isSelected={
          inspectedService
            ? workspace.selectedServiceIds.includes(inspectedService.id)
            : false
        }
        onClose={() => setInspectedService(null)}
        onToggleSelect={handleToggleService}
        onProceedToOrder={handleEnsureServiceAndOpenOrder}
      />

      <AccompanimentModal
        isOpen={accompanimentModalOpen}
        initialMode={accompanimentModalMode}
        services={catalogServices}
        consultingOffers={consultingOffers}
        settings={commercialSettings}
        selectedServiceIds={workspace.selectedServiceIds}
        companyProfile={workspace.companyProfile}
        diagnosticContext={workspace.lastDiagnostic}
        onClose={() => setAccompanimentModalOpen(false)}
        onToggleService={handleToggleService}
        onClearServices={() =>
          setWorkspace((prev) => workspaceStorage.setSelectedServiceIds(prev, []))
        }
        onOrderPrepared={handleOrderPrepared}
        onQuoteSubmitted={handleQuoteSubmitted}
        onOpenWorkspaceCommercial={() => navigateToPage('workspace', { tab: 'commercial' })}
      />

      <ExpertModal
        isOpen={expertModalOpen}
        onClose={() => setExpertModalOpen(false)}
        diagnosticContext={workspace.lastDiagnostic}
      />

      <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
