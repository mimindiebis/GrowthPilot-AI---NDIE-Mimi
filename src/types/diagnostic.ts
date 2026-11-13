import type { CompanyBillingProfile } from './commercial';

export interface DiagnosticInput {
  // Étape 1 : Informations entreprise
  companyName?: string;
  sector: string;
  companySize: string;
  clientType: string;
  website?: string;

  // Étape 2 : Situation marketing
  monthlyBudget?: string;
  acquisitionChannels: string[];
  digitalMaturity: string;
  mainChallenge: string;
  primaryGoal: string;
}

export interface MaturityEvaluation {
  level: string;
  score: number;
  justification: string;
  summary: string;
  topGrowthOpportunity: string;
  missingInformationNote: string;
}

export interface StrategicAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  improvementAxes: string[];
}

export interface DomainAnalysis {
  domainName: string;
  maturityLevel: string;
  maturityScore: number;
  explanation: string;
}

export interface DiagnosticRecommendation {
  number: string;
  title: string;
  priority: string;
  identifiedIssue: string;
  proposedSolution: string;
  concreteActions: string[];
  expectedCommercialImpact: string;
}

export interface GrowthAction {
  name: string;
  description: string;
  objective: string;
  priority: string;
  estimatedDuration: string;
  associatedKpi: string;
}

export interface GrowthWeek {
  weekNumber: number;
  weekTitle: string;
  phaseLabel: string;
  themeSummary: string;
  actions: GrowthAction[];
}

export interface RecommendedKpiItem {
  label: string;
  targetGuidance: string;
  trackingMethod: string;
}

export interface RecommendedKpis {
  leadsIndicator: RecommendedKpiItem;
  costPerOpportunityIndicator: RecommendedKpiItem;
  conversionRateIndicator: RecommendedKpiItem;
  disclaimer: string;
}

export interface DiagnosticServiceRecommendation {
  serviceId: string;
  serviceName: string;
  detectedNeed: string;
  recommendationReason: string;
  expectedBenefit: string;
  isStandardized: boolean;
  priceHt: number | null;
  priceTtc: number | null;
  domain?: string;
}

export interface DiagnosticResult {
  maturityEvaluation: MaturityEvaluation;
  strategicAnalysis: StrategicAnalysis;
  domainAnalyses: DomainAnalysis[];
  recommendations: DiagnosticRecommendation[];
  recommendedServices?: DiagnosticServiceRecommendation[];
  growthPlan30Days: GrowthWeek[];
  recommendedKpis: RecommendedKpis;
}

export interface DiagnosticApiResponse {
  diagnostic: DiagnosticResult;
  input: DiagnosticInput;
  generatedAt: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedFollowUps?: string[];
  createdAt: string;
}

export interface UserWorkspaceState {
  schemaVersion: 1;
  userId: string | null;
  lastDiagnostic: DiagnosticApiResponse | null;
  completedActionIds: string[];
  assistantHistory: AssistantMessage[];
  selectedServiceIds: string[];
  trackedReferenceIds: string[];
  companyProfile: CompanyBillingProfile | null;
  updatedAt: string;
}

export interface ExpertRequestInput {
  fullName: string;
  company: string;
  workEmail: string;
  jobTitle: string;
  primaryNeed: string;
  message?: string;
  consentAccepted: boolean;
  diagnosticContext?: {
    companyName?: string;
    sector: string;
    companySize: string;
    maturityLevel: string;
    maturityScore: number;
    topGrowthOpportunity: string;
  };
}

export interface ExpertRequestResponse {
  referenceId: string;
  deliveryMode: 'webhook_sent' | 'manual_handoff';
  contactEmail: string;
  message: string;
  formattedSummary: string;
  mailtoHref: string;
  submittedAt: string;
}
