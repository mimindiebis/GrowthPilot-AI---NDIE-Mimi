import { useRef, useState } from 'react';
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
  Compass,
  Cpu,
  Download,
  Layers,
  Pause,
  Play,
  Search,
  Target,
  TrendingUp,
  Users,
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
import { OrbitLoader } from './BrandMark';
import { CommercialCatalogSection } from './CommercialCatalogSection';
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
  'Moins de 10 salariés',
  '10 à 25 salariés',
  '26 à 50 salariés',
  '51 à 100 salariés',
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
  {
    short: 'Plus de leads qualifiés',
    full: 'Générer plus de leads qualifiés chaque mois',
  },
  {
    short: 'Cycle de vente plus court',
    full: 'Réduire le coût d’acquisition et raccourcir le cycle de vente',
  },
  {
    short: 'Prospection prévisible',
    full: 'Structurer une prospection B2B prévisible hors réseau personnel',
  },
];

const CHALLENGE_SUGGESTIONS = [
  {
    short: 'Peu de RDV qualifiés',
    full: 'Nos actions marketing génèrent peu de rendez-vous commerciaux qualifiés et nous manquons de visibilité sur le ROI.',
  },
  {
    short: 'Dépendance au réseau',
    full: 'Notre prospection repose uniquement sur les commerciaux sans flux entrant régulier via LinkedIn ou le SEO.',
  },
  {
    short: 'Conversion & suivi KPI',
    full: 'Nous avons du mal à convertir les demandes entrantes en opportunités signées et à mesurer nos KPI.',
  },
];

const VALUE_HIGHLIGHTS = [
  {
    number: '01',
    title: 'Score de clarté / 100',
    description: 'Identifiez en 30 secondes vos leviers d’acquisition les plus rentables.',
  },
  {
    number: '02',
    title: 'Feuille de route 30 jours',
    description: 'Des actions hebdomadaires concrètes, sans jargon ni superflu.',
  },
  {
    number: '03',
    title: 'IA + Experts parisiens',
    description: 'Un copilote quotidien et des consultants mobilisables à la carte.',
  },
];

const METHOD_5_STEPS = [
  {
    number: '01',
    title: 'Profil express',
    timing: '30 secondes',
    detail: 'Secteur, taille d’entreprise, canaux actifs et priorité commerciale.',
  },
  {
    number: '02',
    title: 'Audit sur 5 piliers',
    timing: 'Score / 100',
    detail: 'Évaluation IA argumentée de vos 5 leviers d’acquisition sans jargon.',
  },
  {
    number: '03',
    title: 'Plan d’action 30 jours',
    timing: '4 semaines',
    detail: '3 priorités immédiates déclinées en actions hebdomadaires concrètes.',
  },
  {
    number: '04',
    title: 'Production IA guidée',
    timing: 'Livrables prêts',
    detail: 'Messages LinkedIn, séquences e-mail et pages rédigés sur votre contexte.',
  },
  {
    number: '05',
    title: 'Pilotage & relais humain',
    timing: 'Paris 16e & visio',
    detail: 'Suivi de vos KPI, export PDF et appui d’un consultant senior à la carte.',
  },
];

const FIVE_PILLARS = [
  {
    number: '01',
    title: 'Acquisition & Prospection',
    detail: 'Flux de rendez-vous qualifiés, ciblage ICP, LinkedIn et séquences outbound.',
  },
  {
    number: '02',
    title: 'SEO & Visibilité GEO',
    detail: 'Positionnement Google B2B et citabilité dans les réponses des moteurs IA.',
  },
  {
    number: '03',
    title: 'Contenu & Communication',
    detail: 'Proposition de valeur claire, preuves clients et prise de parole experte.',
  },
  {
    number: '04',
    title: 'Automatisation & CRM',
    detail: 'Centralisation des leads, workflows de relance et propreté du pipeline.',
  },
  {
    number: '05',
    title: 'Mesure de la performance',
    detail: 'Coût d’acquisition, taux de transformation et tableau de bord direction.',
  },
];

const PLATFORM_TOOLS = [
  {
    name: 'Moteur de diagnostic 5 piliers',
    detail: 'Calcule votre score / 100 et isole vos 3 blocages prioritaires.',
  },
  {
    name: 'Growth Planner 30 jours',
    detail: 'Feuille de route interactive semaine par semaine avec durées estimées.',
  },
  {
    name: 'Assistant IA contextualisé',
    detail: 'Rédige vos messages LinkedIn, e-mails de prospection et pages offres.',
  },
  {
    name: 'Référentiel KPI & Export PDF',
    detail: 'Synthèse prête à partager avec votre direction ou vos équipes commerciales.',
  },
];

const CLIENT_STACK_TOOLS = [
  'LinkedIn & Sales Navigator',
  'HubSpot / Pipedrive / Notion',
  'Google Search Console',
  'GA4 / Matomo',
  'Outils d’e-mailing B2B',
];

const EXPECTED_RESULTS = [
  {
    horizon: 'En 30 secondes',
    title: 'Clarté stratégique immédiate',
    detail: 'Un score sur 100 argumenté, la note de chacun des 5 piliers et vos 3 priorités.',
  },
  {
    horizon: 'À 30 jours',
    title: 'Exécution cadrée sans dispersion',
    detail: 'Plan hebdomadaire suivi pas à pas, premiers messages lancés et KPI définis.',
  },
  {
    horizon: 'À 90 jours (avec relais conseil)',
    title: 'Pipeline B2B structuré et mesurable',
    detail: 'Séquences actives, CRM fiabilisé et réduction du temps passé en tâches manuelles.',
  },
];

const ACCOMPANYING_TEAM = [
  {
    role: 'La Fondatrice & Direction Conseil',
    focus: 'Cadrage dirigeant, positionnement B2B et arbitrage des priorités commerciales.',
  },
  {
    role: 'Consultants Acquisition & Outbound',
    focus: 'Prospection LinkedIn, séquences multi-canales et conversion en rendez-vous.',
  },
  {
    role: 'Spécialistes SEO / GEO & Contenu',
    focus: 'Visibilité Google, présence dans les réponses IA et calendrier éditorial.',
  },
  {
    role: 'Architectes CRM & Analytics',
    focus: 'Déploiement HubSpot/Pipedrive, automatisations RGPD et tableaux de bord KPI.',
  },
];

const FAQ_ITEMS = [
  {
    question: "À qui s'adresse GrowthPilot AI ?",
    answer:
      'Aux dirigeantes, fondateurs et équipes commerciales de PME B2B qui veulent structurer leur acquisition sans complexité.',
  },
  {
    question: 'Combien de temps prend le diagnostic ?',
    answer:
      'Moins de 30 secondes en deux étapes rapides pour obtenir votre score sur 100, l’analyse des 5 piliers et votre plan d’action.',
  },
  {
    question: 'Est-ce vraiment gratuit et sans engagement ?',
    answer:
      'Oui. Le diagnostic IA, le plan sur 30 jours, l’assistant et l’export PDF sont 100 % gratuits. L’accompagnement humain à Paris 16e ou en visio reste optionnel.',
  },
  {
    question: 'Mes données restent-elles confidentielles ?',
    answer:
      'Oui. Vos réponses servent uniquement à générer votre espace privé et ne sont jamais partagées ni revendues.',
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
  const [isVideoPaused, setIsVideoPaused] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [videoBufferPct, setVideoBufferPct] = useState(12);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  const handleVideoProgress = () => {
    const video = heroVideoRef.current;
    if (!video || !video.duration || video.buffered.length === 0) return;
    const bufferedEnd = video.buffered.end(video.buffered.length - 1);
    const pct = Math.min(100, Math.max(12, Math.round((bufferedEnd / video.duration) * 100)));
    setVideoBufferPct(pct);
  };

  const toggleHeroVideo = () => {
    const video = heroVideoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsVideoPaused(false);
    } else {
      video.pause();
      setIsVideoPaused(true);
    }
  };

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
            className="relative flex min-h-[calc(100svh-6.5rem)] lg:min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden bg-[#201830] border-b border-[#D9DCEB]"
          >
            {/* Vidéo plein écran en arrière-plan illustrant le concept, l'atelier parisien et l'accompagnement */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <video
                ref={heroVideoRef}
                className="h-full w-full object-cover"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                poster="/videos/hero-poster.jpg"
                onProgress={handleVideoProgress}
                onCanPlay={() => {
                  setVideoBufferPct(100);
                  setIsVideoReady(true);
                }}
                onPlaying={() => setIsVideoReady(true)}
              >
                <source src="/videos/hero-concept.mp4?v=2" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-r from-[#1D162B]/84 via-[#261E38]/62 to-[#1D162B]/32" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1D162B]/75 via-transparent to-[#1D162B]/30" />
              {!isVideoReady && (
                <div className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
                  <div
                    className="h-full bg-[#B7A9E8] transition-all duration-300"
                    style={{ width: `${videoBufferPct}%` }}
                  />
                </div>
              )}
            </div>

            <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              <div>
                {hasSavedDiagnostic && savedWorkspace.lastDiagnostic && (
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-white/20 bg-white/95 px-4 py-2.5 text-xs sm:text-sm shadow-sm backdrop-blur-md">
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
              </div>

              <div className="my-auto max-w-3xl py-8">
                <p className="text-xs font-semibold tracking-wide text-[#D8CEF6]">
                  Think Growth. Powered by AI.
                </p>

                <h1 className="mt-3 font-editorial text-[clamp(2.45rem,5vw,4.35rem)] font-semibold leading-[1.06] tracking-tight text-white text-balance drop-shadow-xs">
                  Transformez vos ambitions en croissance.
                </h1>

                <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-[#F1ECF9]/95">
                  L’IA stratégique et nos experts parisiens pour structurer votre acquisition B2B en
                  30 jours.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onNavigatePage('diagnostic')}
                    className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-[#6E5BC7] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7A9E8]"
                  >
                    <span>Démarrer mon diagnostic gratuit</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigatePage('services')}
                    className="inline-flex items-center justify-center rounded-[12px] border border-white/35 bg-white/15 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/25 transition-colors whitespace-nowrap shrink-0"
                  >
                    Services &amp; Consulting
                  </button>
                </div>

                <p className="mt-6 text-xs text-[#E8E2F5]/90">
                  Résultat en 30 secondes <span aria-hidden="true">·</span> Plan d’action 30 jours{' '}
                  <span aria-hidden="true">·</span> Sans inscription
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-4 text-xs text-[#E8E2F5]/90">
                <div className="flex items-center gap-4">
                  <span>PME B2B · Paris 16e &amp; distanciel</span>
                  <button
                    type="button"
                    onClick={toggleHeroVideo}
                    aria-label={
                      isVideoPaused
                        ? 'Lire la vidéo d’arrière-plan'
                        : 'Mettre la vidéo d’arrière-plan en pause'
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20 transition-colors"
                  >
                    {isVideoPaused ? (
                      <>
                        <Play className="h-3 w-3" />
                        <span>Lire</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3 w-3" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>
                </div>

                <a
                  href="#accueil-contenu"
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#D8CEF6] transition-colors"
                >
                  <span>Découvrir la méthode</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </section>

          {/* Bande unique Constat & Valeur */}
          <section
            id="accueil-contenu"
            className="bg-white py-12 lg:py-16 border-b border-[#D9DCEB]"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold text-[#5B48B6]">Conçu pour les PME B2B</p>
                  <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#30283E] text-balance">
                    Passer des suppositions à un plan marketing lisible en 30 jours
                  </h2>
                </div>
                <a
                  href="#methode-5-etapes"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B48B6] hover:underline underline-offset-4 self-start lg:self-auto"
                >
                  <span>Voir la méthode en 5 étapes</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {VALUE_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.number}
                    className="rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/60 p-5"
                  >
                    <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums">
                      {item.number}.
                    </span>
                    <h3 className="mt-1.5 text-base font-bold text-[#30283E]">{item.title}</h3>
                    <p className="mt-1 text-sm text-[#5E5570]">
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

          {/* PARTIE DÉDIÉE : MÉTHODE EN 5 ÉTAPES, 5 PILIERS, OUTILS, RÉSULTATS & ÉQUIPE */}
          <section
            id="methode-5-etapes"
            className="bg-[#F7F5FA] py-12 lg:py-16 border-b border-[#D9DCEB]"
          >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
              {/* 1. La méthode en 5 étapes */}
              <div className="space-y-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold text-[#5B48B6]">
                      La méthode GrowthPilot AI en 5 étapes
                    </p>
                    <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#30283E] text-balance">
                      Du diagnostic express à l’exécution pilotée, sans friction
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigatePage('diagnostic')}
                    className="inline-flex items-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
                  >
                    <span>Démarrer à l’étape 01</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
                  {METHOD_5_STEPS.map((item) => (
                    <div
                      key={item.number}
                      className="flex flex-col justify-between rounded-[16px] border border-[#D9DCEB] bg-white p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums">
                            {item.number}.
                          </span>
                          <span className="text-[11px] font-medium text-[#5E5570]">
                            {item.timing}
                          </span>
                        </div>
                        <h3 className="mt-2.5 text-sm font-bold text-[#30283E]">{item.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#5E5570]">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Les 5 piliers analysés + Quels outils ? */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-between rounded-[20px] border border-[#D9DCEB] bg-white p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#5B48B6]">
                      <Layers className="h-4 w-4" />
                      <span>Les 5 piliers évalués</span>
                    </div>
                    <h3 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold text-[#30283E]">
                      Cinq domaines clés passés au crible
                    </h3>

                    <div className="mt-5 divide-y divide-[#D9DCEB]">
                      {FIVE_PILLARS.map((pillar) => (
                        <div
                          key={pillar.number}
                          className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                        >
                          <div className="flex items-baseline gap-2.5 shrink-0">
                            <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums">
                              {pillar.number}.
                            </span>
                            <span className="text-sm font-bold text-[#30283E]">{pillar.title}</span>
                          </div>
                          <p className="text-xs sm:text-right text-[#5E5570]">{pillar.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between rounded-[20px] border border-[#D9DCEB] bg-white p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#5B48B6]">
                      <Cpu className="h-4 w-4" />
                      <span>Quels outils ?</span>
                    </div>
                    <h3 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold text-[#30283E]">
                      4 outils inclus + votre stack existante
                    </h3>

                    <div className="mt-4 space-y-3">
                      {PLATFORM_TOOLS.map((tool) => (
                        <div
                          key={tool.name}
                          className="rounded-[12px] border border-[#D9DCEB]/80 bg-[#F7F5FA]/70 px-3.5 py-2.5"
                        >
                          <p className="text-xs font-bold text-[#30283E]">{tool.name}</p>
                          <p className="mt-0.5 text-xs text-[#5E5570]">{tool.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#D9DCEB] pt-4">
                    <p className="text-[11px] font-semibold text-[#5B48B6]">
                      Outils clients structurés lors des audits :
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5E5570]">
                      {CLIENT_STACK_TOOLS.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. Quels résultats ? + Qui accompagne les clients ? */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
                <div className="lg:col-span-5 flex flex-col justify-between rounded-[20px] border border-[#D9DCEB] bg-white p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#5B48B6]">
                      <TrendingUp className="h-4 w-4" />
                      <span>Quels résultats ?</span>
                    </div>
                    <h3 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold text-[#30283E]">
                      Des livrables concrets à chaque cap
                    </h3>

                    <div className="mt-5 space-y-4">
                      {EXPECTED_RESULTS.map((res) => (
                        <div
                          key={res.horizon}
                          className="border-b border-[#D9DCEB]/80 pb-3.5 last:border-b-0 last:pb-0"
                        >
                          <p className="text-[11px] font-semibold text-[#5B48B6]">{res.horizon}</p>
                          <p className="mt-0.5 text-sm font-bold text-[#30283E]">{res.title}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#5E5570]">
                            {res.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between rounded-[20px] border border-[#D9DCEB] bg-white p-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#5B48B6]">
                        <Users className="h-4 w-4" />
                        <span>Qui vous accompagne ?</span>
                      </div>
                      <span className="text-xs text-[#5E5570]">
                        Paris 16e (210 Av. de Versailles) &amp; visio
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-editorial text-xl sm:text-2xl font-semibold text-[#30283E]">
                      La fondatrice et une équipe pluridisciplinaire senior
                    </h3>

                    <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {ACCOMPANYING_TEAM.map((member) => (
                        <div
                          key={member.role}
                          className="rounded-[14px] border border-[#D9DCEB] bg-[#F7F5FA]/60 p-3.5"
                        >
                          <p className="text-xs font-bold text-[#30283E]">{member.role}</p>
                          <p className="mt-1 text-xs leading-relaxed text-[#5E5570]">
                            {member.focus}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D9DCEB] pt-4">
                    <p className="text-xs text-[#5E5570]">
                      Session 1h (180 € HT) <span aria-hidden="true">·</span> Audits par pilier{' '}
                      <span aria-hidden="true">·</span> Pilotage mensuel
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={onOpenExpertModal}
                        className="rounded-[10px] border border-[#D9DCEB] bg-white px-3.5 py-2 text-xs font-semibold text-[#30283E] hover:bg-[#E8E2F5]/50 transition-colors whitespace-nowrap shrink-0"
                      >
                        Échanger avec un expert
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigatePage('services')}
                        className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#8270D8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#6E5BC7] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Voir les tarifs &amp; formats</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Questions fréquentes (compacte) */}
          <section id="faq" className="bg-white py-12 lg:py-14">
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
                    Une méthode en 5 étapes, du diagnostic à l’exécution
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

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {METHOD_5_STEPS.map((item) => (
                  <article key={item.number} className="gp-card p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums">
                        {item.number}.
                      </span>
                      <span className="text-[11px] font-medium text-[#5E5570]">{item.timing}</span>
                    </div>
                    <h2 className="mt-2.5 text-sm font-bold text-[#30283E]">{item.title}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#5E5570]">{item.detail}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section id="solutions" className="bg-white py-12 lg:py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#5B48B6]">Outils inclus</p>
                <h2 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#30283E] text-balance">
                  L’essentiel pour piloter votre acquisition
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/60 p-5">
                  <div className="flex items-center gap-2 text-[#5B48B6]">
                    <BarChart3 className="h-4 w-4" />
                    <span className="text-xs font-semibold">Diagnostic 5 piliers</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-[#30283E]">
                    Acquisition, SEO/GEO, Contenu, CRM &amp; KPI
                  </h3>
                  <p className="mt-1 text-sm text-[#5E5570]">
                    Un score clair par domaine pour savoir où concentrer vos efforts.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 border-t border-[#D9DCEB] pt-3 text-xs text-[#5E5570]">
                    <span className="inline-flex items-center gap-1.5">
                      <Search className="h-3.5 w-3.5 text-[#8270D8]" />
                      Google &amp; GEO
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Workflow className="h-3.5 w-3.5 text-[#8270D8]" />
                      KPI recommandés
                    </span>
                  </div>
                </div>

                <div className="rounded-[18px] border border-[#D9DCEB] bg-[#E8E2F5]/35 p-5">
                  <div className="flex items-center gap-2 text-[#5B48B6]">
                    <CalendarDays className="h-4 w-4" />
                    <span className="text-xs font-semibold">Growth Planner 30 jours</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-[#30283E]">
                    Vos 3 priorités de la semaine
                  </h3>
                  <p className="mt-1 text-sm text-[#5E5570]">
                    Checklist hebdomadaire avec durées estimées et suivi visuel.
                  </p>
                </div>

                <div className="rounded-[18px] border border-[#D9DCEB] bg-white p-5">
                  <div className="flex items-center gap-2 text-[#5B48B6]">
                    <Bot className="h-4 w-4" />
                    <span className="text-xs font-semibold">Assistant IA contextualisé</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-[#30283E]">
                    Messages LinkedIn, e-mails &amp; pages
                  </h3>
                  <p className="mt-1 text-sm text-[#5E5570]">
                    Générez des livrables prêts à envoyer, calibrés sur votre secteur.
                  </p>
                </div>

                <div className="rounded-[18px] border border-[#D9DCEB] bg-[#F7F5FA]/60 p-5">
                  <div className="flex items-center gap-2 text-[#5B48B6]">
                    <Download className="h-4 w-4" />
                    <span className="text-xs font-semibold">Export PDF &amp; relais Paris 16e</span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-[#30283E]">
                    Rapport partageable &amp; conseil humain
                  </h3>
                  <p className="mt-1 text-sm text-[#5E5570]">
                    Partagez votre synthèse en PDF ou sollicitez nos consultants.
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

      {/* PAGE 6 : DIAGNOSTIC IA EXPRESS & ATTRACTIF */}
      {activePage === 'diagnostic' && (
        <section id="diagnostic" className="bg-[#F7F5FA] py-8 lg:py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 lg:items-start">
              <div className="lg:col-span-4 space-y-5">
                <div>
                  <p className="text-xs font-semibold text-[#5B48B6]">
                    Diagnostic gratuit · 30 secondes
                  </p>
                  <h1 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[#30283E] text-balance">
                    Découvrez votre potentiel de croissance
                  </h1>
                  <p className="mt-2.5 text-sm text-[#5E5570]">
                    Répondez en 2 clics par étape pour débloquer votre feuille de route sur mesure.
                  </p>
                </div>

                <div className="rounded-[18px] border border-[#D9DCEB] bg-white p-5 space-y-3.5 shadow-2xs">
                  <p className="text-xs font-semibold text-[#5B48B6]">Inclus immédiatement :</p>
                  <div className="space-y-2.5 text-sm text-[#30283E]">
                    <div className="flex items-center gap-2.5">
                      <Target className="h-4 w-4 shrink-0 text-[#8270D8]" />
                      <span>Score de maturité / 100</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Compass className="h-4 w-4 shrink-0 text-[#8270D8]" />
                      <span>Plan d’action concret sur 30 jours</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <BarChart3 className="h-4 w-4 shrink-0 text-[#8270D8]" />
                      <span>Assistant IA &amp; rapport PDF</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8">
                <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-8 shadow-(--shadow-soft)">
                  {/* Barre de progression claire */}
                  <div className="border-b border-[#D9DCEB] pb-4">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={isGenerating}
                          onClick={() => {
                            setValidationError(null);
                            setStep(1);
                          }}
                          className={`transition-colors ${
                            step === 1 ? 'text-[#5B48B6]' : 'text-[#5E5570] hover:text-[#30283E]'
                          }`}
                        >
                          1. Votre entreprise
                        </button>
                        <span aria-hidden="true" className="text-[#D9DCEB]">
                          ·
                        </span>
                        <button
                          type="button"
                          disabled={isGenerating}
                          onClick={handleGoToStep2}
                          className={`transition-colors ${
                            step === 2 ? 'text-[#5B48B6]' : 'text-[#5E5570] hover:text-[#30283E]'
                          }`}
                        >
                          2. Vos objectifs
                        </button>
                      </div>
                      <span className="font-mono text-[#5B48B6] tabular-nums">
                        {step === 1 ? '50 %' : '100 %'}
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E2F5]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#B7A9E8] to-[#8270D8] transition-all duration-300"
                        style={{ width: step === 1 ? '50%' : '100%' }}
                      />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    {step === 1 ? (
                      <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                              className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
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
                              Clientèle visée
                            </label>
                            <select
                              id="client-type-select"
                              value={clientType}
                              onChange={(e) => setClientType(e.target.value)}
                              className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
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
                            className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3"
                          >
                            {COMPANY_SIZES.map((size) => {
                              const selected = companySize === size;
                              return (
                                <button
                                  key={size}
                                  type="button"
                                  onClick={() => setCompanySize(size)}
                                  className={`flex items-center justify-between rounded-[12px] border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors min-h-[42px] ${
                                    selected
                                      ? 'border-[#8270D8] bg-[#8270D8] font-semibold text-white'
                                      : 'border-[#D9DCEB] bg-[#F7F5FA]/60 text-[#30283E] hover:border-[#B7A9E8] hover:bg-[#E8E2F5]/40'
                                  }`}
                                >
                                  <span className="truncate">{size}</span>
                                  {selected && <Check className="h-4 w-4 shrink-0 text-white" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 border-t border-[#D9DCEB]/80 pt-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="company-name"
                              className="block text-xs font-semibold text-[#5E5570]"
                            >
                              Entreprise (facultatif)
                            </label>
                            <input
                              id="company-name"
                              type="text"
                              value={companyName}
                              onChange={(e) => setCompanyName(e.target.value)}
                              placeholder="Ex. : Atelier Lumière"
                              className="gp-input mt-1.5 w-full px-3.5 py-2 text-sm placeholder:text-[#5E5570]/50"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="company-website"
                              className="block text-xs font-semibold text-[#5E5570]"
                            >
                              Site web (facultatif)
                            </label>
                            <input
                              id="company-website"
                              type="text"
                              value={website}
                              onChange={(e) => setWebsite(e.target.value)}
                              placeholder="https://votre-site.fr"
                              className="gp-input mt-1.5 w-full px-3.5 py-2 text-sm placeholder:text-[#5E5570]/50"
                            />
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

                        <div className="flex items-center justify-end pt-1">
                          <button
                            type="button"
                            onClick={handleGoToStep2}
                            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-6 py-3 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
                          >
                            <span>Étape suivante</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label
                            htmlFor="primary-goal"
                            className="block text-sm font-semibold text-[#30283E]"
                          >
                            Votre priorité numéro 1
                          </label>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {GOAL_SUGGESTIONS.map((item) => {
                              const picked = primaryGoal === item.full;
                              return (
                                <button
                                  key={item.short}
                                  type="button"
                                  disabled={isGenerating}
                                  onClick={() => setPrimaryGoal(item.full)}
                                  className={`rounded-[12px] border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                                    picked
                                      ? 'border-[#8270D8] bg-[#E8E2F5] font-semibold text-[#5B48B6]'
                                      : 'border-[#D9DCEB] bg-[#F7F5FA]/60 text-[#30283E] hover:border-[#B7A9E8]'
                                  }`}
                                >
                                  {item.short}
                                </button>
                              );
                            })}
                          </div>
                          <input
                            id="primary-goal"
                            type="text"
                            required
                            disabled={isGenerating}
                            value={primaryGoal}
                            onChange={(e) => setPrimaryGoal(e.target.value)}
                            placeholder="Ou précisez votre objectif…"
                            className="gp-input mt-2 w-full px-3.5 py-2.5 text-sm placeholder:text-[#5E5570]/50 disabled:bg-[#F7F5FA]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="main-challenge"
                            className="block text-sm font-semibold text-[#30283E]"
                          >
                            Frein principal aujourd’hui
                          </label>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {CHALLENGE_SUGGESTIONS.map((item) => {
                              const picked = mainChallenge === item.full;
                              return (
                                <button
                                  key={item.short}
                                  type="button"
                                  disabled={isGenerating}
                                  onClick={() => setMainChallenge(item.full)}
                                  className={`rounded-[12px] border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                                    picked
                                      ? 'border-[#8270D8] bg-[#E8E2F5] font-semibold text-[#5B48B6]'
                                      : 'border-[#D9DCEB] bg-[#F7F5FA]/60 text-[#30283E] hover:border-[#B7A9E8]'
                                  }`}
                                >
                                  {item.short}
                                </button>
                              );
                            })}
                          </div>
                          <textarea
                            id="main-challenge"
                            rows={2}
                            required
                            disabled={isGenerating}
                            value={mainChallenge}
                            onChange={(e) => setMainChallenge(e.target.value)}
                            placeholder="Ou décrivez en une phrase votre blocage…"
                            className="gp-input mt-2 w-full px-3.5 py-2 text-sm placeholder:text-[#5E5570]/50 disabled:bg-[#F7F5FA]"
                          />
                        </div>

                        <div>
                          <span className="block text-sm font-semibold text-[#30283E]">
                            Canaux déjà actifs
                          </span>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {CHANNEL_OPTIONS.map((channel) => {
                              const active = acquisitionChannels.includes(channel);
                              return (
                                <button
                                  key={channel}
                                  type="button"
                                  disabled={isGenerating}
                                  onClick={() => toggleChannel(channel)}
                                  className={`inline-flex items-center gap-1 rounded-[10px] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                    active
                                      ? 'border-[#8270D8] bg-[#8270D8] text-white'
                                      : 'border-[#D9DCEB] bg-[#F7F5FA]/60 text-[#30283E] hover:border-[#B7A9E8]'
                                  }`}
                                >
                                  {active && <Check className="h-3 w-3 text-white" />}
                                  <span>{channel}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 border-t border-[#D9DCEB]/80 pt-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="monthly-budget"
                              className="block text-xs font-semibold text-[#5E5570]"
                            >
                              Budget mensuel (facultatif)
                            </label>
                            <select
                              id="monthly-budget"
                              disabled={isGenerating}
                              value={monthlyBudget}
                              onChange={(e) => setMonthlyBudget(e.target.value)}
                              className="gp-input mt-1.5 w-full px-3.5 py-2 text-sm"
                            >
                              <option value="">À définir</option>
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
                              className="block text-xs font-semibold text-[#5E5570]"
                            >
                              Maturité digitale
                            </label>
                            <select
                              id="digital-maturity"
                              disabled={isGenerating}
                              value={digitalMaturity}
                              onChange={(e) => setDigitalMaturity(e.target.value)}
                              className="gp-input mt-1.5 w-full px-3.5 py-2 text-sm"
                            >
                              {DIGITAL_MATURITY_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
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
                            className="rounded-[16px] border border-[#B7A9E8] bg-[#F7F5FA] p-4 flex items-center gap-4"
                          >
                            <OrbitLoader size="md" />
                            <div>
                              <p className="text-sm font-semibold text-[#30283E]">
                                Préparation de votre plan 30 jours…
                              </p>
                              <p className="mt-0.5 text-xs text-[#5E5570]">
                                Calcul du score sur 100 et priorisation de vos actions.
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
                            className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-sm font-medium text-[#30283E] hover:bg-[#E8E2F5]/50 disabled:opacity-60 transition-colors"
                          >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Retour</span>
                          </button>

                          <button
                            type="submit"
                            disabled={isGenerating}
                            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-6 py-3.5 text-sm font-semibold text-white shadow-xs hover:bg-[#6E5BC7] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>
                              {isGenerating ? 'Analyse en cours…' : 'Découvrir mon diagnostic gratuit'}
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
