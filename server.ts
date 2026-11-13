import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  DiagnosticInput,
  DiagnosticResult,
  DiagnosticServiceRecommendation,
  ExpertRequestInput,
} from './src/types/diagnostic.ts';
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
import { calculateTtc } from './src/utils/pricing.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const ADMIN_ACCESS_CODE = (process.env.ADMIN_ACCESS_CODE || 'GROWTHPILOT-ADMIN').trim();

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const diagnosticResponseSchema = {
  type: Type.OBJECT,
  properties: {
    maturityEvaluation: {
      type: Type.OBJECT,
      properties: {
        level: {
          type: Type.STRING,
          description:
            "Niveau global parmi : Émergente, Structurée, En accélération, ou Avancée.",
        },
        score: {
          type: Type.INTEGER,
          description: "Score global de maturité marketing sur 100 (entier entre 15 et 95).",
        },
        justification: {
          type: Type.STRING,
          description:
            "Justification factuelle du score attribué en s'appuyant uniquement sur les réponses fournies.",
        },
        summary: {
          type: Type.STRING,
          description: "Présentation synthétique de la situation marketing actuelle (2 à 3 phrases).",
        },
        topGrowthOpportunity: {
          type: Type.STRING,
          description: "Principale opportunité de croissance identifiée pour les 90 prochains jours.",
        },
        missingInformationNote: {
          type: Type.STRING,
          description:
            "Mention claire des informations facultatives absentes ou à vérifier avant déploiement (ex: absence de site web ou de budget précisé), ou chaîne vide si tout est renseigné.",
        },
      },
      required: [
        'level',
        'score',
        'justification',
        'summary',
        'topGrowthOpportunity',
        'missingInformationNote',
      ],
    },
    strategicAnalysis: {
      type: Type.OBJECT,
      properties: {
        strengths: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "2 à 3 points forts identifiés à partir du profil saisi.",
        },
        weaknesses: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "2 à 3 faiblesses ou points de friction identifiés.",
        },
        opportunities: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "2 à 3 opportunités de marché ou d'acquisition B2B.",
        },
        improvementAxes: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "3 axes d'amélioration prioritaires.",
        },
      },
      required: ['strengths', 'weaknesses', 'opportunities', 'improvementAxes'],
    },
    domainAnalyses: {
      type: Type.ARRAY,
      description:
        "Exactement 5 domaines dans cet ordre : 1. Acquisition et prospection, 2. SEO et visibilité GEO, 3. Contenu et communication, 4. Automatisation et CRM, 5. Mesure de la performance.",
      items: {
        type: Type.OBJECT,
        properties: {
          domainName: { type: Type.STRING },
          maturityLevel: {
            type: Type.STRING,
            description: "Niveau parmi : Faible, Intermédiaire, Solide, Avancée.",
          },
          maturityScore: {
            type: Type.INTEGER,
            description: "Score estimé du domaine sur 100 (entier entre 10 et 95).",
          },
          explanation: {
            type: Type.STRING,
            description: "Explication concise (1 à 2 phrases) adaptée au profil.",
          },
        },
        required: ['domainName', 'maturityLevel', 'maturityScore', 'explanation'],
      },
    },
    recommendations: {
      type: Type.ARRAY,
      description: "Exactement 3 recommandations prioritaires.",
      items: {
        type: Type.OBJECT,
        properties: {
          number: { type: Type.STRING, description: "01, 02 ou 03" },
          title: { type: Type.STRING },
          priority: {
            type: Type.STRING,
            description: "Niveau de priorité : Haute, Stratégique, ou Moyenne.",
          },
          identifiedIssue: {
            type: Type.STRING,
            description: "Problématique identifiée.",
          },
          proposedSolution: {
            type: Type.STRING,
            description: "Solution proposée adaptée aux moyens d'une PME B2B.",
          },
          concreteActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "2 à 3 actions concrètes rattachées à cette recommandation.",
          },
          expectedCommercialImpact: {
            type: Type.STRING,
            description: "Impact commercial attendu décrit avec réalisme sans inventer de faux résultats historiques.",
          },
        },
        required: [
          'number',
          'title',
          'priority',
          'identifiedIssue',
          'proposedSolution',
          'concreteActions',
          'expectedCommercialImpact',
        ],
      },
    },
    growthPlan30Days: {
      type: Type.ARRAY,
      description:
        "Plan d'action personnalisé sur 30 jours en exactement 4 semaines : Semaine 1 (Analyse et structuration), Semaine 2 (Mise en place des actions), Semaine 3 (Optimisation), Semaine 4 (Mesure et ajustements).",
      items: {
        type: Type.OBJECT,
        properties: {
          weekNumber: { type: Type.INTEGER, description: "1, 2, 3 ou 4" },
          weekTitle: {
            type: Type.STRING,
            description: "Ex: Semaine 1 : Analyse et structuration",
          },
          phaseLabel: { type: Type.STRING },
          themeSummary: { type: Type.STRING },
          actions: {
            type: Type.ARRAY,
            description: "2 à 3 actions concrètes personnalisées pour cette semaine.",
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                objective: { type: Type.STRING },
                priority: { type: Type.STRING, description: "Haute ou Moyenne" },
                estimatedDuration: { type: Type.STRING, description: "Ex: 3 heures, 1 demi-journée" },
                associatedKpi: { type: Type.STRING },
              },
              required: [
                'name',
                'description',
                'objective',
                'priority',
                'estimatedDuration',
                'associatedKpi',
              ],
            },
          },
        },
        required: ['weekNumber', 'weekTitle', 'phaseLabel', 'themeSummary', 'actions'],
      },
    },
    recommendedKpis: {
      type: Type.OBJECT,
      properties: {
        leadsIndicator: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
            targetGuidance: { type: Type.STRING },
            trackingMethod: { type: Type.STRING },
          },
          required: ['label', 'targetGuidance', 'trackingMethod'],
        },
        costPerOpportunityIndicator: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
            targetGuidance: { type: Type.STRING },
            trackingMethod: { type: Type.STRING },
          },
          required: ['label', 'targetGuidance', 'trackingMethod'],
        },
        conversionRateIndicator: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
            targetGuidance: { type: Type.STRING },
            trackingMethod: { type: Type.STRING },
          },
          required: ['label', 'targetGuidance', 'trackingMethod'],
        },
        disclaimer: {
          type: Type.STRING,
          description:
            "Rappel clair que ces KPI sont des indicateurs recommandés à suivre et non des mesures réelles issues d'un outil connecté.",
        },
      },
      required: [
        'leadsIndicator',
        'costPerOpportunityIndicator',
        'conversionRateIndicator',
        'disclaimer',
      ],
    },
    recommendedServices: {
      type: Type.ARRAY,
      description:
        "2 à 3 prestations du catalogue GrowthPilot AI strictement sélectionnées parmi la liste fournie (ou besoin sur mesure clairement indiqué). Ne jamais inventer de tarif.",
      items: {
        type: Type.OBJECT,
        properties: {
          serviceId: {
            type: Type.STRING,
            description:
              "Identifiant exact de la prestation du catalogue actif fourni dans le prompt, ou 'custom-quote' si aucun service standard ne convient.",
          },
          serviceName: {
            type: Type.STRING,
            description: "Nom exact de la prestation catalogue ou intitulé d'accompagnement sur mesure.",
          },
          detectedNeed: {
            type: Type.STRING,
            description: "Besoin détecté dans l'entreprise à partir de ses réponses.",
          },
          recommendationReason: {
            type: Type.STRING,
            description: "Raison de la recommandation reliée aux faiblesses identifiées.",
          },
          expectedBenefit: {
            type: Type.STRING,
            description: "Bénéfice commercial ou opérationnel attendu sans chiffres inventés.",
          },
          isStandardized: {
            type: Type.BOOLEAN,
            description: "true si c'est une prestation standardisée du catalogue, false si sur mesure.",
          },
        },
        required: [
          'serviceId',
          'serviceName',
          'detectedNeed',
          'recommendationReason',
          'expectedBenefit',
          'isStandardized',
        ],
      },
    },
  },
  required: [
    'maturityEvaluation',
    'strategicAnalysis',
    'domainAnalyses',
    'recommendations',
    'recommendedServices',
    'growthPlan30Days',
    'recommendedKpis',
  ],
};

async function callGeminiWithRetry<T>(operation: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const message = error instanceof Error ? error.message : String(error);
      const isTransient =
        message.includes('429') ||
        message.includes('503') ||
        message.includes('500') ||
        message.includes('UNAVAILABLE') ||
        message.includes('RESOURCE_EXHAUSTED');

      if (!isTransient || attempt === maxRetries) {
        throw error;
      }
      const delayMs = 600 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function validateDiagnosticInput(body: unknown): DiagnosticInput | null {
  if (!body || typeof body !== 'object') return null;
  const r = body as Record<string, unknown>;

  const sector = typeof r.sector === 'string' ? r.sector.trim() : '';
  const companySize = typeof r.companySize === 'string' ? r.companySize.trim() : '';
  const clientType = typeof r.clientType === 'string' ? r.clientType.trim() : '';
  const digitalMaturity = typeof r.digitalMaturity === 'string' ? r.digitalMaturity.trim() : '';
  const primaryGoal = typeof r.primaryGoal === 'string' ? r.primaryGoal.trim() : '';
  const mainChallenge = typeof r.mainChallenge === 'string' ? r.mainChallenge.trim() : '';

  if (!sector || !companySize || !primaryGoal || !mainChallenge) {
    return null;
  }

  const companyName = typeof r.companyName === 'string' ? r.companyName.trim().slice(0, 120) : '';
  const website = typeof r.website === 'string' ? r.website.trim().slice(0, 200) : '';
  const monthlyBudget =
    typeof r.monthlyBudget === 'string' ? r.monthlyBudget.trim().slice(0, 120) : '';
  const acquisitionChannels = Array.isArray(r.acquisitionChannels)
    ? r.acquisitionChannels
        .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
        .map((c) => c.trim().slice(0, 80))
    : [];

  return {
    companyName: companyName || undefined,
    sector: sector.slice(0, 120),
    companySize: companySize.slice(0, 80),
    clientType: (clientType || 'PME / ETI B2B').slice(0, 100),
    website: website || undefined,
    monthlyBudget: monthlyBudget || undefined,
    acquisitionChannels,
    digitalMaturity: (digitalMaturity || 'Intermédiaire').slice(0, 100),
    primaryGoal: primaryGoal.slice(0, 260),
    mainChallenge: mainChallenge.slice(0, 700),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/office-location', async (_req: Request, res: Response) => {
    const mapsApiKey =
      process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '';
    if (!mapsApiKey) {
      res.status(503).json({ error: 'MAPS_API_KEY_NOT_CONFIGURED' });
      return;
    }

    const addressQuery = encodeURIComponent('210 Avenue de Versailles, 75016 Paris, France');
    try {
      const geocodeRes = await fetch(
        `https://geocode.googleapis.com/v4/geocode/address/${addressQuery}?languageCode=fr&regionCode=fr`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': mapsApiKey,
            'X-Goog-FieldMask': 'results.placeId,results.location,results.formattedAddress',
            'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
          },
        },
      );

      const data = (await geocodeRes.json().catch(() => ({}))) as {
        results?: Array<{
          placeId?: string;
          formattedAddress?: string;
          location?: { latitude?: number; longitude?: number };
        }>;
        error?: { status?: string; message?: string };
      };

      if (geocodeRes.status === 429 || data?.error?.status === 'RESOURCE_EXHAUSTED') {
        res.status(429).json({ errorStatus: 'RESOURCE_EXHAUSTED' });
        return;
      }

      const first = data?.results?.[0];
      const lat = first?.location?.latitude;
      const lng = first?.location?.longitude;
      if (!geocodeRes.ok || !first || typeof lat !== 'number' || typeof lng !== 'number') {
        res.status(502).json({ error: data?.error?.message || 'GEOCODE_UNAVAILABLE' });
        return;
      }

      res.json({
        location: { lat, lng },
        formattedAddress: first.formattedAddress || '210 Avenue de Versailles, 75016 Paris, France',
        placeId: first.placeId || null,
      });
    } catch (err) {
      console.error('[GET /api/office-location] Error:', err);
      res.status(500).json({ error: 'GEOCODE_FETCH_FAILED' });
    }
  });

  app.post('/api/diagnostic', async (req: Request, res: Response) => {
    const input = validateDiagnosticInput(req.body);
    if (!input) {
      res.status(400).json({
        error:
          'Veuillez renseigner au minimum votre secteur, la taille de votre entreprise, votre objectif prioritaire et votre difficulté principale.',
      });
      return;
    }

    try {
      const ai = getGeminiClient();

      const missingFields: string[] = [];
      if (!input.companyName) missingFields.push("Nom de l'entreprise non précisé");
      if (!input.website) missingFields.push('Site internet non renseigné (audit SEO/GEO basé uniquement sur le secteur)');
      if (!input.monthlyBudget) missingFields.push('Budget marketing mensuel non communiqué');
      if (input.acquisitionChannels.length === 0) {
        missingFields.push("Canaux d'acquisition actuels non précisés");
      }

      const catalog = commercialStore.getPublicCatalog();
      const catalogPromptBlock = catalog.services
        .map(
          (svc) =>
            `- ID="${svc.id}" | Nom="${svc.name}" | Domaine="${svc.domain}" | Tarif officiel HT=${svc.priceHt} EUR | Résumé="${svc.problemAddressed}"`,
        )
        .join('\n');

      const prompt = [
        "Tu es directeur conseil en Growth Marketing B2B pour les PME françaises (10 à 100 salariés).",
        "Analyse avec rigueur les informations suivantes pour produire un diagnostic personnalisé, une analyse de 5 domaines, 3 recommandations prioritaires, 2 à 3 prestations recommandées du catalogue et un plan d'action sur 30 jours.",
        "",
        "=== INFORMATIONS ENTREPRISE ===",
        `- Entreprise : ${input.companyName || 'Non renseigné'}`,
        `- Secteur d'activité : ${input.sector}`,
        `- Taille de l'entreprise : ${input.companySize}`,
        `- Type de clientèle ciblée : ${input.clientType}`,
        `- Site internet : ${input.website || 'Non renseigné'}`,
        "",
        "=== SITUATION MARKETING ===",
        `- Budget marketing mensuel : ${input.monthlyBudget || 'Non renseigné'}`,
        `- Canaux d'acquisition utilisés : ${input.acquisitionChannels.length > 0 ? input.acquisitionChannels.join(', ') : 'Non renseigné'}`,
        `- Niveau de maturité digitale perçu : ${input.digitalMaturity}`,
        `- Principale difficulté rencontrée : ${input.mainChallenge}`,
        `- Objectif commercial prioritaire : ${input.primaryGoal}`,
        "",
        "=== CATALOGUE OFFICIEL GROWTH SERVICES DISPONIBLE ===",
        catalogPromptBlock,
        "",
        "=== RÈGLES STRICTES DE VÉRACITÉ & CATALOGUE ===",
        "- N'invente JAMAIS de chiffres de trafic, de chiffre d'affaires, de performances historiques, ni de caractéristiques techniques sur le site web s'il n'a pas été audité directement.",
        `- Éléments manquants à signaler explicitement dans missingInformationNote : ${missingFields.length > 0 ? missingFields.join(' ; ') : 'Aucun élément manquant majeur'}.`,
        "- Évalue exactement ces 5 domaines dans domainAnalyses : 'Acquisition et prospection', 'SEO et visibilité GEO', 'Contenu et communication', 'Automatisation et CRM', 'Mesure de la performance'.",
        "- Dans recommendedServices, sélectionne 2 à 3 prestations pertinentes UNIQUEMENT parmi la liste officielle ci-dessus (en conservant exactement le serviceId et serviceName). Si un besoin dépasse le périmètre standard, ajoute au maximum 1 recommandation avec serviceId='custom-quote' et isStandardized=false. N'invente JAMAIS un tarif ou une prestation hors catalogue.",
        "- Construis un plan d'action sur 30 jours en 4 semaines distinctes et adaptées à ce contexte précis :",
        "  * Semaine 1 : Analyse et structuration",
        "  * Semaine 2 : Mise en place des actions",
        "  * Semaine 3 : Optimisation",
        "  * Semaine 4 : Mesure et ajustements",
        "- Dans recommendedKpis, présente des indicateurs recommandés à suivre (et rappelle explicitement qu'il ne s'agit pas de mesures réelles).",
        "- Rédige intégralement en français clair et professionnel.",
      ].join('\n');

      const response = await callGeminiWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              "Tu es GrowthPilot AI, plateforme de Growth Marketing B2B pour PME françaises. Tu génères des diagnostics structurés, pragmatiques et sans données inventées. Respecte strictement le schéma JSON fourni et les identifiants exacts du catalogue officiel.",
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: diagnosticResponseSchema,
          },
        }),
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('EMPTY_RESPONSE');
      }

      const diagnostic = JSON.parse(rawText) as DiagnosticResult;

      // Hydratation stricte des tarifs depuis le catalogue administré (source unique de vérité)
      const hydratedServices: DiagnosticServiceRecommendation[] = Array.isArray(
        diagnostic.recommendedServices,
      )
        ? diagnostic.recommendedServices.map((rec) => {
            const matched =
              catalog.services.find((svc) => svc.id === rec.serviceId) ??
              catalog.services.find(
                (svc) => svc.name.toLowerCase() === String(rec.serviceName || '').toLowerCase(),
              );
            if (matched) {
              return {
                serviceId: matched.id,
                serviceName: matched.name,
                detectedNeed: rec.detectedNeed,
                recommendationReason: rec.recommendationReason,
                expectedBenefit: rec.expectedBenefit,
                isStandardized: true,
                priceHt: matched.priceHt,
                priceTtc: calculateTtc(matched.priceHt, catalog.settings.vatRate),
                domain: matched.domain,
              };
            }
            return {
              serviceId: 'custom-quote',
              serviceName: rec.serviceName || 'Accompagnement personnalisé sur devis',
              detectedNeed: rec.detectedNeed,
              recommendationReason: rec.recommendationReason,
              expectedBenefit: rec.expectedBenefit,
              isStandardized: false,
              priceHt: null,
              priceTtc: null,
            };
          })
        : [];

      diagnostic.recommendedServices = hydratedServices;

      res.json({
        diagnostic,
        input,
        generatedAt: new Date().toISOString(),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('[POST /api/diagnostic] Error:', message);

      if (message === 'MISSING_API_KEY') {
        res.status(503).json({
          error:
            "Le service d'analyse IA n'est pas configuré pour le moment. Vérifiez la clé GEMINI_API_KEY dans les paramètres.",
        });
        return;
      }

      if (
        message.includes('403') ||
        message.includes('PERMISSION_DENIED') ||
        message.includes('API_KEY_INVALID')
      ) {
        res.status(502).json({
          error:
            "L'authentification auprès de l'API Gemini a échoué. Veuillez vérifier la clé API configurée.",
        });
        return;
      }

      if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'Le service reçoit actuellement un volume élevé de demandes. Veuillez réessayer dans quelques instants.',
        });
        return;
      }

      res.status(500).json({
        error:
          'Une erreur est survenue lors de la génération de votre diagnostic marketing. Veuillez réessayer.',
      });
    }
  });

  app.post('/api/assistant', async (req: Request, res: Response) => {
    const body = req.body as {
      question?: string;
      history?: Array<{ role?: string; content?: string }>;
      diagnosticContext?: {
        input?: DiagnosticInput;
        diagnostic?: DiagnosticResult;
      };
      completedActionCount?: number;
      totalActionCount?: number;
    };

    const question = typeof body?.question === 'string' ? body.question.trim() : '';
    if (!question) {
      res.status(400).json({ error: 'Veuillez saisir une question pour votre assistant IA.' });
      return;
    }

    try {
      const ai = getGeminiClient();

      const ctx = body?.diagnosticContext;
      const contextBlock = ctx?.diagnostic
        ? [
            '=== CONTEXTE DU DIAGNOSTIC EXISTANT ===',
            `Entreprise : ${ctx.input?.companyName || 'Non précisée'} (${ctx.input?.sector || 'B2B'}, ${ctx.input?.companySize || 'PME'})`,
            `Objectif prioritaire : ${ctx.input?.primaryGoal || 'Non précisé'}`,
            `Difficulté principale : ${ctx.input?.mainChallenge || 'Non précisée'}`,
            `Score de maturité : ${ctx.diagnostic.maturityEvaluation.score}/100 (${ctx.diagnostic.maturityEvaluation.level})`,
            `Opportunité clé : ${ctx.diagnostic.maturityEvaluation.topGrowthOpportunity}`,
            `Recommandations : ${ctx.diagnostic.recommendations.map((r) => `${r.number}. ${r.title} (${r.proposedSolution})`).join(' | ')}`,
            `Plan 30 jours : ${ctx.diagnostic.growthPlan30Days.map((w) => `${w.weekTitle}: ${w.actions.map((a) => a.name).join(', ')}`).join(' | ')}`,
            typeof body.completedActionCount === 'number' && typeof body.totalActionCount === 'number'
              ? `Progression actuelle : ${body.completedActionCount}/${body.totalActionCount} actions terminées.`
              : '',
          ]
            .filter(Boolean)
            .join('\n')
        : "L'utilisateur n'a pas encore généré de diagnostic personnalisé. Réponds de façon pratique pour une dirigeante ou responsable marketing B2B et propose-lui de lancer son diagnostic.";

      const recentHistory = Array.isArray(body?.history)
        ? body.history
            .slice(-6)
            .map((m) => `${m.role === 'user' ? 'Utilisateur' : 'Assistant'} : ${String(m.content || '').slice(0, 400)}`)
            .join('\n')
        : '';

      const prompt = [
        contextBlock,
        recentHistory ? `\n=== HISTORIQUE RÉCENT ===\n${recentHistory}` : '',
        `\n=== QUESTION ACTUELLE ===\n${question.slice(0, 1000)}`,
      ].join('\n');

      const assistantSchema = {
        type: Type.OBJECT,
        properties: {
          answer: {
            type: Type.STRING,
            description:
              'Réponse claire, structurée, encourageante et actionnable en français (max 180 mots). Ne jamais inventer de métriques ou résultats fictifs.',
          },
          suggestedFollowUps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 ou 3 suggestions courtes de questions suivantes pertinentes.',
          },
        },
        required: ['answer', 'suggestedFollowUps'],
      };

      const response = await callGeminiWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              "Tu es l'assistant Growth Marketing de GrowthPilot AI. Tu adoptes un ton professionnel, chaleureux, encourageant et accessible, sans jamais être infantilisant. Tu t'appuies concrètement sur le diagnostic et le plan d'action fournis quand ils existent, sans jamais inventer de fausses données de performance.",
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: assistantSchema,
          },
        }),
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('EMPTY_RESPONSE');
      }

      const parsed = JSON.parse(rawText) as {
        answer: string;
        suggestedFollowUps: string[];
      };

      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('[POST /api/assistant] Error:', message);
      if (message === 'MISSING_API_KEY') {
        res.status(503).json({
          error: "L'assistant IA n'est pas configuré pour le moment (GEMINI_API_KEY manquante).",
        });
        return;
      }
      res.status(500).json({
        error: "L'assistant IA n'a pas pu répondre pour le moment. Veuillez réessayer.",
      });
    }
  });

  app.post('/api/expert-request', async (req: Request, res: Response) => {
    const body = req.body as Partial<ExpertRequestInput> | undefined;
    const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
    const company = typeof body?.company === 'string' ? body.company.trim() : '';
    const workEmail = typeof body?.workEmail === 'string' ? body.workEmail.trim() : '';
    const jobTitle = typeof body?.jobTitle === 'string' ? body.jobTitle.trim() : '';
    const primaryNeed = typeof body?.primaryNeed === 'string' ? body.primaryNeed.trim() : '';
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const consentAccepted = body?.consentAccepted === true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fullName || !company || !jobTitle || !primaryNeed || !emailRegex.test(workEmail)) {
      res.status(400).json({
        error:
          'Veuillez renseigner votre nom complet, votre entreprise, votre fonction, un e-mail professionnel valide et votre besoin principal.',
      });
      return;
    }

    if (!consentAccepted) {
      res.status(400).json({
        error: 'Veuillez confirmer votre consentement au traitement de votre demande de contact.',
      });
      return;
    }

    const referenceId = `GP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const contactEmail = process.env.CONTACT_EMAIL || 'contact@growthpilot-ai.fr';
    const webhookUrl = (process.env.EXPERT_WEBHOOK_URL || '').trim();

    const summaryLines = [
      `Référence : ${referenceId}`,
      `Contact : ${fullName} (${jobTitle})`,
      `Entreprise : ${company}`,
      `E-mail : ${workEmail}`,
      `Besoin principal : ${primaryNeed}`,
      message ? `Message : ${message}` : null,
      body?.diagnosticContext
        ? `Diagnostic joint : ${body.diagnosticContext.sector} · ${body.diagnosticContext.companySize} · Maturité ${body.diagnosticContext.maturityLevel} (${body.diagnosticContext.maturityScore}/100)`
        : null,
    ].filter((line): line is string => Boolean(line));

    const formattedSummary = summaryLines.join('\n');
    const mailtoSubject = encodeURIComponent(
      `[GrowthPilot AI] Demande d'accompagnement - ${company} (${referenceId})`,
    );
    const mailtoBody = encodeURIComponent(formattedSummary);
    const mailtoHref = `mailto:${contactEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

    if (webhookUrl) {
      try {
        const webhookResponse = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            referenceId,
            fullName,
            company,
            workEmail,
            jobTitle,
            primaryNeed,
            message,
            diagnosticContext: body?.diagnosticContext ?? null,
            submittedAt: new Date().toISOString(),
          }),
        });

        if (!webhookResponse.ok) {
          throw new Error(`Webhook status ${webhookResponse.status}`);
        }

        res.json({
          referenceId,
          deliveryMode: 'webhook_sent',
          contactEmail,
          message:
            'Votre demande d’accompagnement a bien été transmise à l’équipe GrowthPilot AI via le canal configuré.',
          formattedSummary,
          mailtoHref,
          submittedAt: new Date().toISOString(),
        });
        return;
      } catch (err) {
        console.error('[POST /api/expert-request] Webhook forward failed:', err);
      }
    }

    res.json({
      referenceId,
      deliveryMode: 'manual_handoff',
      contactEmail,
      message:
        "Aucun service d’envoi automatique d’e-mails n’est configuré sur cette instance. Votre demande structurée est prête ci-dessous pour être envoyée directement à notre équipe via votre messagerie ou copiée.",
      formattedSummary,
      mailtoHref,
      submittedAt: new Date().toISOString(),
    });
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
