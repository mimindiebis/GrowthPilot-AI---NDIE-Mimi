import type {
  AdminCommercialService,
  AdminConsultingOffer,
  OrderPreparationInput,
  OrderStatus,
  QuoteRequestInput,
  QuoteRequestStatus,
} from '../../src/types/commercial.ts';
import { EXPERTISE_DOMAINS } from '../../src/types/commercial.ts';
import { commercialStore } from '../../src/server/commercialStore.ts';
import {
  HttpJsonError,
  runAssistantResponse,
  runDiagnosticGeneration,
  runExpertRequest,
  runOfficeLocationLookup,
} from '../../src/server/growthAiHandlers.ts';

const ADMIN_ACCESS_CODE = (process.env.ADMIN_ACCESS_CODE || 'GROWTHPILOT-ADMIN').trim();

function jsonResponse(status: number, data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function readJsonBody(req: Request): Promise<unknown> {
  const text = await req.text();
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpJsonError(400, 'Corps de requête JSON invalide.');
  }
}

function isAdminAuthorized(req: Request): boolean {
  const provided = (req.headers.get('x-admin-code') || '').trim();
  return Boolean(provided && provided === ADMIN_ACCESS_CODE);
}

export default async (req: Request): Promise<Response> => {
  const method = req.method.toUpperCase();
  const rawPathname = new URL(req.url).pathname;
  const pathname =
    rawPathname.replace(/^\/\.netlify\/functions\/api/, '/api').replace(/\/+$/, '') || '/api';

  try {
    if (method === 'GET' && pathname === '/api/health') {
      return jsonResponse(200, { ok: true, runtime: 'netlify-function' });
    }

    if (method === 'GET' && pathname === '/api/office-location') {
      const payload = await runOfficeLocationLookup();
      return jsonResponse(200, payload);
    }

    if (method === 'POST' && pathname === '/api/diagnostic') {
      const body = await readJsonBody(req);
      const payload = await runDiagnosticGeneration(body);
      return jsonResponse(200, payload);
    }

    if (method === 'POST' && pathname === '/api/assistant') {
      const body = await readJsonBody(req);
      const payload = await runAssistantResponse(body);
      return jsonResponse(200, payload);
    }

    if (method === 'POST' && pathname === '/api/expert-request') {
      const body = await readJsonBody(req);
      const payload = await runExpertRequest(body);
      return jsonResponse(200, payload);
    }

    if (method === 'GET' && pathname === '/api/catalog') {
      return jsonResponse(200, commercialStore.getPublicCatalog());
    }

    if (method === 'POST' && pathname === '/api/quotes') {
      const body = (await readJsonBody(req)) as Partial<QuoteRequestInput> | undefined;
      const domains = Array.isArray(body?.domains)
        ? body.domains.filter((d): d is QuoteRequestInput['domains'][number] =>
            EXPERTISE_DOMAINS.includes(d as QuoteRequestInput['domains'][number]),
          )
        : [];
      const needSummary = typeof body?.needSummary === 'string' ? body.needSummary.trim() : '';
      const projectDescription =
        typeof body?.projectDescription === 'string' ? body.projectDescription.trim() : '';
      const targetObjectives =
        typeof body?.targetObjectives === 'string' ? body.targetObjectives.trim() : '';
      const companyName = typeof body?.companyName === 'string' ? body.companyName.trim() : '';
      const contactName = typeof body?.contactName === 'string' ? body.contactName.trim() : '';
      const contactEmail = typeof body?.contactEmail === 'string' ? body.contactEmail.trim() : '';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (
        domains.length === 0 ||
        !needSummary ||
        !projectDescription ||
        !targetObjectives ||
        !companyName ||
        !contactName ||
        !emailRegex.test(contactEmail)
      ) {
        return jsonResponse(400, {
          error:
            'Veuillez sélectionner au moins un domaine d’expertise et renseigner l’ensemble des champs obligatoires du devis ainsi qu’un e-mail professionnel valide.',
        });
      }

      const quote = commercialStore.createQuote({
        domains,
        needSummary: needSummary.slice(0, 300),
        projectDescription: projectDescription.slice(0, 2000),
        targetObjectives: targetObjectives.slice(0, 1000),
        indicativeBudget:
          typeof body?.indicativeBudget === 'string'
            ? body.indicativeBudget.trim().slice(0, 120)
            : undefined,
        desiredTimeline:
          typeof body?.desiredTimeline === 'string'
            ? body.desiredTimeline.trim().slice(0, 120)
            : undefined,
        companyName: companyName.slice(0, 160),
        contactName: contactName.slice(0, 120),
        contactEmail,
        contactRole:
          typeof body?.contactRole === 'string' ? body.contactRole.trim().slice(0, 120) : undefined,
        phone: typeof body?.phone === 'string' ? body.phone.trim().slice(0, 40) : undefined,
        relatedConsultingOfferId:
          typeof body?.relatedConsultingOfferId === 'string'
            ? body.relatedConsultingOfferId.trim().slice(0, 80)
            : undefined,
        diagnosticContext: body?.diagnosticContext,
      });

      const contactEmailTarget = process.env.CONTACT_EMAIL || 'contact@growthpilot-ai.fr';
      const mailtoSubject = encodeURIComponent(
        `[GrowthPilot AI] Demande de devis ${quote.referenceId} - ${quote.companyName}`,
      );
      const mailtoBody = encodeURIComponent(
        [
          `Référence : ${quote.referenceId}`,
          `Entreprise : ${quote.companyName}`,
          `Contact : ${quote.contactName} (${quote.contactEmail})`,
          `Domaines : ${quote.domains.join(', ')}`,
          `Besoin : ${quote.needSummary}`,
          `Objectifs : ${quote.targetObjectives}`,
          `Description : ${quote.projectDescription}`,
          quote.indicativeBudget ? `Budget indicatif : ${quote.indicativeBudget}` : null,
          quote.desiredTimeline ? `Délai souhaité : ${quote.desiredTimeline}` : null,
        ]
          .filter(Boolean)
          .join('\n'),
      );

      const webhookUrl = (process.env.EXPERT_WEBHOOK_URL || '').trim();
      if (webhookUrl) {
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'quote_request', quote }),
          });
        } catch (err) {
          console.error('[POST /api/quotes] Webhook forward failed:', err);
        }
      }

      return jsonResponse(201, {
        quote,
        referenceId: quote.referenceId,
        message:
          'Votre demande de devis personnalisé a bien été enregistrée (ne vaut pas commande ferme). Un conseiller GrowthPilot AI l’étudiera et reviendra vers vous.',
        mailtoHref: `mailto:${contactEmailTarget}?subject=${mailtoSubject}&body=${mailtoBody}`,
      });
    }

    if (method === 'POST' && pathname === '/api/orders/prepare') {
      const body = (await readJsonBody(req)) as Partial<OrderPreparationInput> | undefined;
      const billing = body?.billingProfile;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (
        !billing ||
        typeof billing.companyName !== 'string' ||
        !billing.companyName.trim() ||
        typeof billing.billingAddress !== 'string' ||
        !billing.billingAddress.trim() ||
        typeof billing.contactName !== 'string' ||
        !billing.contactName.trim() ||
        typeof billing.contactEmail !== 'string' ||
        !emailRegex.test(billing.contactEmail.trim())
      ) {
        return jsonResponse(400, {
          error:
            'Veuillez renseigner la raison sociale, l’adresse de facturation, le nom du contact et un e-mail professionnel valide.',
        });
      }

      const orderType =
        body?.orderType === 'consulting_retainer' ? 'consulting_retainer' : 'standard_services';

      const result = commercialStore.prepareOrder({
        orderType,
        serviceIds: Array.isArray(body?.serviceIds)
          ? body.serviceIds.filter((s): s is string => typeof s === 'string')
          : undefined,
        consultingOfferId:
          typeof body?.consultingOfferId === 'string' ? body.consultingOfferId : undefined,
        billingProfile: {
          companyName: billing.companyName.trim().slice(0, 160),
          siretOrVat: billing.siretOrVat?.trim().slice(0, 60) || undefined,
          billingAddress: billing.billingAddress.trim().slice(0, 260),
          contactName: billing.contactName.trim().slice(0, 120),
          contactEmail: billing.contactEmail.trim(),
          contactRole: billing.contactRole?.trim().slice(0, 100) || undefined,
        },
        cgvAccepted: body?.cgvAccepted === true,
        engagement3MonthsAccepted: body?.engagement3MonthsAccepted === true,
        projectNotes:
          typeof body?.projectNotes === 'string'
            ? body.projectNotes.trim().slice(0, 1000)
            : undefined,
      });

      if (result.error || !result.order) {
        return jsonResponse(400, { error: result.error || 'Préparation de commande invalide.' });
      }

      return jsonResponse(201, {
        order: result.order,
        referenceId: result.order.referenceId,
        message:
          'Préparation de commande enregistrée en attente de règlement. Aucun paiement en ligne n’a été prélevé (prestataire de paiement Phase 2 non encore connecté).',
      });
    }

    if (method === 'POST' && pathname === '/api/client/records') {
      const body = (await readJsonBody(req)) as { referenceIds?: unknown } | undefined;
      const referenceIds = Array.isArray(body?.referenceIds)
        ? body.referenceIds.filter((id): id is string => typeof id === 'string')
        : [];
      return jsonResponse(200, commercialStore.getClientRecords(referenceIds));
    }

    if (method === 'POST' && pathname === '/api/admin/verify') {
      const body = (await readJsonBody(req)) as { code?: string } | undefined;
      const provided = String(body?.code || req.headers.get('x-admin-code') || '').trim();
      if (!provided || provided !== ADMIN_ACCESS_CODE) {
        return jsonResponse(401, { error: 'Code d’accès administrateur incorrect.' });
      }
      return jsonResponse(200, { ok: true });
    }

    if (pathname.startsWith('/api/admin')) {
      if (!isAdminAuthorized(req)) {
        return jsonResponse(401, { error: 'Code d’accès administrateur invalide.' });
      }

      if (method === 'GET' && pathname === '/api/admin/overview') {
        return jsonResponse(200, commercialStore.getAdminOverview());
      }

      if (method === 'PUT' && pathname === '/api/admin/settings') {
        const body = (await readJsonBody(req)) as
          | { vatRate?: number; vatRegimeLabel?: string }
          | undefined;
        const updated = commercialStore.updateSettings({
          vatRate: body?.vatRate,
          vatRegimeLabel: body?.vatRegimeLabel,
        });
        return jsonResponse(200, { settings: updated });
      }

      if (method === 'POST' && pathname === '/api/admin/services') {
        const payload = (await readJsonBody(req)) as Partial<AdminCommercialService>;
        const result = commercialStore.upsertService(null, payload);
        if (result.error || !result.service) {
          return jsonResponse(400, { error: result.error });
        }
        return jsonResponse(201, { service: result.service });
      }

      const serviceMatch = pathname.match(/^\/api\/admin\/services\/([^/]+)$/);
      if (method === 'PUT' && serviceMatch) {
        const payload = (await readJsonBody(req)) as Partial<AdminCommercialService>;
        const result = commercialStore.upsertService(serviceMatch[1] || '', payload);
        if (result.error || !result.service) {
          return jsonResponse(404, { error: result.error });
        }
        return jsonResponse(200, { service: result.service });
      }

      const consultingMatch = pathname.match(/^\/api\/admin\/consulting\/([^/]+)$/);
      if (method === 'PUT' && consultingMatch) {
        const payload = (await readJsonBody(req)) as Partial<AdminConsultingOffer>;
        const result = commercialStore.updateConsultingOffer(consultingMatch[1] || '', payload);
        if (result.error || !result.offer) {
          return jsonResponse(404, { error: result.error });
        }
        return jsonResponse(200, { offer: result.offer });
      }

      const quoteMatch = pathname.match(/^\/api\/admin\/quotes\/([^/]+)$/);
      if (method === 'PATCH' && quoteMatch) {
        const body = (await readJsonBody(req)) as
          | { status?: QuoteRequestStatus; adminNote?: string }
          | undefined;
        if (!body?.status) {
          return jsonResponse(400, { error: 'Statut de devis requis.' });
        }
        const result = commercialStore.updateQuoteStatus(
          quoteMatch[1] || '',
          body.status,
          body.adminNote,
        );
        if (result.error || !result.quote) {
          return jsonResponse(404, { error: result.error });
        }
        return jsonResponse(200, { quote: result.quote });
      }

      const orderMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)$/);
      if (method === 'PATCH' && orderMatch) {
        const body = (await readJsonBody(req)) as {
          status?: OrderStatus;
          assignedExpertName?: string;
          missionStage?: string;
          deliverableSummary?: string;
          nextAppointmentNote?: string;
        };
        const result = commercialStore.updateOrderMission(orderMatch[1] || '', body);
        if (result.error || !result.order) {
          return jsonResponse(404, { error: result.error });
        }
        return jsonResponse(200, { order: result.order });
      }
    }

    return jsonResponse(404, { error: 'Point de terminaison API introuvable.' });
  } catch (err) {
    if (err instanceof HttpJsonError) {
      return jsonResponse(err.status, { error: err.message, ...(err.extra ?? {}) });
    }
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Netlify API Function Error]', msg);
    return jsonResponse(500, {
      error: 'Une erreur serveur est survenue lors du traitement de la requête.',
    });
  }
};
