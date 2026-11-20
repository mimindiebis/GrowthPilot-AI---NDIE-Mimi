import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  Info,
  LayoutDashboard,
  Lightbulb,
  Plus,
  RotateCcw,
  ShoppingBag,
  Target,
  Users,
} from 'lucide-react';
import type { AssistantMessage, UserWorkspaceState } from '../types/diagnostic';
import type {
  CommercialSettings,
  CompanyBillingProfile,
  PublicCommercialService,
} from '../types/commercial';
import {
  countTotalPlanActions,
  getActionId,
  getWeeklyPriorityActions,
} from '../utils/storage';
import { calculateTtc, formatCurrencyEur, formatVatPercentage } from '../utils/pricing';
import { downloadDiagnosticPdf } from '../utils/pdfExport';
import { AssistantPanel } from './AssistantPanel';
import { BrandMark } from './BrandMark';
import { ClientCommercialPanel } from './ClientCommercialPanel';
import { ExpertConnectSection } from './ExpertConnectSection';

export type WorkspaceTab =
  | 'overview'
  | 'analysis'
  | 'recommendations'
  | 'plan'
  | 'assistant'
  | 'commercial'
  | 'expert';

interface WorkspaceViewProps {
  workspace: UserWorkspaceState;
  activeTab: WorkspaceTab;
  catalogServices: PublicCommercialService[];
  commercialSettings: CommercialSettings;
  onChangeTab: (tab: WorkspaceTab) => void;
  onToggleAction: (actionId: string) => void;
  onAppendAssistantMessages: (messages: AssistantMessage[]) => void;
  onToggleService: (serviceId: string) => void;
  onInspectService: (service: PublicCommercialService) => void;
  onOpenParcoursA: () => void;
  onOpenParcoursB: () => void;
  onSaveCompanyProfile: (profile: CompanyBillingProfile) => void;
  onStartNewDiagnostic: () => void;
  onEditDiagnostic: () => void;
  onBackToLanding: () => void;
}

const SIDEBAR_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Vue d’ensemble', icon: LayoutDashboard },
  { id: 'analysis', label: 'Analyse & Domaines', icon: BarChart3 },
  { id: 'recommendations', label: 'Recommandations', icon: Lightbulb },
  { id: 'plan', label: 'Plan d’action 30 j', icon: CalendarDays },
  { id: 'assistant', label: 'Assistant IA', icon: Bot },
  { id: 'commercial', label: 'Devis & Commandes', icon: ShoppingBag },
  { id: 'expert', label: 'Accompagnement', icon: Users },
];

export function WorkspaceView({
  workspace,
  activeTab,
  catalogServices,
  commercialSettings,
  onChangeTab,
  onToggleAction,
  onAppendAssistantMessages,
  onToggleService,
  onInspectService,
  onOpenParcoursA,
  onOpenParcoursB,
  onSaveCompanyProfile,
  onStartNewDiagnostic,
  onEditDiagnostic,
  onBackToLanding,
}: WorkspaceViewProps) {
  const [selectedWeek, setSelectedWeek] = useState<number | 'all'>('all');
  const data = workspace.lastDiagnostic;

  const totalActions = countTotalPlanActions(data);
  const completedCount = data
    ? data.diagnostic.growthPlan30Days.reduce((acc, week) => {
        return (
          acc +
          week.actions.filter((act, idx) =>
            workspace.completedActionIds.includes(getActionId(week.weekNumber, idx, act.name)),
          ).length
        );
      }, 0)
    : 0;

  const completionPct = totalActions > 0 ? Math.round((completedCount / totalActions) * 100) : 0;

  // État vide élégant si aucun diagnostic n'a encore été généré
  if (!data) {
    const emptyTabs: Array<{ id: WorkspaceTab; label: string; icon: typeof LayoutDashboard }> = [
      { id: 'overview', label: 'Diagnostic & Aperçu', icon: LayoutDashboard },
      { id: 'assistant', label: 'Assistant IA', icon: Bot },
      {
        id: 'commercial',
        label: `Devis & Sélection (${workspace.selectedServiceIds.length + workspace.trackedReferenceIds.length})`,
        icon: ShoppingBag,
      },
    ];
    const currentEmptyTab =
      activeTab === 'assistant' || activeTab === 'commercial' ? activeTab : 'overview';

    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F7F5FA] py-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D9DCEB] pb-3">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {emptyTabs.map((tab) => {
                const Icon = tab.icon;
                const active = currentEmptyTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeTab(tab.id)}
                    className={`relative inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm whitespace-nowrap transition-colors ${
                      active
                        ? 'font-semibold text-[#5B48B6]'
                        : 'font-medium text-[#5E5570] hover:text-[#30283E]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{tab.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-2 -bottom-3 h-0.5 rounded-full bg-[#8270D8]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5570] hover:text-[#30283E] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Accueil</span>
            </button>
          </div>

          {currentEmptyTab === 'overview' && (
            <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-10 shadow-(--shadow-soft)">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="max-w-xl">
                  <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#E8E2F5] border border-[#D9DCEB]">
                    <BrandMark className="h-6 w-6" variant="lilac" />
                  </div>
                  <h1 className="mt-4 font-editorial text-2xl sm:text-3xl font-semibold text-[#30283E]">
                    Votre espace de croissance est prêt
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-[#5E5570]">
                    Complétez notre diagnostic en deux étapes pour débloquer votre score sur 100,
                    vos priorités et votre plan d’action sur 30 jours.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={onStartNewDiagnostic}
                    className="inline-flex items-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
                  >
                    <span>Lancer mon diagnostic</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[#D9DCEB] pt-6 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold text-[#5B48B6]">01. Évaluation</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E5570]">
                    Score argumenté sur 100 sur 5 domaines clés.
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#5B48B6]">02. Plan 30 jours</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E5570]">
                    Actions hebdomadaires priorisées et KPI associés.
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#5B48B6]">03. Copilote &amp; Devis</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5E5570]">
                    Assistant IA dédié et sélection d’offres prête à l’envoi.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'commercial' && (
            <div className="mt-8">
              <ClientCommercialPanel
                workspace={workspace}
                services={catalogServices}
                settings={commercialSettings}
                onToggleService={onToggleService}
                onInspectService={onInspectService}
                onOpenParcoursA={onOpenParcoursA}
                onOpenParcoursB={onOpenParcoursB}
                onSaveCompanyProfile={onSaveCompanyProfile}
              />
            </div>
          )}

          {activeTab === 'assistant' && (
            <div className="mt-8">
              <AssistantPanel
                diagnosticContext={null}
                history={workspace.assistantHistory}
                completedCount={0}
                totalCount={0}
                onAppendMessages={onAppendAssistantMessages}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  const { diagnostic, input, generatedAt } = data;
  const {
    maturityEvaluation,
    strategicAnalysis,
    domainAnalyses,
    recommendations,
    growthPlan30Days,
    recommendedKpis,
  } = diagnostic;

  const formattedDate = new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(generatedAt));

  const boundedScore = Math.max(0, Math.min(100, maturityEvaluation.score));
  const weeklyTop3 = getWeeklyPriorityActions(data, workspace.completedActionIds);

  const visibleWeeks =
    selectedWeek === 'all'
      ? growthPlan30Days
      : growthPlan30Days.filter((w) => w.weekNumber === selectedWeek);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F7F5FA]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* SIDEBAR NAVIGATION (Light Soft Lilac Tech Card) */}
          <aside className="lg:col-span-3">
            <div className="sticky top-22 rounded-[20px] border border-[#D9DCEB] bg-white p-5 text-[#30283E] shadow-(--shadow-soft) space-y-6">
              <div className="border-b border-[#D9DCEB] pb-4">
                <p className="text-[11px] font-semibold text-[#5B48B6]">Espace diagnostic</p>
                <p className="mt-1 text-lg font-bold text-[#30283E] truncate">
                  {input.companyName || input.sector}
                </p>
                <p className="mt-0.5 text-xs text-[#5E5570]">
                  {input.companySize} <span aria-hidden="true">·</span> {formattedDate}
                </p>
              </div>

              {/* Progress Box */}
              <div className="rounded-[16px] border border-[#D9DCEB] bg-[#E8E2F5]/55 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#30283E]">Avancement du plan</span>
                  <span className="font-mono font-semibold text-[#5B48B6] tabular-nums">
                    {completedCount}/{totalActions}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#B7A9E8] to-[#8270D8] transition-all duration-300"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#5E5570] tabular-nums">
                  {completionPct} % des actions cochées
                </p>
              </div>

              {/* Nav items */}
              <nav aria-label="Navigation de l'espace utilisateur" className="space-y-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onChangeTab(item.id)}
                      className={`flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${
                        active
                          ? 'bg-[#E8E2F5] text-[#5B48B6] font-semibold'
                          : 'font-medium text-[#30283E]/80 hover:bg-[#F7F5FA] hover:text-[#30283E]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="border-t border-[#D9DCEB] pt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => downloadDiagnosticPdf(data)}
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA] px-3.5 py-2.5 text-xs font-semibold text-[#30283E] hover:bg-[#E8E2F5] transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-[#5B48B6]" />
                  <span>Télécharger le PDF</span>
                </button>
                <button
                  type="button"
                  onClick={onEditDiagnostic}
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] px-3.5 py-2 text-xs font-medium text-[#5E5570] hover:text-[#30283E] transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Actualiser mon diagnostic</span>
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN WORKSPACE CONTENT */}
          <div className="lg:col-span-9 space-y-6">
            {/* Mobile quick tab bar */}
            <div className="flex lg:hidden items-center gap-1 overflow-x-auto no-scrollbar border-b border-[#D9DCEB] pb-1">
              {SIDEBAR_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeTab(item.id)}
                    className={`relative px-3 py-2 text-xs whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'font-semibold text-[#5B48B6]'
                        : 'font-medium text-[#5E5570] hover:text-[#30283E]'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-2 -bottom-1 h-0.5 rounded-full bg-[#8270D8]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: VUE D'ENSEMBLE */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Summary Banner — Light Cloud White + Lavender Mist */}
                <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-8 shadow-(--shadow-soft) relative overflow-hidden">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
                    <div className="md:col-span-7 space-y-3">
                      <p className="text-xs font-semibold text-[#5B48B6]">
                        Calculé par le diagnostic <span aria-hidden="true">·</span> Maturité{' '}
                        {maturityEvaluation.level}
                      </p>
                      <div className="flex flex-wrap items-baseline gap-4">
                        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#30283E]">
                          Score global :{' '}
                          <span className="font-mono text-[#5B48B6] tabular-nums">
                            {boundedScore} / 100
                          </span>
                        </h1>
                      </div>
                      <div className="h-2.5 w-full max-w-md overflow-hidden rounded-full bg-[#E8E2F5]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#B7A9E8] to-[#8270D8]"
                          style={{ width: `${boundedScore}%` }}
                        />
                      </div>
                      <p className="text-sm leading-relaxed text-[#5E5570]">
                        {maturityEvaluation.summary}
                      </p>
                    </div>

                    <div className="md:col-span-5 rounded-[16px] border border-[#D9DCEB] bg-[#E8E2F5]/55 p-5 space-y-3">
                      <p className="text-xs font-semibold text-[#5B48B6]">
                        Objectif prioritaire saisi
                      </p>
                      <p className="text-sm font-semibold text-[#30283E]">{input.primaryGoal}</p>
                      <div className="border-t border-[#D9DCEB] pt-3">
                        <p className="text-xs font-semibold text-[#5B48B6]">
                          Opportunité détectée par l’IA
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#30283E]/85">
                          {maturityEvaluation.topGrowthOpportunity}
                        </p>
                      </div>
                    </div>
                  </div>

                  {maturityEvaluation.missingInformationNote && (
                    <div className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA] px-4 py-3 text-xs text-[#5E5570]">
                      <Info className="h-4 w-4 shrink-0 text-[#8270D8] mt-0.5" />
                      <span>{maturityEvaluation.missingInformationNote}</span>
                    </div>
                  )}
                </section>

                {/* ESPACE « CETTE SEMAINE, ON FAIT QUOI ? » */}
                <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-7 shadow-(--shadow-soft)">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#D9DCEB] pb-4">
                    <div>
                      <p className="text-xs font-semibold text-[#5B48B6]">
                        Actions générées par l’IA <span aria-hidden="true">·</span> Priorités
                        hebdomadaires
                      </p>
                      <h2 className="mt-0.5 text-xl sm:text-2xl font-bold text-[#30283E]">
                        Cette semaine, on fait quoi ?
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChangeTab('plan')}
                      className="text-xs font-semibold text-[#5B48B6] hover:underline underline-offset-4 self-start sm:self-auto"
                    >
                      Voir tout le plan 30 jours →
                    </button>
                  </div>

                  <p className="mt-3 text-sm text-[#5E5570]">
                    Cochez vos trois actions prioritaires au fur et à mesure de votre avancement.
                  </p>

                  <div className="mt-5 space-y-3">
                    {weeklyTop3.map((item) => {
                      const done = workspace.completedActionIds.includes(item.id);
                      return (
                        <label
                          key={item.id}
                          className={`flex items-start gap-4 rounded-[16px] border p-4 cursor-pointer transition-colors ${
                            done
                              ? 'border-[#B7A9E8] bg-[#E8E2F5]/45'
                              : 'border-[#D9DCEB] bg-[#F7F5FA]/65 hover:border-[#8270D8]'
                          }`}
                        >
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={done}
                            onClick={() => onToggleAction(item.id)}
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              done
                                ? 'border-[#8270D8] bg-[#8270D8] text-white'
                                : 'border-[#D9DCEB] bg-white hover:border-[#8270D8]'
                            }`}
                          >
                            {done && <Check className="h-3.5 w-3.5" />}
                          </button>

                          <div
                            className="flex-1 min-w-0"
                            onClick={() => onToggleAction(item.id)}
                          >
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E5570]">
                              <span className="font-semibold text-[#5B48B6]">
                                Semaine {item.weekNumber}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {item.action.estimatedDuration}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>Priorité {item.action.priority}</span>
                            </div>
                            <p
                              className={`mt-1 text-sm font-semibold ${
                                done ? 'line-through text-[#5E5570]' : 'text-[#30283E]'
                              }`}
                            >
                              {item.action.name}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#5E5570]">
                              {item.action.description}
                            </p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </section>

                {/* Quick Cards Row: Assistant IA + Recommandations + Accompagnement */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#5B48B6]">Assistant IA dédié</p>
                      <h3 className="mt-1 text-lg font-bold text-[#30283E]">
                        Besoin d’aide pour rédiger ou déployer une action ?
                      </h3>
                      <p className="mt-2 text-sm text-[#5E5570]">
                        Votre assistant connaît votre diagnostic et votre plan 30 jours. Demandez-lui
                        des exemples de messages, de pages ou d’indicateurs.
                      </p>
                    </div>
                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={() => onChangeTab('assistant')}
                        className="inline-flex items-center gap-2 rounded-[12px] bg-[#8270D8] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
                      >
                        <Bot className="h-4 w-4" />
                        <span>Ouvrir l’assistant IA</span>
                      </button>
                    </div>
                  </div>

                  <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft) flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#5B48B6]">
                        Recommandations générées par l’IA
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-[#30283E]">
                        Trois leviers prioritaires identifiés
                      </h3>
                      <ul className="mt-2.5 space-y-1.5 text-sm text-[#30283E]/85">
                        {recommendations.map((rec) => (
                          <li key={rec.number} className="truncate">
                            <span className="font-mono text-xs font-semibold text-[#5B48B6] mr-1.5">
                              {rec.number}.
                            </span>
                            {rec.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onChangeTab('recommendations')}
                        className="inline-flex items-center gap-2 rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA] px-4 py-2.5 text-xs font-semibold text-[#30283E] hover:bg-[#E8E2F5] transition-colors"
                      >
                        <span>Consulter le détail</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeTab('expert')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B48B6] hover:underline underline-offset-4"
                      >
                        <span>Solliciter un expert</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ANALYSE & 5 DOMAINES + KPI */}
            {activeTab === 'analysis' && (
              <div className="space-y-6">
                <section className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-7 shadow-(--shadow-soft)">
                  <p className="text-xs font-semibold text-[#5B48B6]">
                    Résultats calculés par le diagnostic
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#30283E]">
                    Analyse des cinq domaines
                  </h2>
                  <p className="mt-1.5 text-sm text-[#5E5570]">
                    Justification globale : {maturityEvaluation.justification}
                  </p>

                  <div className="mt-6 divide-y divide-[#D9DCEB]">
                    {domainAnalyses.map((domain) => {
                      const score = Math.max(0, Math.min(100, domain.maturityScore));
                      return (
                        <div key={domain.domainName} className="py-5 first:pt-0 last:pb-0">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="text-sm sm:text-base font-semibold text-[#30283E]">
                              {domain.domainName}
                            </h3>
                            <div className="flex items-center gap-3 text-xs">
                              <span className="text-[#5E5570]">
                                Niveau : {domain.maturityLevel}
                              </span>
                              <span className="font-mono font-semibold text-[#5B48B6] tabular-nums">
                                {score} / 100
                              </span>
                            </div>
                          </div>
                          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E8E2F5]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#B7A9E8] to-[#8270D8]"
                              style={{ width: `${score}%` }}
                            />
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-[#5E5570]">
                            {domain.explanation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* SWOT */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft)">
                    <h3 className="text-sm font-bold text-emerald-800">Points forts</h3>
                    <ul className="mt-3 space-y-2 text-sm text-[#30283E]/85">
                      {strategicAnalysis.strengths.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft)">
                    <h3 className="text-sm font-bold text-amber-800">Faiblesses</h3>
                    <ul className="mt-3 space-y-2 text-sm text-[#30283E]/85">
                      {strategicAnalysis.weaknesses.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft)">
                    <h3 className="text-sm font-bold text-[#30283E]">Opportunités</h3>
                    <ul className="mt-3 space-y-2 text-sm text-[#30283E]/85">
                      {strategicAnalysis.opportunities.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#8270D8]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 shadow-(--shadow-soft)">
                    <h3 className="text-sm font-bold text-[#30283E]">Axes d’amélioration</h3>
                    <ul className="mt-3 space-y-2 text-sm text-[#30283E]/85">
                      {strategicAnalysis.improvementAxes.map((item, idx) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="font-mono text-xs font-semibold text-[#5B48B6] mt-0.5">
                            0{idx + 1}.
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* KPI Recommandés (explicitement distingués des performances mesurées) */}
                <section className="rounded-[20px] border border-[#D9DCEB] bg-white shadow-(--shadow-soft) overflow-hidden">
                  <div className="p-6 border-b border-[#D9DCEB]">
                    <p className="text-xs font-semibold text-[#5B48B6]">
                      Indicateurs proposés par l’IA (non mesurés automatiquement)
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-[#30283E]">
                      KPI recommandés à suivre dans votre entreprise
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 divide-y divide-[#D9DCEB] md:grid-cols-3 md:divide-y-0 md:divide-x">
                    {[
                      recommendedKpis.leadsIndicator,
                      recommendedKpis.costPerOpportunityIndicator,
                      recommendedKpis.conversionRateIndicator,
                    ].map((kpi) => (
                      <div key={kpi.label} className="p-6">
                        <p className="text-xs font-semibold text-[#5E5570]">{kpi.label}</p>
                        <p className="mt-2 font-mono text-base font-semibold text-[#30283E] tabular-nums">
                          {kpi.targetGuidance}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-[#5E5570]">
                          {kpi.trackingMethod}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-[#D9DCEB] bg-[#F7F5FA] px-6 py-3.5 text-xs text-[#5E5570] flex items-start gap-2">
                    <Info className="h-4 w-4 shrink-0 text-[#8270D8] mt-0.5" />
                    <span>{recommendedKpis.disclaimer}</span>
                  </div>
                </section>
              </div>
            )}

            {/* TAB 3: RECOMMANDATIONS */}
            {activeTab === 'recommendations' && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-semibold text-[#5B48B6]">
                    Recommandations générées par l’IA
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-[#30283E]">
                    Trois recommandations prioritaires
                  </h2>
                  <p className="mt-1 text-sm text-[#5E5570]">
                    Calibrées pour votre objectif : « {input.primaryGoal} ».
                  </p>
                </div>

                {recommendations.map((rec) => (
                  <article
                    key={rec.number}
                    className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-7 shadow-(--shadow-soft)"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between border-b border-[#D9DCEB] pb-4">
                      <h3 className="text-xl font-bold text-[#30283E]">
                        {rec.number}. {rec.title}
                      </h3>
                      <span className="font-mono text-xs font-semibold text-[#5B48B6] shrink-0">
                        Priorité : {rec.priority}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold text-[#5E5570]">
                          Problématique identifiée
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#30283E]/85">
                          {rec.identifiedIssue}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#5B48B6]">Solution proposée</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#30283E]/85">
                          {rec.proposedSolution}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-6 border-t border-[#D9DCEB] pt-4 md:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold text-[#5E5570]">Actions concrètes</p>
                        <ul className="mt-2 space-y-1.5 text-sm text-[#30283E]/85">
                          {rec.concreteActions.map((act) => (
                            <li key={act} className="flex items-start gap-2">
                              <Target className="mt-1 h-3.5 w-3.5 shrink-0 text-[#8270D8]" />
                              <span>{act}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#5B48B6]">
                          Impact commercial attendu
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[#30283E]/85">
                          {rec.expectedCommercialImpact}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}

                {/* PRESTATIONS DU CATALOGUE RECOMMANDÉES PAR L'IA */}
                {diagnostic.recommendedServices && diagnostic.recommendedServices.length > 0 && (
                  <section className="pt-4 space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-xs font-semibold text-[#5B48B6]">
                          Sélection reliée au catalogue Growth Services
                        </p>
                        <h3 className="mt-0.5 text-xl font-bold text-[#30283E]">
                          Prestations recommandées pour accélérer votre plan
                        </h3>
                        <p className="mt-1 text-xs text-[#5E5570]">
                          Les tarifs affichés proviennent strictement du catalogue administré
                          GrowthPilot AI. Vous restez libre d’ajouter ou de choisir d’autres
                          expertises.
                        </p>
                      </div>
                      {workspace.selectedServiceIds.length > 0 && (
                        <button
                          type="button"
                          onClick={onOpenParcoursA}
                          className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#30283E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#463B59] shrink-0"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          <span>
                            Mon accompagnement ({workspace.selectedServiceIds.length})
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {diagnostic.recommendedServices.map((recSvc) => {
                        const liveSvc = catalogServices.find(
                          (s) => s.id === recSvc.serviceId,
                        );
                        const isSelected = liveSvc
                          ? workspace.selectedServiceIds.includes(liveSvc.id)
                          : false;
                        const officialPriceHt = liveSvc ? liveSvc.priceHt : recSvc.priceHt;
                        const officialPriceTtc =
                          typeof officialPriceHt === 'number'
                            ? calculateTtc(officialPriceHt, commercialSettings.vatRate)
                            : null;

                        return (
                          <div
                            key={`${recSvc.serviceId}-${recSvc.serviceName}`}
                            className="rounded-[20px] border border-[#D9DCEB] bg-white p-5 shadow-(--shadow-soft) flex flex-col justify-between space-y-4"
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-[11px] font-semibold text-[#5B48B6]">
                                  {liveSvc?.domain ||
                                    (recSvc.isStandardized
                                      ? 'Prestation standardisée'
                                      : 'Accompagnement sur mesure')}
                                </span>
                                {typeof officialPriceHt === 'number' &&
                                  officialPriceTtc !== null && (
                                    <div className="text-right font-mono tabular-nums shrink-0">
                                      <p className="text-sm font-bold text-[#30283E]">
                                        {formatCurrencyEur(officialPriceHt)} HT
                                      </p>
                                      <p className="text-[10px] text-[#5E5570]">
                                        {formatCurrencyEur(officialPriceTtc)} TTC (TVA{' '}
                                        {formatVatPercentage(commercialSettings.vatRate)})
                                      </p>
                                    </div>
                                  )}
                              </div>

                              <h4 className="text-base font-bold text-[#30283E]">
                                {liveSvc?.name || recSvc.serviceName}
                              </h4>

                              <div className="space-y-1.5 text-xs leading-relaxed text-[#5E5570]">
                                <p>
                                  <strong className="text-[#30283E]">Besoin détecté :</strong>{' '}
                                  {recSvc.detectedNeed}
                                </p>
                                <p>
                                  <strong className="text-[#30283E]">Pourquoi :</strong>{' '}
                                  {recSvc.recommendationReason}
                                </p>
                                <p>
                                  <strong className="text-[#5B48B6]">Bénéfice attendu :</strong>{' '}
                                  {recSvc.expectedBenefit}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 border-t border-[#D9DCEB] pt-3">
                              {liveSvc ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => onInspectService(liveSvc)}
                                    className="rounded-[10px] border border-[#D9DCEB] bg-[#F7F5FA] px-3 py-2 text-xs font-semibold text-[#30283E] hover:bg-[#E8E2F5]"
                                  >
                                    Voir la fiche
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onToggleService(liveSvc.id)}
                                    className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-semibold transition-colors ${
                                      isSelected
                                        ? 'bg-[#30283E] text-white'
                                        : 'bg-[#8270D8] text-white hover:bg-[#6E5BC7]'
                                    }`}
                                  >
                                    {isSelected ? (
                                      <>
                                        <Check className="h-3.5 w-3.5" />
                                        <span>Sélectionnée</span>
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="h-3.5 w-3.5" />
                                        <span>Ajouter à ma sélection</span>
                                      </>
                                    )}
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={onOpenParcoursB}
                                  className="inline-flex items-center gap-1.5 rounded-[10px] bg-[#8270D8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#6E5BC7]"
                                >
                                  <span>Demander un devis sur mesure</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* TAB 4: PLAN D'ACTION 30 JOURS INTERACTIF */}
            {activeTab === 'plan' && (
              <div className="space-y-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#5B48B6]">Growth Planner</p>
                    <h2 className="mt-1 text-2xl font-bold text-[#30283E]">
                      Plan d’action sur 30 jours
                    </h2>
                    <p className="mt-1 text-sm text-[#5E5570]">
                      Parcours hebdomadaire structuré en quatre phases pour déployer vos
                      recommandations.
                    </p>
                  </div>

                  <div className="inline-flex flex-wrap items-center gap-1 rounded-[12px] border border-[#D9DCEB] bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setSelectedWeek('all')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        selectedWeek === 'all'
                          ? 'bg-[#8270D8] text-white font-semibold'
                          : 'text-[#5E5570] hover:text-[#30283E]'
                      }`}
                    >
                      Toutes
                    </button>
                    {growthPlan30Days.map((w) => (
                      <button
                        key={w.weekNumber}
                        type="button"
                        onClick={() => setSelectedWeek(w.weekNumber)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                          selectedWeek === w.weekNumber
                            ? 'bg-[#8270D8] text-white font-semibold'
                            : 'text-[#5E5570] hover:text-[#30283E]'
                        }`}
                      >
                        S{w.weekNumber}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-5">
                  {visibleWeeks.map((week) => (
                    <div
                      key={week.weekNumber}
                      className="rounded-[20px] border border-[#D9DCEB] bg-white overflow-hidden shadow-(--shadow-soft)"
                    >
                      <div className="border-b border-[#D9DCEB] bg-[#E8E2F5]/75 px-6 py-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2.5">
                          <CalendarDays className="h-4 w-4 text-[#5B48B6] shrink-0" />
                          <h3 className="text-base font-bold text-[#30283E]">{week.weekTitle}</h3>
                        </div>
                        <span className="text-xs font-medium text-[#5B48B6]">
                          {week.themeSummary}
                        </span>
                      </div>

                      <div className="divide-y divide-[#D9DCEB]">
                        {week.actions.map((action, idx) => {
                          const actionId = getActionId(week.weekNumber, idx, action.name);
                          const done = workspace.completedActionIds.includes(actionId);
                          return (
                            <div
                              key={actionId}
                              className={`p-5 sm:p-6 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start transition-colors ${
                                done ? 'bg-[#E8E2F5]/30' : 'bg-white'
                              }`}
                            >
                              <div className="lg:col-span-7 flex items-start gap-3.5">
                                <button
                                  type="button"
                                  role="checkbox"
                                  aria-checked={done}
                                  aria-label={`Marquer "${action.name}" comme terminée`}
                                  onClick={() => onToggleAction(actionId)}
                                  className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                    done
                                      ? 'border-[#8270D8] bg-[#8270D8] text-white'
                                      : 'border-[#D9DCEB] bg-white hover:border-[#8270D8]'
                                  }`}
                                >
                                  {done && <Check className="h-3.5 w-3.5" />}
                                </button>

                                <div className="space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E5570]">
                                    <span className="font-semibold text-[#5B48B6]">
                                      Priorité {action.priority}
                                    </span>
                                    {action.estimatedDuration && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                                          <Clock className="h-3 w-3" />
                                          {action.estimatedDuration}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  <p
                                    onClick={() => onToggleAction(actionId)}
                                    className={`cursor-pointer text-sm sm:text-base font-semibold ${
                                      done ? 'line-through text-[#5E5570]' : 'text-[#30283E]'
                                    }`}
                                  >
                                    {action.name}
                                  </p>
                                  <p className="text-sm leading-relaxed text-[#5E5570]">
                                    {action.description}
                                  </p>
                                </div>
                              </div>

                              <div className="lg:col-span-5 space-y-2 border-t border-[#D9DCEB] pt-3 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6 text-xs">
                                <div>
                                  <span className="font-semibold text-[#5E5570]">Objectif : </span>
                                  <span className="text-[#30283E]">{action.objective}</span>
                                </div>
                                {action.associatedKpi && (
                                  <div>
                                    <span className="font-semibold text-[#5E5570]">
                                      KPI associé :{' '}
                                    </span>
                                    <span className="font-semibold text-[#5B48B6]">
                                      {action.associatedKpi}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: ASSISTANT IA */}
            {activeTab === 'assistant' && (
              <AssistantPanel
                diagnosticContext={data}
                history={workspace.assistantHistory}
                completedCount={completedCount}
                totalCount={totalActions}
                onAppendMessages={onAppendAssistantMessages}
              />
            )}

            {/* TAB 6: SUIVI COMMERCIAL (DEVIS, COMMANDES, NOTIFICATIONS, PHASE 2/3) */}
            {activeTab === 'commercial' && (
              <ClientCommercialPanel
                workspace={workspace}
                services={catalogServices}
                settings={commercialSettings}
                onToggleService={onToggleService}
                onInspectService={onInspectService}
                onOpenParcoursA={onOpenParcoursA}
                onOpenParcoursB={onOpenParcoursB}
                onSaveCompanyProfile={onSaveCompanyProfile}
              />
            )}

            {/* TAB 7: ACCOMPAGNEMENT EXPERT */}
            {activeTab === 'expert' && (
              <div className="rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-8 shadow-(--shadow-soft)">
                <ExpertConnectSection diagnosticContext={data} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
