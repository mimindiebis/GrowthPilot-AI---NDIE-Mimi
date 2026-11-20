import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  DiagnosticInput,
  DiagnosticResult,
  DiagnosticServiceRecommendation,
  ExpertRequestInput,
} from '../types/diagnostic.ts';
import { commercialStore } from './commercialStore.ts';
import { calculateTtc } from '../utils/pricing.ts';

export class HttpJsonError extends Error {
  status: number;
  extra?: Record<string, unknown>;

  constructor(status: number, message: string, extra?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 22000,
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
            'Niveau global parmi : Émergente, Structurée, En accélération, ou Avancée.',
        },
        score: {
          type: Type.INTEGER,
          description: 'Score global de maturité marketing sur 100 (entier entre 15 et 95).',
        },
        justification: {
          type: Type.STRING,
          description:
            "Justification factuelle du score attribué en s'appuyant uniquement sur les réponses fournies.",
        },
        summary: {
          type: Type.STRING,
          description: 'Présentation synthétique de la situation marketing actuelle (2 à 3 phrases).',
        },
        topGrowthOpportunity: {
          type: Type.STRING,
          description: 'Principale opportunité de croissance identifiée pour les 90 prochains jours.',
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
          description: '2 à 3 points forts identifiés à partir du profil saisi.',
        },
        weaknesses: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: '2 à 3 faiblesses ou points de friction identifiés.',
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
        'Exactement 5 domaines dans cet ordre : 1. Acquisition et prospection, 2. SEO et visibilité GEO, 3. Contenu et communication, 4. Automatisation et CRM, 5. Mesure de la performance.',
      items: {
        type: Type.OBJECT,
        properties: {
          domainName: { type: Type.STRING },
          maturityLevel: {
            type: Type.STRING,
            description: 'Niveau parmi : Faible, Intermédiaire, Solide, Avancée.',
          },
          maturityScore: {
            type: Type.INTEGER,
            description: 'Score estimé du domaine sur 100 (entier entre 10 et 95).',
          },
          explanation: {
            type: Type.STRING,
            description: 'Explication concise (1 à 2 phrases) adaptée au profil.',
          },
        },
        required: ['domainName', 'maturityLevel', 'maturityScore', 'explanation'],
      },
    },
    recommendations: {
      type: Type.ARRAY,
      description: 'Exactement 3 recommandations prioritaires.',
      items: {
        type: Type.OBJECT,
        properties: {
          number: { type: Type.STRING, description: '01, 02 ou 03' },
          title: { type: Type.STRING },
          priority: {
            type: Type.STRING,
            description: 'Niveau de priorité : Haute, Stratégique, ou Moyenne.',
          },
          identifiedIssue: {
            type: Type.STRING,
            description: 'Problématique identifiée.',
          },
          proposedSolution: {
            type: Type.STRING,
            description: "Solution proposée adaptée aux moyens d'une PME B2B.",
          },
          concreteActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 à 3 actions concrètes rattachées à cette recommandation.',
          },
          expectedCommercialImpact: {
            type: Type.STRING,
            description:
              'Impact commercial attendu décrit avec réalisme sans inventer de faux résultats historiques.',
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
          weekNumber: { type: Type.INTEGER, description: '1, 2, 3 ou 4' },
          weekTitle: {
            type: Type.STRING,
            description: 'Ex: Semaine 1 : Analyse et structuration',
          },
          phaseLabel: { type: Type.STRING },
          themeSummary: { type: Type.STRING },
          actions: {
            type: Type.ARRAY,
            description: '2 à 3 actions concrètes personnalisées pour cette semaine.',
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                objective: { type: Type.STRING },
                priority: { type: Type.STRING, description: 'Haute ou Moyenne' },
                estimatedDuration: { type: Type.STRING, description: 'Ex: 3 heures, 1 demi-journée' },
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
            description: 'Raison de la recommandation reliée aux faiblesses identifiées.',
          },
          expectedBenefit: {
            type: Type.STRING,
            description: 'Bénéfice commercial ou opérationnel attendu sans chiffres inventés.',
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

async function callGeminiWithRetry<T>(operation: () => Promise<T>, maxRetries = 1): Promise<T> {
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

export function validateDiagnosticInput(body: unknown): DiagnosticInput | null {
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

export async function runDiagnosticGeneration(rawBody: unknown) {
  const input = validateDiagnosticInput(rawBody);
  if (!input) {
    throw new HttpJsonError(
      400,
      'Veuillez renseigner au minimum votre secteur, la taille de votre entreprise, votre objectif prioritaire et votre difficulté principale.',
    );
  }

  try {
    const ai = getGeminiClient();

    const missingFields: string[] = [];
    if (!input.companyName) missingFields.push("Nom de l'entreprise non précisé");
    if (!input.website) {
      missingFields.push('Site internet non renseigné (audit SEO/GEO basé uniquement sur le secteur)');
    }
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
      'Tu es directeur conseil en Growth Marketing B2B pour les PME françaises (10 à 100 salariés).',
      "Analyse avec rigueur les informations suivantes pour produire un diagnostic personnalisé, une analyse de 5 domaines, 3 recommandations prioritaires, 2 à 3 prestations recommandées du catalogue et un plan d'action sur 30 jours.",
      '',
      '=== INFORMATIONS ENTREPRISE ===',
      `- Entreprise : ${input.companyName || 'Non renseigné'}`,
      `- Secteur d'activité : ${input.sector}`,
      `- Taille de l'entreprise : ${input.companySize}`,
      `- Type de clientèle ciblée : ${input.clientType}`,
      `- Site internet : ${input.website || 'Non renseigné'}`,
      '',
      '=== SITUATION MARKETING ===',
      `- Budget marketing mensuel : ${input.monthlyBudget || 'Non renseigné'}`,
      `- Canaux d'acquisition utilisés : ${input.acquisitionChannels.length > 0 ? input.acquisitionChannels.join(', ') : 'Non renseigné'}`,
      `- Niveau de maturité digitale perçu : ${input.digitalMaturity}`,
      `- Principale difficulté rencontrée : ${input.mainChallenge}`,
      `- Objectif commercial prioritaire : ${input.primaryGoal}`,
      '',
      '=== CATALOGUE OFFICIEL GROWTH SERVICES DISPONIBLE ===',
      catalogPromptBlock,
      '',
      '=== RÈGLES STRICTES DE VÉRACITÉ & CATALOGUE ===',
      "- N'invente JAMAIS de chiffres de trafic, de chiffre d'affaires, de performances historiques, ni de caractéristiques techniques sur le site web s'il n'a pas été audité directement.",
      `- Éléments manquants à signaler explicitement dans missingInformationNote : ${missingFields.length > 0 ? missingFields.join(' ; ') : 'Aucun élément manquant majeur'}.`,
      "- Évalue exactement ces 5 domaines dans domainAnalyses : 'Acquisition et prospection', 'SEO et visibilité GEO', 'Contenu et communication', 'Automatisation et CRM', 'Mesure de la performance'.",
      "- Dans recommendedServices, sélectionne 2 à 3 prestations pertinentes UNIQUEMENT parmi la liste officielle ci-dessus (en conservant exactement le serviceId et serviceName). Si un besoin dépasse le périmètre standard, ajoute au maximum 1 recommandation avec serviceId='custom-quote' et isStandardized=false. N'invente JAMAIS un tarif ou une prestation hors catalogue.",
      "- Construis un plan d'action sur 30 jours en 4 semaines distinctes et adaptées à ce contexte précis :",
      '  * Semaine 1 : Analyse et structuration',
      '  * Semaine 2 : Mise en place des actions',
      '  * Semaine 3 : Optimisation',
      '  * Semaine 4 : Mesure et ajustements',
      "- Dans recommendedKpis, présente des indicateurs recommandés à suivre (et rappelle explicitement qu'il ne s'agit pas de mesures réelles).",
      '- Rédige intégralement en français clair et professionnel.',
    ].join('\n');

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Tu es GrowthPilot AI, plateforme de Growth Marketing B2B pour PME françaises. Tu génères des diagnostics structurés, pragmatiques et sans données inventées. Respecte strictement le schéma JSON fourni et les identifiants exacts du catalogue officiel.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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

    return {
      diagnostic,
      input,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    if (error instanceof HttpJsonError) {
      throw error;
    }
    const message = error instanceof Error ? error.message : String(error);
    console.error('[POST /api/diagnostic] Error:', message);

    if (message === 'MISSING_API_KEY') {
      throw new HttpJsonError(
        503,
        "Le service d'analyse IA n'est pas configuré pour le moment. Vérifiez la variable GEMINI_API_KEY dans les paramètres de votre hébergement.",
      );
    }

    if (
      message.includes('403') ||
      message.includes('PERMISSION_DENIED') ||
      message.includes('API_KEY_INVALID')
    ) {
      throw new HttpJsonError(
        502,
        "L'authentification auprès de l'API Gemini a échoué. Veuillez vérifier la clé GEMINI_API_KEY configurée.",
      );
    }

    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      throw new HttpJsonError(
        429,
        'Le service reçoit actuellement un volume élevé de demandes. Veuillez réessayer dans quelques instants.',
      );
    }

    if (message.toLowerCase().includes('timeout') || message.toLowerCase().includes('abort')) {
      throw new HttpJsonError(
        504,
        "L'analyse Gemini a pris plus de temps que prévu. Veuillez relancer la génération de votre diagnostic.",
      );
    }

    throw new HttpJsonError(
      500,
      'Une erreur est survenue lors de la génération de votre diagnostic marketing. Veuillez réessayer.',
    );
  }
}

export async function runAssistantResponse(rawBody: unknown) {
  const body = rawBody as {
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
    throw new HttpJsonError(400, 'Veuillez saisir une question pour votre assistant IA.');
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
          .map(
            (m) =>
              `${m.role === 'user' ? 'Utilisateur' : 'Assistant'} : ${String(m.content || '').slice(0, 400)}`,
          )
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

    return JSON.parse(rawText) as {
      answer: string;
      suggestedFollowUps: string[];
    };
  } catch (error) {
    if (error instanceof HttpJsonError) {
      throw error;
    }
    const message = error instanceof Error ? error.message : String(error);
    console.error('[POST /api/assistant] Error:', message);
    if (message === 'MISSING_API_KEY') {
      throw new HttpJsonError(
        503,
        "L'assistant IA n'est pas configuré pour le moment (variable GEMINI_API_KEY manquante).",
      );
    }
    throw new HttpJsonError(
      500,
      "L'assistant IA n'a pas pu répondre pour le moment. Veuillez réessayer.",
    );
  }
}

export async function runOfficeLocationLookup() {
  const mapsApiKey =
    process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || '';
  if (!mapsApiKey) {
    throw new HttpJsonError(503, 'MAPS_API_KEY_NOT_CONFIGURED');
  }

  const addressQuery = encodeURIComponent('210 Avenue de Versailles, 75016 Paris, France');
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
    throw new HttpJsonError(429, 'RESOURCE_EXHAUSTED', { errorStatus: 'RESOURCE_EXHAUSTED' });
  }

  const first = data?.results?.[0];
  const lat = first?.location?.latitude;
  const lng = first?.location?.longitude;
  if (!geocodeRes.ok || !first || typeof lat !== 'number' || typeof lng !== 'number') {
    throw new HttpJsonError(502, data?.error?.message || 'GEOCODE_UNAVAILABLE');
  }

  return {
    location: { lat, lng },
    formattedAddress: first.formattedAddress || '210 Avenue de Versailles, 75016 Paris, France',
    placeId: first.placeId || null,
  };
}

export async function runExpertRequest(rawBody: unknown) {
  const body = rawBody as Partial<ExpertRequestInput> | undefined;
  const fullName = typeof body?.fullName === 'string' ? body.fullName.trim() : '';
  const company = typeof body?.company === 'string' ? body.company.trim() : '';
  const workEmail = typeof body?.workEmail === 'string' ? body.workEmail.trim() : '';
  const jobTitle = typeof body?.jobTitle === 'string' ? body.jobTitle.trim() : '';
  const primaryNeed = typeof body?.primaryNeed === 'string' ? body.primaryNeed.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  const consentAccepted = body?.consentAccepted === true;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!fullName || !company || !jobTitle || !primaryNeed || !emailRegex.test(workEmail)) {
    throw new HttpJsonError(
      400,
      'Veuillez renseigner votre nom complet, votre entreprise, votre fonction, un e-mail professionnel valide et votre besoin principal.',
    );
  }

  if (!consentAccepted) {
    throw new HttpJsonError(
      400,
      'Veuillez confirmer votre consentement au traitement de votre demande de contact.',
    );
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

      return {
        referenceId,
        deliveryMode: 'webhook_sent',
        contactEmail,
        message:
          'Votre demande d’accompagnement a bien été transmise à l’équipe GrowthPilot AI via le canal configuré.',
        formattedSummary,
        mailtoHref,
        submittedAt: new Date().toISOString(),
      };
    } catch (err) {
      console.error('[POST /api/expert-request] Webhook forward failed:', err);
    }
  }

  return {
    referenceId,
    deliveryMode: 'manual_handoff',
    contactEmail,
    message:
      'Aucun service d’envoi automatique d’e-mails n’est configuré sur cette instance. Votre demande structurée est prête ci-dessous pour être envoyée directement à notre équipe via votre messagerie ou copiée.',
    formattedSummary,
    mailtoHref,
    submittedAt: new Date().toISOString(),
  };
}
