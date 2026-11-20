import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  AdminCommercialService,
  AdminConsultingOffer,
  OrderPreparationInput,
  OrderStatus,
  QuoteRequestInput,
  QuoteRequestStatus,
} from './src/types/commercial.ts';
import { EXPERTISE_DOMAINS } from './src/types/commercial.ts';
import { commercialStore } from './src/server/commercialStore.ts';
import {
  HttpJsonError,
  runAssistantResponse,
  runDiagnosticGeneration,
  runExpertRequest,
  runOfficeLocationLookup,
} from './src/server/growthAiHandlers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const ADMIN_ACCESS_CODE = (process.env.ADMIN_ACCESS_CODE || 'GROWTHPILOT-ADMIN').trim();

function sendHandlerError(res: Response, error: unknown, fallbackMessage: string) {
  if (error instanceof HttpJsonError) {
    res.status(error.status).json({ error: error.message, ...(error.extra ?? {}) });
    return;
  }
  const msg = error instanceof Error ? error.message : String(error);
  console.error('[API Error]', msg);
  res.status(500).json({ error: fallbackMessage });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/office-location', async (_req: Request, res: Response) => {
    try {
      const payload = await runOfficeLocationLookup();
      res.json(payload);
    } catch (err) {
      sendHandlerError(res, err, 'GEOCODE_FETCH_FAILED');
    }
  });

  app.post('/api/diagnostic', async (req: Request, res: Response) => {
    try {
      const payload = await runDiagnosticGeneration(req.body);
      res.json(payload);
    } catch (err) {
      sendHandlerError(
        res,
        err,
        'Une erreur est survenue lors de la génération de votre diagnostic marketing. Veuillez réessayer.',
      );
    }
  });

  app.post('/api/assistant', async (req: Request, res: Response) => {
    try {
      const payload = await runAssistantResponse(req.body);
      res.json(payload);
    } catch (err) {
      sendHandlerError(
        res,
        err,
        "L'assistant IA n'a pas pu répondre pour le moment. Veuillez réessayer.",
      );
    }
  });

  app.post('/api/expert-request', async (req: Request, res: Response) => {
    try {
      const payload = await runExpertRequest(req.body);
      res.json(payload);
    } catch (err) {
      sendHandlerError(
        res,
        err,
        'Impossible de traiter votre demande d’accompagnement pour le moment.',
      );
    }
  });

  // === ROUTES COMMERCIALES (CATALOGUE, DEVIS, PRÉPARATION COMMANDE, SUIVI CLIENT) ===
  app.get('/api/catalog', (_req: Request, res: Response) => {
    res.json(commercialStore.getPublicCatalog());
  });

  app.post('/api/quotes', async (req: Request, res: Response) => {
    const body = req.body as Partial<QuoteRequestInput> | undefined;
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
      res.status(400).json({
        error:
          'Veuillez sélectionner au moins un domaine d’expertise et renseigner l’ensemble des champs obligatoires du devis ainsi qu’un e-mail professionnel valide.',
      });
      return;
    }

    const quote = commercialStore.createQuote({
      domains,
      needSummary: needSummary.slice(0, 300),
      projectDescription: projectDescription.slice(0, 2000),
      targetObjectives: targetObjectives.slice(0, 1000),
      indicativeBudget:
        typeof body?.indicativeBudget === 'string' ? body.indicativeBudget.trim().slice(0, 120) : undefined,
      desiredTimeline:
        typeof body?.desiredTimeline === 'string' ? body.desiredTimeline.trim().slice(0, 120) : undefined,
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

    res.status(201).json({
      quote,
      referenceId: quote.referenceId,
      message:
        'Votre demande de devis personnalisé a bien été enregistrée (ne vaut pas commande ferme). Un conseiller GrowthPilot AI l’étudiera et reviendra vers vous.',
      mailtoHref: `mailto:${contactEmailTarget}?subject=${mailtoSubject}&body=${mailtoBody}`,
    });
  });

  app.post('/api/orders/prepare', (req: Request, res: Response) => {
    const body = req.body as Partial<OrderPreparationInput> | undefined;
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
      res.status(400).json({
        error:
          'Veuillez renseigner la raison sociale, l’adresse de facturation, le nom du contact et un e-mail professionnel valide.',
      });
      return;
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
        typeof body?.projectNotes === 'string' ? body.projectNotes.trim().slice(0, 1000) : undefined,
    });

    if (result.error || !result.order) {
      res.status(400).json({ error: result.error || 'Préparation de commande invalide.' });
      return;
    }

    res.status(201).json({
      order: result.order,
      referenceId: result.order.referenceId,
      message:
        'Préparation de commande enregistrée en attente de règlement. Aucun paiement en ligne n’a été prélevé (prestataire de paiement Phase 2 non encore connecté).',
    });
  });

  app.post('/api/client/records', (req: Request, res: Response) => {
    const body = req.body as { referenceIds?: unknown } | undefined;
    const referenceIds = Array.isArray(body?.referenceIds)
      ? body.referenceIds.filter((id): id is string => typeof id === 'string')
      : [];
    res.json(commercialStore.getClientRecords(referenceIds));
  });

  // === ADMINISTRATION PROTÉGÉE PAR CODE D'ACCÈS ===
  const requireAdmin = (req: Request, res: Response): boolean => {
    const provided = String(req.header('x-admin-code') || '').trim();
    if (!provided || provided !== ADMIN_ACCESS_CODE) {
      res.status(401).json({ error: 'Code d’accès administrateur invalide.' });
      return false;
    }
    return true;
  };

  app.post('/api/admin/verify', (req: Request, res: Response) => {
    const provided = String(
      (req.body as { code?: string } | undefined)?.code || req.header('x-admin-code') || '',
    ).trim();
    if (!provided || provided !== ADMIN_ACCESS_CODE) {
      res.status(401).json({ error: 'Code d’accès administrateur incorrect.' });
      return;
    }
    res.json({ ok: true });
  });

  app.get('/api/admin/overview', (req: Request, res: Response) => {
    if (!requireAdmin(req, res)) return;
    res.json(commercialStore.getAdminOverview());
  });

  app.put('/api/admin/settings', (req: Request, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const body = req.body as { vatRate?: number; vatRegimeLabel?: string } | undefined;
    const updated = commercialStore.updateSettings({
      vatRate: body?.vatRate,
      vatRegimeLabel: body?.vatRegimeLabel,
    });
    res.json({ settings: updated });
  });

  app.post('/api/admin/services', (req: Request, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const payload = req.body as Partial<AdminCommercialService>;
    const result = commercialStore.upsertService(null, payload);
    if (result.error || !result.service) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.status(201).json({ service: result.service });
  });

  app.put('/api/admin/services/:id', (req: Request, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const serviceId = String(req.params.id || '');
    const payload = req.body as Partial<AdminCommercialService>;
    const result = commercialStore.upsertService(serviceId, payload);
    if (result.error || !result.service) {
      res.status(404).json({ error: result.error });
      return;
    }
    res.json({ service: result.service });
  });

  app.put('/api/admin/consulting/:id', (req: Request, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const offerId = String(req.params.id || '');
    const payload = req.body as Partial<AdminConsultingOffer>;
    const result = commercialStore.updateConsultingOffer(offerId, payload);
    if (result.error || !result.offer) {
      res.status(404).json({ error: result.error });
      return;
    }
    res.json({ offer: result.offer });
  });

  app.patch('/api/admin/quotes/:id', (req: Request, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const quoteId = String(req.params.id || '');
    const body = req.body as { status?: QuoteRequestStatus; adminNote?: string } | undefined;
    if (!body?.status) {
      res.status(400).json({ error: 'Statut de devis requis.' });
      return;
    }
    const result = commercialStore.updateQuoteStatus(quoteId, body.status, body.adminNote);
    if (result.error || !result.quote) {
      res.status(404).json({ error: result.error });
      return;
    }
    res.json({ quote: result.quote });
  });

  app.patch('/api/admin/orders/:id', (req: Request, res: Response) => {
    if (!requireAdmin(req, res)) return;
    const orderId = String(req.params.id || '');
    const body = req.body as {
      status?: OrderStatus;
      assignedExpertName?: string;
      missionStage?: string;
      deliverableSummary?: string;
      nextAppointmentNote?: string;
    };
    const result = commercialStore.updateOrderMission(orderId, body);
    if (result.error || !result.order) {
      res.status(404).json({ error: result.error });
      return;
    }
    res.json({ order: result.order });
  });

  // Tout appel /api/* non reconnu ou en erreur doit renvoyer du JSON (jamais du HTML SPA)
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Point de terminaison API introuvable.' });
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? ((err as { status: number }).status ?? 400)
          : 400;
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Requête JSON invalide ou erreur interne du serveur.';
      res.status(status).json({ error: message });
      return;
    }
    next(err);
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GrowthPilot AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
