import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_ADMIN_CONSULTING_OFFERS,
  DEFAULT_ADMIN_SERVICES,
  DEFAULT_COMMERCIAL_SETTINGS,
} from '../data/catalogDefaults.ts';
import type {
  AdminCommercialService,
  AdminConsultingOffer,
  AdminOverviewResponse,
  ClientRecordsResponse,
  CommercialNotification,
  CommercialSettings,
  OrderLineItem,
  OrderPreparationInput,
  OrderPreparationRecord,
  OrderStatus,
  PublicCatalogResponse,
  PublicCommercialService,
  PublicConsultingOffer,
  QuoteRequestInput,
  QuoteRequestRecord,
  QuoteRequestStatus,
} from '../types/commercial.ts';
import { calculateTtc, calculateVatAmount, roundCurrency } from '../utils/pricing.ts';

interface CommercialStoreData {
  services: AdminCommercialService[];
  consultingOffers: AdminConsultingOffer[];
  settings: CommercialSettings;
  quotes: QuoteRequestRecord[];
  orders: OrderPreparationRecord[];
  notifications: CommercialNotification[];
}

const IS_SERVERLESS = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LAMBDA_TASK_ROOT,
);
const DATA_DIR = IS_SERVERLESS
  ? path.resolve('/tmp', 'growthpilot-data')
  : path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'commercial-store.json');

let memoryFallbackStore: CommercialStoreData | null = null;

function createSeedStore(): CommercialStoreData {
  return {
    services: structuredClone(DEFAULT_ADMIN_SERVICES),
    consultingOffers: structuredClone(DEFAULT_ADMIN_CONSULTING_OFFERS),
    settings: structuredClone(DEFAULT_COMMERCIAL_SETTINGS),
    quotes: [],
    orders: [],
    notifications: [],
  };
}

function readStore(): CommercialStoreData {
  if (memoryFallbackStore && IS_SERVERLESS) {
    return memoryFallbackStore;
  }
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const seed = createSeedStore();
      writeStore(seed);
      return seed;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CommercialStoreData>;
    const normalized: CommercialStoreData = {
      services:
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services
          : structuredClone(DEFAULT_ADMIN_SERVICES),
      consultingOffers:
        Array.isArray(parsed.consultingOffers) && parsed.consultingOffers.length > 0
          ? parsed.consultingOffers
          : structuredClone(DEFAULT_ADMIN_CONSULTING_OFFERS),
      settings: parsed.settings ?? structuredClone(DEFAULT_COMMERCIAL_SETTINGS),
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    };
    memoryFallbackStore = normalized;
    return normalized;
  } catch {
    if (!memoryFallbackStore) {
      memoryFallbackStore = createSeedStore();
    }
    return memoryFallbackStore;
  }
}

function writeStore(data: CommercialStoreData): void {
  memoryFallbackStore = data;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // Sur certains environnements sans disque persistant, le cache mémoire prend le relais
  }
}

function stripServiceCosts(service: AdminCommercialService): PublicCommercialService {
  return {
    id: service.id,
    name: service.name,
    domain: service.domain,
    presentation: service.presentation,
    problemAddressed: service.problemAddressed,
    objectives: service.objectives,
    missionContent: service.missionContent,
    deliverables: service.deliverables,
    estimatedDelay: service.estimatedDelay,
    kickoffRequirements: service.kickoffRequirements,
    priceHt: service.priceHt,
    active: service.active,
    sortOrder: service.sortOrder,
  };
}

function stripConsultingCosts(offer: AdminConsultingOffer): PublicConsultingOffer {
  return {
    id: offer.id,
    name: offer.name,
    tagline: offer.tagline,
    priceHtMonthly: offer.priceHtMonthly,
    isStartingFrom: offer.isStartingFrom,
    initialCommitmentMonths: offer.initialCommitmentMonths,
    includedItems: offer.includedItems,
    renewalTerms: offer.renewalTerms,
    cancellationTerms: offer.cancellationTerms,
    requiresCustomProposal: offer.requiresCustomProposal,
    active: offer.active,
    sortOrder: offer.sortOrder,
  };
}

function makeReference(prefix: string): string {
  const token = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${token}`;
}

export const commercialStore = {
  getPublicCatalog(): PublicCatalogResponse {
    const store = readStore();
    return {
      services: store.services
        .filter((s) => s.active)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(stripServiceCosts),
      consultingOffers: store.consultingOffers
        .filter((c) => c.active)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map(stripConsultingCosts),
      settings: store.settings,
    };
  },

  getAdminOverview(): AdminOverviewResponse {
    const store = readStore();
    return {
      services: [...store.services].sort((a, b) => a.sortOrder - b.sortOrder),
      consultingOffers: [...store.consultingOffers].sort((a, b) => a.sortOrder - b.sortOrder),
      settings: store.settings,
      quotes: [...store.quotes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      orders: [...store.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      notifications: [...store.notifications].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      ),
    };
  },

  createQuote(input: QuoteRequestInput): QuoteRequestRecord {
    const store = readStore();
    const now = new Date().toISOString();
    const referenceId = makeReference('DEV');
    const record: QuoteRequestRecord = {
      ...input,
      id: crypto.randomUUID(),
      referenceId,
      status: 'received',
      createdAt: now,
      updatedAt: now,
    };
    store.quotes.unshift(record);
    store.notifications.unshift({
      id: crypto.randomUUID(),
      referenceId,
      audience: 'both',
      category: 'quote',
      title: `Demande de devis enregistrée (${referenceId})`,
      detail: `Votre demande pour ${input.companyName} (${input.domains.join(', ')}) a bien été reçue et sera étudiée par un conseiller.`,
      createdAt: now,
    });
    writeStore(store);
    return record;
  },

  prepareOrder(input: OrderPreparationInput): { order?: OrderPreparationRecord; error?: string } {
    const store = readStore();
    const vatRate = store.settings.vatRate;
    const now = new Date().toISOString();

    if (!input.cgvAccepted) {
      return {
        error:
          'Veuillez accepter les conditions applicables avant de valider la préparation de votre commande.',
      };
    }

    const items: OrderLineItem[] = [];
    let initialCommitmentMonths: number | undefined;
    let initialCommitmentTotalHt: number | undefined;
    let initialCommitmentTotalTtc: number | undefined;

    if (input.orderType === 'standard_services') {
      const requestedIds = Array.from(new Set(input.serviceIds ?? []));
      if (requestedIds.length === 0) {
        return { error: 'Veuillez sélectionner au moins une prestation du catalogue.' };
      }

      for (const sid of requestedIds) {
        const found = store.services.find((s) => s.id === sid && s.active);
        if (!found) {
          return {
            error: `La prestation demandée (${sid}) n’est pas disponible dans le catalogue actif.`,
          };
        }
        items.push({
          itemType: 'service',
          itemId: found.id,
          name: found.name,
          domain: found.domain,
          unitPriceHt: found.priceHt,
          quantity: 1,
          internalCostHt: found.internalCostHt,
          partnerFeeHt: found.partnerFeeHt,
          variableFeeHt: found.variableFeeHt,
        });
      }
    } else {
      const offer = store.consultingOffers.find(
        (c) => c.id === input.consultingOfferId && c.active,
      );
      if (!offer) {
        return { error: 'La formule Growth Consulting sélectionnée est introuvable.' };
      }
      if (offer.requiresCustomProposal) {
        return {
          error:
            'La formule Growth Partner fait l’objet d’une proposition commerciale personnalisée. Veuillez utiliser la demande de devis.',
        };
      }
      if (!input.engagement3MonthsAccepted) {
        return {
          error:
            'Veuillez confirmer votre prise de connaissance de l’engagement initial obligatoire de 3 mois.',
        };
      }

      initialCommitmentMonths = offer.initialCommitmentMonths;
      initialCommitmentTotalHt = roundCurrency(
        offer.priceHtMonthly * offer.initialCommitmentMonths,
      );
      initialCommitmentTotalTtc = calculateTtc(initialCommitmentTotalHt, vatRate);

      items.push({
        itemType: 'consulting',
        itemId: offer.id,
        name: `${offer.name} (mensuel — engagement initial ${offer.initialCommitmentMonths} mois)`,
        domain: 'Growth Consulting',
        unitPriceHt: offer.priceHtMonthly,
        quantity: 1,
        commitmentMonths: offer.initialCommitmentMonths,
        internalCostHt: offer.internalCostMonthlyHt,
        partnerFeeHt: offer.partnerFeeMonthlyHt,
        variableFeeHt: offer.variableFeeMonthlyHt,
      });
    }

    const totalHt = roundCurrency(
      items.reduce((sum, item) => sum + item.unitPriceHt * item.quantity, 0),
    );
    const vatAmount = calculateVatAmount(totalHt, vatRate);
    const totalTtc = calculateTtc(totalHt, vatRate);
    const referenceId = makeReference('CMD');

    const order: OrderPreparationRecord = {
      id: crypto.randomUUID(),
      referenceId,
      orderType: input.orderType,
      items,
      vatRate,
      totalHt,
      vatAmount,
      totalTtc,
      initialCommitmentMonths,
      initialCommitmentTotalHt,
      initialCommitmentTotalTtc,
      billingProfile: input.billingProfile,
      cgvAccepted: input.cgvAccepted,
      engagement3MonthsAccepted: Boolean(input.engagement3MonthsAccepted),
      projectNotes: input.projectNotes?.trim() || undefined,
      status: 'prepared_awaiting_payment',
      paymentStatus: 'payment_pending_provider_not_connected',
      createdAt: now,
      updatedAt: now,
    };

    store.orders.unshift(order);
    store.notifications.unshift({
      id: crypto.randomUUID(),
      referenceId,
      audience: 'both',
      category: 'order',
      title: `Préparation de commande enregistrée (${referenceId})`,
      detail:
        input.orderType === 'consulting_retainer'
          ? `Votre demande d’abonnement ${items[0]?.name} est enregistrée en attente de règlement (paiement en ligne Phase 2 non encore connecté).`
          : `Votre sélection de ${items.length} prestation(s) est enregistrée en attente de règlement (paiement en ligne Phase 2 non encore connecté).`,
      createdAt: now,
    });
    writeStore(store);
    return { order };
  },

  getClientRecords(referenceIds: string[]): ClientRecordsResponse {
    const cleanIds = new Set(
      referenceIds.map((id) => id.trim()).filter((id) => id.length > 0),
    );
    if (cleanIds.size === 0) {
      return { quotes: [], orders: [], notifications: [] };
    }
    const store = readStore();
    return {
      quotes: store.quotes.filter((q) => cleanIds.has(q.referenceId)),
      orders: store.orders.filter((o) => cleanIds.has(o.referenceId)),
      notifications: store.notifications.filter(
        (n) =>
          cleanIds.has(n.referenceId) &&
          (n.audience === 'client' || n.audience === 'both'),
      ),
    };
  },

  updateSettings(patch: Partial<CommercialSettings>): CommercialSettings {
    const store = readStore();
    const nextVatRate =
      typeof patch.vatRate === 'number' && Number.isFinite(patch.vatRate) && patch.vatRate >= 0 && patch.vatRate <= 0.35
        ? roundCurrency(patch.vatRate)
        : store.settings.vatRate;
    store.settings = {
      ...store.settings,
      vatRate: nextVatRate,
      vatRegimeLabel:
        typeof patch.vatRegimeLabel === 'string' && patch.vatRegimeLabel.trim()
          ? patch.vatRegimeLabel.trim().slice(0, 100)
          : store.settings.vatRegimeLabel,
      updatedAt: new Date().toISOString(),
    };
    writeStore(store);
    return store.settings;
  },

  upsertService(
    serviceId: string | null,
    payload: Partial<AdminCommercialService>,
  ): { service?: AdminCommercialService; error?: string } {
    const store = readStore();
    if (serviceId) {
      const idx = store.services.findIndex((s) => s.id === serviceId);
      if (idx === -1) return { error: 'Prestation introuvable.' };
      const existing = store.services[idx];
      if (!existing) return { error: 'Prestation introuvable.' };
      const updated: AdminCommercialService = {
        ...existing,
        ...payload,
        id: existing.id,
        priceHt:
          typeof payload.priceHt === 'number' && Number.isFinite(payload.priceHt) && payload.priceHt >= 0
            ? roundCurrency(payload.priceHt)
            : existing.priceHt,
        internalCostHt:
          typeof payload.internalCostHt === 'number' && Number.isFinite(payload.internalCostHt) && payload.internalCostHt >= 0
            ? roundCurrency(payload.internalCostHt)
            : existing.internalCostHt,
        partnerFeeHt:
          typeof payload.partnerFeeHt === 'number' && Number.isFinite(payload.partnerFeeHt) && payload.partnerFeeHt >= 0
            ? roundCurrency(payload.partnerFeeHt)
            : existing.partnerFeeHt,
        variableFeeHt:
          typeof payload.variableFeeHt === 'number' && Number.isFinite(payload.variableFeeHt) && payload.variableFeeHt >= 0
            ? roundCurrency(payload.variableFeeHt)
            : existing.variableFeeHt,
      };
      store.services[idx] = updated;
      writeStore(store);
      return { service: updated };
    }

    const name = typeof payload.name === 'string' ? payload.name.trim() : '';
    const presentation = typeof payload.presentation === 'string' ? payload.presentation.trim() : '';
    const problemAddressed =
      typeof payload.problemAddressed === 'string' ? payload.problemAddressed.trim() : '';
    if (!name || !presentation || !problemAddressed) {
      return {
        error: 'Nom, présentation et problématique traitée sont requis pour créer une prestation.',
      };
    }

    const slug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const id = store.services.some((s) => s.id === slug)
      ? `${slug}-${Math.random().toString(36).slice(2, 5)}`
      : slug || `service-${Date.now()}`;

    const created: AdminCommercialService = {
      id,
      name,
      domain: payload.domain ?? 'Stratégie marketing',
      presentation,
      problemAddressed,
      objectives:
        Array.isArray(payload.objectives) && payload.objectives.length > 0
          ? payload.objectives
          : ['Clarifier les priorités et livrer un plan opérationnel'],
      missionContent:
        Array.isArray(payload.missionContent) && payload.missionContent.length > 0
          ? payload.missionContent
          : ['Analyse, recommandations et restitution personnalisée'],
      deliverables:
        Array.isArray(payload.deliverables) && payload.deliverables.length > 0
          ? payload.deliverables
          : ['Rapport synthétique et plan d’action priorisé'],
      estimatedDelay: payload.estimatedDelay?.trim() || '5 à 10 jours ouvrés',
      kickoffRequirements:
        Array.isArray(payload.kickoffRequirements) && payload.kickoffRequirements.length > 0
          ? payload.kickoffRequirements
          : ['Contexte entreprise et objectifs commerciaux'],
      priceHt:
        typeof payload.priceHt === 'number' && Number.isFinite(payload.priceHt) && payload.priceHt >= 0
          ? roundCurrency(payload.priceHt)
          : 590,
      active: payload.active ?? true,
      sortOrder: store.services.length + 1,
      internalCostHt:
        typeof payload.internalCostHt === 'number' && payload.internalCostHt >= 0
          ? roundCurrency(payload.internalCostHt)
          : 220,
      partnerFeeHt:
        typeof payload.partnerFeeHt === 'number' && payload.partnerFeeHt >= 0
          ? roundCurrency(payload.partnerFeeHt)
          : 0,
      variableFeeHt:
        typeof payload.variableFeeHt === 'number' && payload.variableFeeHt >= 0
          ? roundCurrency(payload.variableFeeHt)
          : 20,
    };

    store.services.push(created);
    writeStore(store);
    return { service: created };
  },

  updateConsultingOffer(
    offerId: string,
    payload: Partial<AdminConsultingOffer>,
  ): { offer?: AdminConsultingOffer; error?: string } {
    const store = readStore();
    const idx = store.consultingOffers.findIndex((c) => c.id === offerId);
    if (idx === -1) return { error: 'Formule Growth Consulting introuvable.' };
    const existing = store.consultingOffers[idx];
    if (!existing) return { error: 'Formule Growth Consulting introuvable.' };

    const updated: AdminConsultingOffer = {
      ...existing,
      ...payload,
      id: existing.id,
      priceHtMonthly:
        typeof payload.priceHtMonthly === 'number' &&
        Number.isFinite(payload.priceHtMonthly) &&
        payload.priceHtMonthly >= 0
          ? roundCurrency(payload.priceHtMonthly)
          : existing.priceHtMonthly,
      initialCommitmentMonths: 3,
      internalCostMonthlyHt:
        typeof payload.internalCostMonthlyHt === 'number' && payload.internalCostMonthlyHt >= 0
          ? roundCurrency(payload.internalCostMonthlyHt)
          : existing.internalCostMonthlyHt,
    };
    store.consultingOffers[idx] = updated;
    writeStore(store);
    return { offer: updated };
  },

  updateQuoteStatus(
    quoteId: string,
    status: QuoteRequestStatus,
    adminNote?: string,
  ): { quote?: QuoteRequestRecord; error?: string } {
    const store = readStore();
    const idx = store.quotes.findIndex((q) => q.id === quoteId);
    if (idx === -1) return { error: 'Demande de devis introuvable.' };
    const existing = store.quotes[idx];
    if (!existing) return { error: 'Demande de devis introuvable.' };
    const now = new Date().toISOString();
    const updated: QuoteRequestRecord = {
      ...existing,
      status,
      adminNote: typeof adminNote === 'string' ? adminNote.trim() : existing.adminNote,
      updatedAt: now,
    };
    store.quotes[idx] = updated;
    store.notifications.unshift({
      id: crypto.randomUUID(),
      referenceId: existing.referenceId,
      audience: 'client',
      category: 'quote',
      title: `Mise à jour de votre devis ${existing.referenceId}`,
      detail: `Statut actualisé : ${
        status === 'in_review'
          ? 'En cours d’analyse par un conseiller'
          : status === 'proposal_sent'
            ? 'Proposition commerciale préparée / transmise'
            : status === 'archived'
              ? 'Dossier archivé'
              : 'Demande reçue'
      }${updated.adminNote ? ` — ${updated.adminNote}` : ''}.`,
      createdAt: now,
    });
    writeStore(store);
    return { quote: updated };
  },

  updateOrderMission(
    orderId: string,
    patch: {
      status?: OrderStatus;
      assignedExpertName?: string;
      missionStage?: string;
      deliverableSummary?: string;
      nextAppointmentNote?: string;
    },
  ): { order?: OrderPreparationRecord; error?: string } {
    const store = readStore();
    const idx = store.orders.findIndex((o) => o.id === orderId);
    if (idx === -1) return { error: 'Commande préparée introuvable.' };
    const existing = store.orders[idx];
    if (!existing) return { error: 'Commande préparée introuvable.' };
    const now = new Date().toISOString();
    const updated: OrderPreparationRecord = {
      ...existing,
      status: patch.status ?? existing.status,
      assignedExpertName:
        typeof patch.assignedExpertName === 'string'
          ? patch.assignedExpertName.trim() || undefined
          : existing.assignedExpertName,
      missionStage:
        typeof patch.missionStage === 'string'
          ? patch.missionStage.trim() || undefined
          : existing.missionStage,
      deliverableSummary:
        typeof patch.deliverableSummary === 'string'
          ? patch.deliverableSummary.trim() || undefined
          : existing.deliverableSummary,
      nextAppointmentNote:
        typeof patch.nextAppointmentNote === 'string'
          ? patch.nextAppointmentNote.trim() || undefined
          : existing.nextAppointmentNote,
      updatedAt: now,
    };
    store.orders[idx] = updated;
    store.notifications.unshift({
      id: crypto.randomUUID(),
      referenceId: existing.referenceId,
      audience: 'client',
      category: 'mission',
      title: `Suivi mis à jour (${existing.referenceId})`,
      detail: `Statut dossier : ${updated.status}${updated.assignedExpertName ? ` · Référent : ${updated.assignedExpertName}` : ''}${updated.missionStage ? ` · Étape : ${updated.missionStage}` : ''}.`,
      createdAt: now,
    });
    writeStore(store);
    return { order: updated };
  },
};
