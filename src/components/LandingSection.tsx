import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bot,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  Compass,
  Cpu,
  Download,
  Search,
  Target,
  Workflow,
} from 'lucide-react';
import type { DiagnosticInput, UserWorkspaceState } from '../types/diagnostic';
import type {
  CommercialSettings,
  ExpertiseDomain,
  PublicCommercialService,
  PublicConsultingOffer,
} from '../types/commercial';
import type { SitePageId } from '../types/navigation';
import { countTotalPlanActions } from '../utils/storage';
import { BrandMark, OrbitLoader } from './BrandMark';
import { CommercialCatalogSection } from './CommercialCatalogSection';
import heroOrbitImg from '../assets/images/hero_orbit_soft_lilac_1794565909993.jpg';
import parisReceptionLoungeImg from '../assets/images/paris_reception_lounge_1795166924484.jpg';
import teamWorkshopImg from '../assets/images/team_strategy_workshop_1795166447079.jpg';
import teamDigitalDuoImg from '../assets/images/team_digital_duo_1795166446846.jpg';

export type LandingPageId = Extract<
  SitePageId,
  'accueil' | 'intelligence' | 'services' | 'diagnostic'
>;

interface LandingSectionProps {
  activePage: LandingPageId;
  initialInput: DiagnosticInput;
  savedWorkspace: UserWorkspaceState;
  isGenerating: boolean;
  error: string | null;
  catalogServices: PublicCommercialService[];
  consultingOffers: PublicConsultingOffer[];
  commercialSettings: CommercialSettings;
  onGenerate: (input: DiagnosticInput) => void;
  onResumeWorkspace: () => void;
  onNavigatePage: (pageId: SitePageId, sectionId?: string) => void;
  onOpenExpertModal: () => void;
  onInspectService: (service: PublicCommercialService) => void;
  onToggleService: (serviceId: string) => void;
  onOpenSelectionCheckout: () => void;
  onSelectConsultingOffer: (offer: PublicConsultingOffer) => void;
  onOpenCustomQuoteWithDomains: (domains: ExpertiseDomain[]) => void;
}

const SECTORS = [
  'SaaS et technologies',
  'Services professionnels (conseil, ESN, cabinets)',
  'Industrie B2B et équipements',
  'Distribution et négoce B2B',
  'Ingénierie, énergie et BTP B2B',
];

const COMPANY_SIZES = [
  '10 à 25 salariés',
  '26 à 50 salariés',
  '51 à 100 salariés',
  'Moins de 10 salariés',
  'Plus de 100 salariés',
];

const CLIENT_TYPES = [
  'PME et ETI B2B',
  'Grands comptes',
  'TPE et indépendants',
  'Secteur public et collectivités',
  'Clientèle B2B mixte',
];

const BUDGET_OPTIONS = [
  'Aucun budget dédié actuellement',
  'Moins de 1 500 € / mois',
  '1 500 € à 5 000 € / mois',
  'Plus de 5 000 € / mois',
];

const CHANNEL_OPTIONS = [
  'Prospection commerciale directe',
  'LinkedIn',
  'Référencement naturel (SEO)',
  'Publicité en ligne (Ads)',
  'Bouche-à-oreille / Réseau',
  'Événements et salons',
  'E-mailing / Newsletters',
];

const DIGITAL_MATURITY_OPTIONS = [
  'Débutant — peu d’outils et d’actions structurées',
  'Intermédiaire — site vitrine et actions ponctuelles',
  'Avancé — CRM en place et campagnes régulières',
];

const GOAL_SUGGESTIONS = [
  'Générer plus de leads qualifiés chaque mois',
  'Réduire le coût d’acquisition et raccourcir le cycle de vente',
  'Structurer une prospection B2B prévisible hors réseau personnel',
];

const CHALLENGE_SUGGESTIONS = [
  'Nos actions marketing génèrent peu de rendez-vous commerciaux qualifiés et nous manquons de visibilité sur le ROI.',
  'Notre prospection repose uniquement sur les commerciaux sans flux entrant régulier via LinkedIn ou le SEO.',
  'Nous avons du mal à convertir les demandes entrantes en opportunités signées et à mesurer nos KPI.',
];

const B2B_PAIN_POINTS = [
  {
    number: '01',
    title: 'Manque de temps et de ressources dédiées',
    description:
      'Les équipes PME jonglent entre développement commercial, livraison et communication sans pouvoir tester chaque nouvel outil d’IA.',
  },
  {
    number: '02',
    title: 'Prospection peu structurée et dépendante du réseau',
    description:
      'Générer un flux régulier de leads B2B qualifiés reste difficile lorsque les actions LinkedIn, SEO ou e-mailing manquent de feuille de route.',
  },
  {
    number: '03',
    title: 'Visibilité limitée sur les priorités et le ROI',
    description:
      'Sans diagnostic clair ni indicateurs adaptés, il est complexe de savoir quels chantiers marketing prioriser dans les 30 prochains jours.',
  },
];

const FAQ_ITEMS = [
  {
    question: "À qui s'adresse GrowthPilot AI ?",
    answer:
      'GrowthPilot AI accompagne les dirigeantes, entrepreneurs, responsables marketing et commerciaux de PME B2B françaises (notamment de 10 à 100 collaborateurs dans le SaaS, les services professionnels et l’industrie).',
  },
  {
    question: 'Comment fonctionne le diagnostic ?',
    answer:
      'Vous renseignez un questionnaire progressif en deux étapes sur votre entreprise et votre situation marketing. L’IA analyse cinq domaines clés et génère votre score sur 100, vos recommandations et un plan d’action sur 30 jours.',
  },
  {
    question: "Faut-il avoir des connaissances en intelligence artificielle ?",
    answer:
      'Non. L’interface, le plan hebdomadaire et l’assistant IA sont conçus pour une prise en main immédiate, sans jargon technique ni paramétrage complexe.',
  },
  {
    question: 'Le diagnostic est-il gratuit ?',
    answer:
      'Oui. Le diagnostic marketing IA, le plan d’action sur 30 jours, l’assistant conversationnel et l’export PDF sont entièrement gratuits. L’accompagnement par un expert humain reste optionnel.',
  },
  {
    question: 'Mes informations sont-elles confidentielles ?',
    answer:
      'Oui. Vos réponses servent exclusivement à générer votre diagnostic et votre espace de travail. Elles ne sont ni revendues ni partagées à des tiers.',
  },
];

export function LandingSection({
  activePage,
  initialInput,
  savedWorkspace,
  isGenerating,
  error,
  catalogServices,
  consultingOffers,
  commercialSettings,
  onGenerate,
  onResumeWorkspace,
  onNavigatePage,
  onOpenExpertModal,
  onInspectService,
  onToggleService,
  onOpenSelectionCheckout,
  onSelectConsultingOffer,
  onOpenCustomQuoteWithDomains,
}: LandingSectionProps) {
  const [step, setStep] = useState<1 | 2>(1);

  const [companyName, setCompanyName] = useState(initialInput.companyName ?? '');
  const [sector, setSector] = useState(initialInput.sector);
  const [companySize, setCompanySize] = useState(initialInput.companySize);
  const [clientType, setClientType] = useState(initialInput.clientType);
  const [website, setWebsite] = useState(initialInput.website ?? '');

  const [monthlyBudget, setMonthlyBudget] = useState(initialInput.monthlyBudget ?? '');
  const [acquisitionChannels, setAcquisitionChannels] = useState<string[]>(
    initialInput.acquisitionChannels,
  );
  const [digitalMaturity, setDigitalMaturity] = useState(initialInput.digitalMaturity);
  const [primaryGoal, setPrimaryGoal] = useState(initialInput.primaryGoal);
  const [mainChallenge, setMainChallenge] = useState(initialInput.mainChallenge);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [orbitImageFailed, setOrbitImageFailed] = useState(false);

  const hasSavedDiagnostic = Boolean(savedWorkspace.lastDiagnostic);
  const savedTotalActions = countTotalPlanActions(savedWorkspace.lastDiagnostic);
  const savedCompletedCount = savedWorkspace.completedActionIds.length;

  const toggleChannel = (channel: string) => {
    setAcquisitionChannels((prev) =>
      prev.includes(channel) ? prev.filter((item) => item !== channel) : [...prev, channel],
    );
  };

  const handleGoToStep2 = () => {
    setValidationError(null);
    if (!sector.trim() || !companySize.trim() || !clientType.trim()) {
      setValidationError(
        'Veuillez sélectionner votre secteur, la taille de l’entreprise et votre type de clientèle.',
      );
      return;
    }
    setStep(2);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!primaryGoal.trim() || !mainChallenge.trim()) {
      setValidationError(
        'Veuillez préciser votre objectif commercial prioritaire et la principale difficulté rencontrée.',
      );
      return;
    }

    onGenerate({
      companyName: companyName.trim() || undefined,
      sector: sector.trim(),
      companySize: companySize.trim(),
      clientType: clientType.trim(),
      website: website.trim() || undefined,
      monthlyBudget: monthlyBudget.trim() || undefined,
      acquisitionChannels,
      digitalMaturity: digitalMaturity.trim(),
      primaryGoal: primaryGoal.trim(),
      mainChallenge: mainChallenge.trim(),
    });
  };

  return (
    <div className="bg-[#F7F5FA] text-[#30283E] animate-fade-in-soft">
      {/* PAGE 1 : ACCUEIL ALLÉGÉ */}
      {activePage === 'accueil' && (
        <>
          <section
            id="accueil"
            className="bg-[#F7F5FA] border-b border-[#D9DCEB]"
          >
            <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:px-8 lg:pt-12 lg:pb-16">
              {hasSavedDiagnostic && savedWorkspace.lastDiagnostic && (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-xs sm:text-sm">
                  <div className="text-[#30283E]">
                    <span className="font-semibold text-[#5B48B6]">Diagnostic en cours</span>{' '}
                    <span aria-hidden="true">·</span>{' '}
                    {savedWorkspace.lastDiagnostic.input.companyName ||
                      savedWorkspace.lastDiagnostic.input.sector}{' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="font-mono tabular-nums text-[#5E5570]">
                      {savedCompletedCount}/{savedTotalActions} actions
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onResumeWorkspace}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#5B48B6] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    <span>Ouvrir mon espace</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold tracking-wide text-[#5B48B6]">
                    Think Growth. Powered by AI.
                  </p>

                  <h1 className="mt-3 font-editorial text-[clamp(2.15rem,4.2vw,3.55rem)] font-semibold leading-[1.08] tracking-tight text-[#30283E] text-balance">
                    Transformez vos ambitions en croissance.
                  </h1>

                  <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5E5570]">
                    GrowthPilot AI combine intelligence artificielle, stratégie marketing et
                    expertise humaine pour structurer votre acquisition B2B et passer à l’action.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => onNavigatePage('diagnostic')}
                      className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-[#6E5BC7] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8270D8]"
                    >
                      <span>Réaliser mon diagnostic gratuit</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigatePage('services')}
                      className="inline-flex items-center justify-center rounded-[12px] border border-[#D9DCEB] bg-white px-5 py-3 text-sm font-semibold text-[#30283E] hover:bg-[#E8E2F5]/60 transition-colors whitespace-nowrap shrink-0"
                    >
                      Services &amp; Consulting
                    </button>
                  </div>

                  <p className="mt-5 text-xs text-[#5E5570]">
                    Diagnostic B2B gratuit <span aria-hidden="true">·</span> Plan d’action 30
                    jours <span aria-hidden="true">·</span> Sans création de compte
                  </p>
                </div>

                {/* Illustration Orbit 3D translucide lilas en rotation continue */}
                <div className="lg:col-span-5">
                  <div className="relative mx-auto aspect-square w-full max-w-[330px] flex items-center justify-center group">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#B7A9E8]/65 gp-orbit-image-spin"
                    >
                      <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-[#8270D8] shadow-xs" />
                    </div>

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3 rounded-full border border-[#8270D8]/35 gp-ring-spin-ccw"
                    >
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-[#B7A9E8]" />
                    </div>

                    <div className="relative h-[82%] w-[82%] overflow-hidden rounded-full border-2 border-white bg-white shadow-(--shadow-soft)">
                      {!orbitImageFailed ? (
                        <div className="h-full w-full gp-orbit-image-spin">
                          <img
                            src={heroOrbitImg}
                            alt="Symbole 3D Orbit en verre dépoli lilas symbolisant la synergie entre données, intelligence artificielle et croissance"
                            referrerPolicy="no-referrer"
                            onError={() => setOrbitImageFailed(true)}
                            className="h-full w-full object-cover scale-[1.32]"
                          />
                        </div>
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-[#F7F5FA] p-8">
                          <BrandMark className="h-24 w-24" variant="lilac" />
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,transparent_54%,rgba(232,226,245,0.42)_84%,rgba(247,245,250,0.92)_100%)]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Bande unique Constat & Valeur */}
          <section className="bg-white py-12 lg:py-16 border-b border-[#D9DCEB]">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-[#5B48B6]">Conçu pour les PME B2B</p>
                  <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#30283E] text-balance">
                    Passer des suppositions à un plan marketing lisible en 30 jours
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigatePage('intelligence')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B48B6] hover:underline underline-offset-4 self-start lg:self-auto"
                >
                  <span>Découvrir la méthode complète</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {B2B_PAIN_POINTS.map((item) => (
                  <div
                    key={item.number}
                    className="rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/60 p-6"
                  >
                    <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums">
                      {item.number}.
                    </span>
                    <h3 className="mt-2 text-base font-bold text-[#30283E]">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <figure className="overflow-hidden rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/70 p-2.5">
                  <img
                    src={teamWorkshopImg}
                    alt="L'équipe GrowthPilot AI en atelier de stratégie marketing et d'analyse de croissance B2B"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="aspect-[16/9] w-full rounded-[12px] object-cover"
                  />
                  <figcaption className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-1 text-xs">
                    <span className="font-semibold text-[#30283E]">
                      Équipe stratégie &amp; IA en atelier
                    </span>
                    <span className="text-[#5E5570]">Diagnostic &amp; planification 30 j</span>
                  </figcaption>
                </figure>

                <figure className="overflow-hidden rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/70 p-2.5">
                  <img
                    src={parisReceptionLoungeImg}
                    alt="Espace d'accueil et salon de consultation GrowthPilot AI au 210 Avenue de Versailles à Paris 16e"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="aspect-[16/9] w-full rounded-[12px] object-cover"
                  />
                  <figcaption className="flex items-center justify-between gap-2 px-1.5 pt-2.5 pb-1 text-xs">
                    <span className="font-semibold text-[#30283E]">Salon d’accueil à Paris 16e</span>
                    <span className="text-[#5E5570]">210 Avenue de Versailles</span>
                  </figcaption>
                </figure>
              </div>

              <div className="border-t border-[#D9DCEB] pt-6 grid grid-cols-2 gap-4 md:grid-cols-4 text-xs text-[#5E5570]">
                <div>
                  <p className="font-semibold text-[#30283E]">Diagnostic personnalisé</p>
                  <p className="mt-0.5">Score argumenté sans chiffres inventés.</p>
                </div>
                <div>
                  <p className="font-semibold text-[#30283E]">Adapté aux PME B2B</p>
                  <p className="mt-0.5">Calibré pour 10 à 100 collaborateurs.</p>
                </div>
                <div>
                  <p className="font-semibold text-[#30283E]">Orienté pipeline</p>
                  <p className="mt-0.5">Actions priorisées sur les leads qualifiés.</p>
                </div>
                <div>
                  <p className="font-semibold text-[#30283E]">Confidentialité garantie</p>
                  <p className="mt-0.5">Données privées, jamais revendues.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Questions fréquentes (compacte) */}
          <section id="faq" className="bg-[#F7F5FA] py-12 lg:py-14">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#5B48B6]">Questions fréquentes</p>
                  <h2 className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[#30283E]">
                    Tout savoir en un coup d’œil
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onOpenExpertModal}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#5B48B6] hover:underline underline-offset-4 self-start sm:self-auto"
                >
                  <span>Une question spécifique ? Échanger avec un expert</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-6 divide-y divide-[#D9DCEB] rounded-[18px] border border-[#D9DCEB] bg-white">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  const panelId = `faq-panel-${idx}`;
                  return (
                    <div key={item.question}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F7F5FA]/70 transition-colors"
                      >
                        <span className="text-sm font-semibold text-[#30283E]">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#5E5570] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#8270D8]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div id={panelId} className="px-5 pb-4 text-sm leading-relaxed text-[#5E5570]">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </>
      )}

      {/* PAGE 2 : INTELLIGENCE & MÉTHODE ALLÉGÉE */}
      {activePage === 'intelligence' && (
        <>
          <section
            id="fonctionnement"
            className="bg-[#F7F5FA] py-10 lg:py-14 border-b border-[#D9DCEB]"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-[#5B48B6]">Growth Intelligence</p>
                  <h1 className="mt-1.5 font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#30283E] text-balance">
                    Trois étapes pour structurer votre acquisition B2B
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigatePage('diagnostic')}
                  className="inline-flex items-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
                >
                  <span>Lancer mon diagnostic</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                <article className="gp-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums">
                      01. Analysez
                    </span>
                    <ClipboardList className="h-4 w-4 text-[#8270D8]" />
                  </div>
                  <h2 className="mt-3 text-base font-bold text-[#30283E]">
                    Décrivez votre profil en 2 étapes
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">
                    Secteur, taille, canaux actuels, objectif prioritaire et point de friction.
                  </p>
                </article>

                <article className="gp-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums">
                      02. Découvrez
                    </span>
                    <Cpu className="h-4 w-4 text-[#8270D8]" />
                  </div>
                  <h2 className="mt-3 text-base font-bold text-[#30283E]">
                    Recevez votre diagnostic sur 5 axes
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">
                    Score de maturité argumenté sur 100 et trois leviers calibrés pour votre PME.
                  </p>
                </article>

                <article className="gp-card p-6">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums">
                      03. Développez
                    </span>
                    <Target className="h-4 w-4 text-[#8270D8]" />
                  </div>
                  <h2 className="mt-3 text-base font-bold text-[#30283E]">
                    Passez à l’action sur 30 jours
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">
                    Plan hebdomadaire, assistant IA dédié et appui d’un expert humain à la demande.
                  </p>
                </article>
              </div>
            </div>
          </section>

          <section id="solutions" className="bg-white py-12 lg:py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#5B48B6]">Outils inclus</p>
                <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#30283E] text-balance">
                  Tout pour piloter votre croissance au quotidien
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/60 p-6">
                  <div className="flex items-center gap-2.5 text-[#5B48B6]">
                    <BarChart3 className="h-4 w-4" />
                    <span className="text-xs font-semibold">Diagnostic multi-domaines</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-[#30283E]">
                    Évaluation sur 5 piliers B2B
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">
                    Acquisition, SEO &amp; GEO (moteurs IA), contenu, automatisation CRM et
                    performance reçoivent un score commenté sans données inventées.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-4 border-t border-[#D9DCEB] pt-3 text-xs text-[#5E5570]">
                    <span className="inline-flex items-center gap-1.5">
                      <Search className="h-3.5 w-3.5 text-[#8270D8]" />
                      Google &amp; GEO
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Workflow className="h-3.5 w-3.5 text-[#8270D8]" />
                      CRM &amp; KPI recommandés
                    </span>
                  </div>
                </div>

                <div className="rounded-[18px] border border-[#D9DCEB] bg-[#E8E2F5]/35 p-6">
                  <div className="flex items-center gap-2.5 text-[#5B48B6]">
                    <CalendarDays className="h-4 w-4" />
                    <span className="text-xs font-semibold">Growth Planner 30 jours</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-[#30283E]">
                    Priorités de la semaine et suivi concret
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">
                    Retrouvez vos trois priorités immédiates et cochez vos actions sur 4 semaines
                    avec durées estimées et indicateurs associés.
                  </p>
                </div>

                <div className="rounded-[18px] border border-[#D9DCEB] bg-white p-6">
                  <div className="flex items-center gap-2.5 text-[#5B48B6]">
                    <Bot className="h-4 w-4" />
                    <span className="text-xs font-semibold">Assistant IA contextualisé</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-[#30283E]">
                    Un copilote qui connaît votre diagnostic
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">
                    Rédigez vos messages LinkedIn, e-mails B2B et priorisez vos actions sans
                    repartir de zéro.
                  </p>
                </div>

                <div className="rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/60 p-6">
                  <div className="flex items-center gap-2.5 text-[#5B48B6]">
                    <Download className="h-4 w-4" />
                    <span className="text-xs font-semibold">Restitution &amp; approche hybride</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-[#30283E]">
                    Export PDF &amp; relais expert humain
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">
                    Téléchargez votre rapport PDF et sollicitez un accompagnement humain dès que
                    vous souhaitez accélérer la mise en œuvre.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA] p-5 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-4 overflow-hidden rounded-[12px] border border-[#D9DCEB] bg-white">
                  <img
                    src={teamDigitalDuoImg}
                    alt="Deux consultantes GrowthPilot AI analysant des tableaux de bord d'acquisition B2B"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                <div className="lg:col-span-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1 max-w-md">
                    <p className="text-xs font-semibold text-[#5B48B6]">
                      IA + regard humain à Paris
                    </p>
                    <p className="text-sm font-semibold text-[#30283E]">
                      Prêt à tester la plateforme ou à travailler avec nos équipes ?
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onNavigatePage('services')}
                      className="rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#30283E] hover:bg-[#E8E2F5]/60 transition-colors"
                    >
                      Voir Services &amp; Consulting
                    </button>
                    <button
                      type="button"
                      onClick={onOpenExpertModal}
                      className="rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#30283E] hover:bg-[#E8E2F5]/60 transition-colors"
                    >
                      Échanger avec un expert
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigatePage('diagnostic')}
                      className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#8270D8] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
                    >
                      <span>Diagnostic gratuit</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* PAGE 3 : SERVICES & CONSULTING UNIFIÉS AVEC FILTRES */}
      {activePage === 'services' && (
        <CommercialCatalogSection
          services={catalogServices}
          consultingOffers={consultingOffers}
          settings={commercialSettings}
          selectedServiceIds={savedWorkspace.selectedServiceIds}
          onInspectService={onInspectService}
          onToggleService={onToggleService}
          onOpenSelectionCheckout={onOpenSelectionCheckout}
          onSelectConsultingOffer={onSelectConsultingOffer}
          onOpenCustomQuoteWithDomains={onOpenCustomQuoteWithDomains}
        />
      )}

      {/* PAGE 6 : DIAGNOSTIC IA */}
      {activePage === 'diagnostic' && (
        <section id="diagnostic" className="bg-white py-10 lg:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4 space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#5B48B6]">Diagnostic IA gratuit</p>
                  <h1 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#30283E] text-balance">
                    Obtenez votre diagnostic marketing personnalisé
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-[#5E5570]">
                    Complétez les deux étapes ci-contre. Les champs facultatifs affinent votre plan
                    sans jamais bloquer l’analyse.
                  </p>
                </div>

                <div className="space-y-3 border-t border-[#D9DCEB] pt-5 text-sm text-[#30283E]">
                  <div className="flex items-start gap-2.5">
                    <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#8270D8]" />
                    <span>Score de maturité sur 100 et évaluation de 5 domaines</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#8270D8]" />
                    <span>3 recommandations prioritaires et plan d’action 30 jours</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <BarChart3 className="mt-0.5 h-4 w-4 shrink-0 text-[#8270D8]" />
                    <span>Assistant IA contextualisé et export PDF inclus</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8">
                <div className="rounded-[20px] border border-[#D9DCEB] bg-[#F7F5FA]/75 p-6 sm:p-8 shadow-(--shadow-soft)">
                  {/* Barre de progression */}
                  <div className="border-b border-[#D9DCEB] pb-5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#30283E]">
                        Étape {step} sur 2 <span aria-hidden="true">·</span>{' '}
                        {step === 1 ? 'Profil de l’entreprise' : 'Situation marketing'}
                      </span>
                      <span className="font-mono text-[#5B48B6] tabular-nums">
                        {step === 1 ? '50 %' : '100 %'}
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E8E2F5]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#B7A9E8] to-[#8270D8] transition-all duration-300"
                        style={{ width: step === 1 ? '50%' : '100%' }}
                      />
                    </div>
                    <div className="mt-3 flex items-center gap-4 text-xs">
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={() => {
                          setValidationError(null);
                          setStep(1);
                        }}
                        className={`font-semibold transition-colors ${
                          step === 1 ? 'text-[#5B48B6]' : 'text-[#5E5570] hover:text-[#30283E]'
                        }`}
                      >
                        1. Entreprise
                      </button>
                      <span aria-hidden="true" className="text-[#D9DCEB]">
                        /
                      </span>
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={handleGoToStep2}
                        className={`font-semibold transition-colors ${
                          step === 2 ? 'text-[#5B48B6]' : 'text-[#5E5570] hover:text-[#30283E]'
                        }`}
                      >
                        2. Situation marketing
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                    {step === 1 ? (
                      <>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="company-name"
                              className="block text-sm font-semibold text-[#30283E]"
                            >
                              Nom de l’entreprise{' '}
                              <span className="font-normal text-[#5E5570]">(facultatif)</span>
                            </label>
                            <input
                              id="company-name"
                              type="text"
                              value={companyName}
                              onChange={(e) => setCompanyName(e.target.value)}
                              placeholder="Ex. : Atelier Lumière"
                              className="gp-input mt-2 w-full px-4 py-2.5 text-sm placeholder:text-[#5E5570]/50"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="company-website"
                              className="block text-sm font-semibold text-[#30283E]"
                            >
                              Site internet{' '}
                              <span className="font-normal text-[#5E5570]">(facultatif)</span>
                            </label>
                            <input
                              id="company-website"
                              type="text"
                              value={website}
                              onChange={(e) => setWebsite(e.target.value)}
                              placeholder="https://www.votre-entreprise.fr"
                              className="gp-input mt-2 w-full px-4 py-2.5 text-sm placeholder:text-[#5E5570]/50"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="sector-select"
                              className="block text-sm font-semibold text-[#30283E]"
                            >
                              Secteur d’activité
                            </label>
                            <select
                              id="sector-select"
                              value={sector}
                              onChange={(e) => setSector(e.target.value)}
                              className="gp-input mt-2 w-full px-4 py-2.5 text-sm"
                            >
                              {SECTORS.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="client-type-select"
                              className="block text-sm font-semibold text-[#30283E]"
                            >
                              Type de clientèle
                            </label>
                            <select
                              id="client-type-select"
                              value={clientType}
                              onChange={(e) => setClientType(e.target.value)}
                              className="gp-input mt-2 w-full px-4 py-2.5 text-sm"
                            >
                              {CLIENT_TYPES.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <span className="block text-sm font-semibold text-[#30283E]">
                            Taille de l’entreprise
                          </span>
                          <div
                            role="radiogroup"
                            aria-label="Taille de l'entreprise"
                            className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3"
                          >
                            {COMPANY_SIZES.map((size) => {
                              const selected = companySize === size;
                              return (
                                <button
                                  key={size}
                                  type="button"
                                  onClick={() => setCompanySize(size)}
                                  className={`flex items-center justify-between rounded-[12px] border px-3.5 py-2.5 text-left text-sm transition-colors min-h-[44px] ${
                                    selected
                                      ? 'border-[#8270D8] bg-[#8270D8] font-semibold text-white'
                                      : 'border-[#D9DCEB] bg-white text-[#30283E] hover:border-[#B7A9E8] hover:bg-[#E8E2F5]/40'
                                  }`}
                                >
                                  <span className="truncate">{size}</span>
                                  {selected && <Check className="h-4 w-4 shrink-0 text-white" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {validationError && (
                          <div
                            role="alert"
                            className="flex items-start gap-2.5 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                          >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{validationError}</span>
                          </div>
                        )}

                        <div className="flex items-center justify-end pt-2">
                          <button
                            type="button"
                            onClick={handleGoToStep2}
                            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-6 py-3 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
                          >
                            <span>Continuer vers la situation marketing</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="monthly-budget"
                              className="block text-sm font-semibold text-[#30283E]"
                            >
                              Budget marketing mensuel{' '}
                              <span className="font-normal text-[#5E5570]">(facultatif)</span>
                            </label>
                            <select
                              id="monthly-budget"
                              disabled={isGenerating}
                              value={monthlyBudget}
                              onChange={(e) => setMonthlyBudget(e.target.value)}
                              className="gp-input mt-2 w-full px-4 py-2.5 text-sm"
                            >
                              <option value="">Non précisé / À définir</option>
                              {BUDGET_OPTIONS.map((budget) => (
                                <option key={budget} value={budget}>
                                  {budget}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="digital-maturity"
                              className="block text-sm font-semibold text-[#30283E]"
                            >
                              Niveau de maturité digitale
                            </label>
                            <select
                              id="digital-maturity"
                              disabled={isGenerating}
                              value={digitalMaturity}
                              onChange={(e) => setDigitalMaturity(e.target.value)}
                              className="gp-input mt-2 w-full px-4 py-2.5 text-sm"
                            >
                              {DIGITAL_MATURITY_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <span className="block text-sm font-semibold text-[#30283E]">
                            Canaux d’acquisition utilisés{' '}
                            <span className="font-normal text-[#5E5570]">(sélection multiple)</span>
                          </span>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {CHANNEL_OPTIONS.map((channel) => {
                              const active = acquisitionChannels.includes(channel);
                              return (
                                <button
                                  key={channel}
                                  type="button"
                                  disabled={isGenerating}
                                  onClick={() => toggleChannel(channel)}
                                  className={`inline-flex items-center gap-1.5 rounded-[12px] border px-3 py-2 text-xs font-medium transition-colors ${
                                    active
                                      ? 'border-[#8270D8] bg-[#8270D8] text-white'
                                      : 'border-[#D9DCEB] bg-white text-[#30283E] hover:border-[#B7A9E8] hover:bg-[#E8E2F5]/40'
                                  }`}
                                >
                                  {active && <Check className="h-3.5 w-3.5 text-white" />}
                                  <span>{channel}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="primary-goal"
                            className="block text-sm font-semibold text-[#30283E]"
                          >
                            Objectif commercial prioritaire
                          </label>
                          <input
                            id="primary-goal"
                            type="text"
                            required
                            disabled={isGenerating}
                            value={primaryGoal}
                            onChange={(e) => setPrimaryGoal(e.target.value)}
                            placeholder="Ex. : Doubler notre volume de leads B2B qualifiés sur les 6 prochains mois"
                            className="gp-input mt-2 w-full px-4 py-2.5 text-sm placeholder:text-[#5E5570]/50 disabled:bg-[#F7F5FA]"
                          />
                          <div className="mt-2 flex flex-wrap gap-2">
                            {GOAL_SUGGESTIONS.map((suggestion) => (
                              <button
                                key={suggestion}
                                type="button"
                                disabled={isGenerating}
                                onClick={() => setPrimaryGoal(suggestion)}
                                className="rounded-[10px] border border-[#D9DCEB] bg-white px-2.5 py-1.5 text-xs text-[#5E5570] hover:border-[#8270D8] hover:text-[#30283E] transition-colors text-left"
                              >
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="main-challenge"
                            className="block text-sm font-semibold text-[#30283E]"
                          >
                            Principale difficulté rencontrée
                          </label>
                          <textarea
                            id="main-challenge"
                            rows={3}
                            required
                            disabled={isGenerating}
                            value={mainChallenge}
                            onChange={(e) => setMainChallenge(e.target.value)}
                            placeholder="Décrivez brièvement ce qui freine aujourd’hui votre acquisition ou votre conversion..."
                            className="gp-input mt-2 w-full px-4 py-2.5 text-sm placeholder:text-[#5E5570]/50 disabled:bg-[#F7F5FA]"
                          />
                          <div className="mt-2 flex flex-wrap gap-2">
                            {CHALLENGE_SUGGESTIONS.map((suggestion, idx) => (
                              <button
                                key={suggestion}
                                type="button"
                                disabled={isGenerating}
                                onClick={() => setMainChallenge(suggestion)}
                                className="rounded-[10px] border border-[#D9DCEB] bg-white px-2.5 py-1.5 text-xs text-[#5E5570] hover:border-[#8270D8] hover:text-[#30283E] transition-colors text-left"
                              >
                                Exemple {idx + 1} : {suggestion.slice(0, 56)}…
                              </button>
                            ))}
                          </div>
                        </div>

                        {(validationError || error) && (
                          <div
                            role="alert"
                            className="flex items-start gap-2.5 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                          >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{validationError || error}</span>
                          </div>
                        )}

                        {isGenerating && (
                          <div
                            aria-live="polite"
                            className="rounded-[16px] border border-[#B7A9E8] bg-white p-5 flex items-center gap-4 shadow-xs"
                          >
                            <OrbitLoader size="md" />
                            <div>
                              <p className="text-sm font-semibold text-[#30283E]">
                                Analyse Gemini en cours pour votre entreprise…
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-[#5E5570]">
                                Évaluation de vos cinq domaines clés, formulation de trois
                                recommandations personnalisées et construction de votre plan 30
                                jours.
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                          <button
                            type="button"
                            disabled={isGenerating}
                            onClick={() => {
                              setValidationError(null);
                              setStep(1);
                            }}
                            className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-3 text-sm font-medium text-[#30283E] hover:bg-[#E8E2F5]/50 disabled:opacity-60 transition-colors"
                          >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Étape précédente</span>
                          </button>

                          <button
                            type="submit"
                            disabled={isGenerating}
                            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-6 py-3.5 text-sm font-semibold text-white shadow-xs hover:bg-[#6E5BC7] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>
                              {isGenerating ? 'Analyse en cours…' : 'Générer mon diagnostic'}
                            </span>
                            {!isGenerating && <ArrowRight className="h-4 w-4" />}
                          </button>
                        </div>
                      </>
                    )}
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
