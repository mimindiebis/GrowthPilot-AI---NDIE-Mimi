export type ExpertiseDomain =
  | 'Stratégie marketing'
  | 'Acquisition et prospection'
  | 'Content Marketing et GEO'
  | 'Automatisation et CRM'
  | 'Performance et Analytics'
  | 'Coaching et Consulting';

export const EXPERTISE_DOMAINS: ExpertiseDomain[] = [
  'Stratégie marketing',
  'Acquisition et prospection',
  'Content Marketing et GEO',
  'Automatisation et CRM',
  'Performance et Analytics',
  'Coaching et Consulting',
];

export interface PublicCommercialService {
  id: string;
  name: string;
  domain: ExpertiseDomain;
  presentation: string;
  problemAddressed: string;
  objectives: string[];
  missionContent: string[];
  deliverables: string[];
  estimatedDelay: string;
  kickoffRequirements: string[];
  priceHt: number;
  active: boolean;
  sortOrder: number;
}

export interface AdminCommercialService extends PublicCommercialService {
  internalCostHt: number;
  partnerFeeHt: number;
  variableFeeHt: number;
}

export interface PublicConsultingOffer {
  id: string;
  name: string;
  tagline: string;
  priceHtMonthly: number;
  isStartingFrom: boolean;
  initialCommitmentMonths: number;
  includedItems: string[];
  renewalTerms: string;
  cancellationTerms: string;
  requiresCustomProposal: boolean;
  active: boolean;
  sortOrder: number;
}

export interface AdminConsultingOffer extends PublicConsultingOffer {
  internalCostMonthlyHt: number;
  partnerFeeMonthlyHt: number;
  variableFeeMonthlyHt: number;
}

export interface CommercialSettings {
  vatRate: number;
  vatRegimeLabel: string;
  paymentProviderConnected: boolean;
  paymentProviderNote: string;
  updatedAt: string;
}

export interface PublicCatalogResponse {
  services: PublicCommercialService[];
  consultingOffers: PublicConsultingOffer[];
  settings: CommercialSettings;
}

export interface CompanyBillingProfile {
  companyName: string;
  siretOrVat?: string;
  billingAddress: string;
  contactName: string;
  contactEmail: string;
  contactRole?: string;
}

export type QuoteRequestStatus =
  | 'received'
  | 'in_review'
  | 'proposal_sent'
  | 'archived';

export interface QuoteRequestInput {
  domains: ExpertiseDomain[];
  needSummary: string;
  projectDescription: string;
  targetObjectives: string;
  indicativeBudget?: string;
  desiredTimeline?: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactRole?: string;
  phone?: string;
  relatedConsultingOfferId?: string;
  diagnosticContext?: {
    maturityScore: number;
    maturityLevel: string;
    sector: string;
  };
}

export interface QuoteRequestRecord extends QuoteRequestInput {
  id: string;
  referenceId: string;
  status: QuoteRequestStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export type OrderPreparationType = 'standard_services' | 'consulting_retainer';

export type OrderStatus =
  | 'prepared_awaiting_payment'
  | 'awaiting_kickoff'
  | 'in_progress'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus =
  | 'payment_pending_provider_not_connected'
  | 'invoice_to_be_issued';

export interface OrderLineItem {
  itemType: 'service' | 'consulting';
  itemId: string;
  name: string;
  domain?: string;
  unitPriceHt: number;
  quantity: number;
  commitmentMonths?: number;
  internalCostHt?: number;
  partnerFeeHt?: number;
  variableFeeHt?: number;
}

export interface OrderPreparationInput {
  orderType: OrderPreparationType;
  serviceIds?: string[];
  consultingOfferId?: string;
  billingProfile: CompanyBillingProfile;
  cgvAccepted: boolean;
  engagement3MonthsAccepted?: boolean;
  projectNotes?: string;
}

export interface OrderPreparationRecord {
  id: string;
  referenceId: string;
  orderType: OrderPreparationType;
  items: OrderLineItem[];
  vatRate: number;
  totalHt: number;
  vatAmount: number;
  totalTtc: number;
  initialCommitmentMonths?: number;
  initialCommitmentTotalHt?: number;
  initialCommitmentTotalTtc?: number;
  billingProfile: CompanyBillingProfile;
  cgvAccepted: boolean;
  engagement3MonthsAccepted: boolean;
  projectNotes?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  assignedExpertName?: string;
  missionStage?: string;
  deliverableSummary?: string;
  nextAppointmentNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommercialNotification {
  id: string;
  referenceId: string;
  audience: 'client' | 'admin' | 'both';
  category: 'quote' | 'order' | 'mission';
  title: string;
  detail: string;
  createdAt: string;
}

export interface ClientRecordsResponse {
  quotes: QuoteRequestRecord[];
  orders: OrderPreparationRecord[];
  notifications: CommercialNotification[];
}

export interface AdminOverviewResponse {
  services: AdminCommercialService[];
  consultingOffers: AdminConsultingOffer[];
  settings: CommercialSettings;
  quotes: QuoteRequestRecord[];
  orders: OrderPreparationRecord[];
  notifications: CommercialNotification[];
}
