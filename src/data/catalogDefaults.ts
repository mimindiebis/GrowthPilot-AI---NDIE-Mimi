import type {
  AdminCommercialService,
  AdminConsultingOffer,
  CommercialSettings,
} from '../types/commercial';

export const DEFAULT_COMMERCIAL_SETTINGS: CommercialSettings = {
  vatRate: 0.2,
  vatRegimeLabel: 'TVA française standard (20 %)',
  paymentProviderConnected: false,
  paymentProviderNote:
    'Le paiement en ligne par carte bancaire (Phase 2) n’est pas encore connecté sur cette instance. Toute commande préparée reste enregistrée sans encaissement ni prélèvement automatique.',
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_ADMIN_SERVICES: AdminCommercialService[] = [
  {
    id: 'audit-strategie-marketing',
    name: 'Audit de stratégie marketing',
    domain: 'Stratégie marketing',
    presentation:
      'Une analyse approfondie de votre positionnement B2B, de votre proposition de valeur et de la cohérence de votre feuille de route marketing face à vos objectifs commerciaux.',
    problemAddressed:
      'Actions marketing dispersées, message peu différenciant et manque de priorisation entre cibles, offres et canaux d’acquisition.',
    objectives: [
      'Clarifier votre positionnement et vos segments cibles prioritaires (ICP)',
      'Aligner le discours marketing avec les objections rencontrées par vos commerciaux',
      'Définir une feuille de route stratégique réaliste pour les 90 prochains jours',
    ],
    missionContent: [
      'Analyse du positionnement actuel, des offres et des pages clés',
      'Revue des profils clients idéaux (ICP) et des parcours de décision B2B',
      'Évaluation des canaux actifs et arbitrage des priorités budgétaires',
      'Session de restitution stratégique avec la direction et les équipes',
    ],
    deliverables: [
      'Document d’audit stratégique structuré (PDF)',
      'Matrice ICP & proposition de valeur B2B clarifiée',
      'Feuille de route priorisée sur 90 jours',
    ],
    estimatedDelay: '7 à 10 jours ouvrés',
    kickoffRequirements: [
      'Dernier diagnostic GrowthPilot AI ou présentation de l’entreprise',
      'Accès aux supports commerciaux existants (plaquette, pitch, site web)',
      'Un échange de cadrage de 45 minutes avec un décideur',
    ],
    priceHt: 890,
    active: true,
    sortOrder: 1,
    internalCostHt: 340,
    partnerFeeHt: 0,
    variableFeeHt: 30,
  },
  {
    id: 'audit-acquisition-prospection',
    name: 'Audit acquisition et prospection',
    domain: 'Acquisition et prospection',
    presentation:
      'Un examen opérationnel de vos leviers de génération de leads (outbound, LinkedIn, campagnes et conversion entrante) pour lever les blocages de votre pipeline commercial.',
    problemAddressed:
      'Volume de rendez-vous qualifiés insuffisant, prospection trop dépendante du réseau des dirigeants et taux de transformation faible.',
    objectives: [
      'Identifier les goulots d’étranglement entre prospection, prise de contact et rendez-vous',
      'Structurer des séquences d’approche B2B pertinentes sans prospection de masse générique',
      'Prioriser les canaux d’acquisition à plus fort rendement pour votre taille d’équipe',
    ],
    missionContent: [
      'Audit des canaux sortants (LinkedIn, e-mailing, prospection directe) et formulaires entrants',
      'Revue des messages d’approche, accroches et appels à l’action',
      'Diagnostic du passage de relais entre marketing et commerciaux',
      'Recommandations de cadences et d’outils adaptés aux PME',
    ],
    deliverables: [
      'Rapport d’audit acquisition et entonnoir de conversion',
      'Modèles de séquences de prospection B2B adaptés à votre secteur',
      'Plan de déploiement opérationnel sur 4 semaines',
    ],
    estimatedDelay: '5 à 8 jours ouvrés',
    kickoffRequirements: [
      'Exemples de messages ou campagnes récentes',
      'Description du processus commercial actuel (de la prise de contact au devis)',
      'Accès en lecture aux statistiques de campagnes si disponibles',
    ],
    priceHt: 790,
    active: true,
    sortOrder: 2,
    internalCostHt: 300,
    partnerFeeHt: 0,
    variableFeeHt: 25,
  },
  {
    id: 'audit-content-marketing-geo',
    name: 'Audit Content Marketing et GEO',
    domain: 'Content Marketing et GEO',
    presentation:
      'Une évaluation complète de votre visibilité éditoriale sur les moteurs de recherche classiques (SEO) et les moteurs de réponse IA (GEO — Generative Engine Optimization).',
    problemAddressed:
      'Manque de visibilité organique B2B, contenus peu orientés décision d’achat et absence de structuration pour être cité par les assistants IA.',
    objectives: [
      'Détecter les requêtes B2B à forte intention sur lesquelles votre entreprise doit apparaître',
      'Structurer vos contenus experts pour le référencement naturel et le GEO',
      'Mettre en place un calendrier éditorial réaliste pour une équipe PME',
    ],
    missionContent: [
      'Audit éditorial du site web, des pages offres et des prises de parole LinkedIn',
      'Évaluation de la citabilité IA (GEO) et de la structuration sémantique des contenus',
      'Identification des angles éditoriaux manquants tout au long du cycle d’achat',
      'Définition de formats réutilisables entre blog, LinkedIn et supports commerciaux',
    ],
    deliverables: [
      'Audit SEO & GEO détaillé avec scoring par priorité',
      'Liste de 15 sujets et requêtes B2B prioritaires',
      'Trame de calendrier éditorial trimestriel',
    ],
    estimatedDelay: '6 à 9 jours ouvrés',
    kickoffRequirements: [
      'URL du site internet et des pages de service prioritaires',
      'Liste des 3 à 5 questions les plus fréquentes de vos prospects',
      'Accès Google Search Console si déjà configurée (facultatif)',
    ],
    priceHt: 790,
    active: true,
    sortOrder: 3,
    internalCostHt: 295,
    partnerFeeHt: 0,
    variableFeeHt: 25,
  },
  {
    id: 'audit-automatisation-crm',
    name: 'Audit automatisation et CRM',
    domain: 'Automatisation et CRM',
    presentation:
      'Une analyse technique et métier de vos outils CRM, workflows de suivi de leads et scénarios d’automatisation marketing afin d’éliminer les pertes d’information et tâches répétitives.',
    problemAddressed:
      'Leads non relancés, données commerciales éparpillées dans des tableurs et absence de workflows automatisés entre marketing et vente.',
    objectives: [
      'Cartographier le cycle de vie de vos contacts et opportunités',
      'Simplifier et fiabiliser votre CRM et vos étapes de pipeline',
      'Identifier 3 à 5 automatisations à fort gain de temps pour vos équipes',
    ],
    missionContent: [
      'Revue de l’architecture CRM existante (HubSpot, Pipedrive, Notion, tableurs, etc.)',
      'Audit de la qualité des données, propriétés et règles de qualification',
      'Conception de workflows de relance, nurturing et notification commerciale',
      'Cahier des charges de mise en conformité RGPD des formulaires',
    ],
    deliverables: [
      'Schéma d’architecture CRM et flux de données cible',
      'Spécifications détaillées des automatisations prioritaires',
      'Check-list de déploiement technique et de gouvernance des données',
    ],
    estimatedDelay: '7 à 10 jours ouvrés',
    kickoffRequirements: [
      'Liste des outils marketing/commerciaux actuellement utilisés',
      'Accès invité ou démonstration en visio de votre outil CRM actuel',
      'Description de vos formulaires de prise de contact',
    ],
    priceHt: 890,
    active: true,
    sortOrder: 4,
    internalCostHt: 350,
    partnerFeeHt: 0,
    variableFeeHt: 30,
  },
  {
    id: 'audit-performance-analytics',
    name: 'Audit Performance et Analytics',
    domain: 'Performance et Analytics',
    presentation:
      'Un diagnostic ciblé de votre dispositif de mesure (tracking web, attribution des leads, tableaux de bord direction) pour piloter vos investissements sur des indicateurs fiables.',
    problemAddressed:
      'Impossibilité de relier les actions marketing aux opportunités signées et manque de visibilité sur le coût d’acquisition réel.',
    objectives: [
      'Fiabiliser le suivi des conversions et la traçabilité des sources d’acquisition',
      'Définir un socle de KPI B2B lisibles pour la direction et les équipes',
      'Éliminer les métriques de vanité au profit du pilotage pipeline',
    ],
    missionContent: [
      'Vérification du plan de marquage, événements clés et conventions UTM',
      'Analyse de la cohérence entre analytics web et suivi commercial',
      'Sélection d’indicateurs de pilotage adaptés au cycle de vente PME',
      'Conception d’un modèle de tableau de bord mensuel actionnable',
    ],
    deliverables: [
      'Audit de fiabilité tracking & attribution',
      'Référentiel KPI B2B personnalisé et plan de marquage',
      'Maquette de tableau de bord direction prêt à connecter',
    ],
    estimatedDelay: '5 à 7 jours ouvrés',
    kickoffRequirements: [
      'Accès en lecture aux outils d’analyse utilisés (GA4, Matomo, etc.) si en place',
      'Liste des objectifs de conversion souhaités (prise de RDV, devis, démo)',
      'Historique des campagnes actives le cas échéant',
    ],
    priceHt: 690,
    active: true,
    sortOrder: 5,
    internalCostHt: 250,
    partnerFeeHt: 0,
    variableFeeHt: 20,
  },
  {
    id: 'consulting-individuel-1h',
    name: 'Consulting individuel de 1 heure',
    domain: 'Coaching et Consulting',
    presentation:
      'Une session de travail stratégique en face-à-face (visio ou bureaux Paris 16e) avec un expert Growth Marketing B2B pour débloquer une décision, challenger un plan ou structurer un lancement.',
    problemAddressed:
      'Besoin d’un regard externe senior immédiat sur un arbitrage marketing, une campagne, un outil IA ou une réorganisation sans s’engager sur un audit long.',
    objectives: [
      'Répondre de manière ciblée à votre problématique prioritaire du moment',
      'Prendre des décisions rapides et documentées en 60 minutes',
      'Repartir avec un relevé de décisions concret applicable dès le lendemain',
    ],
    missionContent: [
      'Préparation préalable à partir de votre diagnostic GrowthPilot AI et de vos questions',
      'Session de travail opérationnelle de 60 minutes en direct',
      'Revue critique de vos supports, messages ou priorités commerciales',
    ],
    deliverables: [
      'Compte-rendu synthétique sous 48h ouvrées',
      'Plan d’actions immédiates à J+7 et J+30',
    ],
    estimatedDelay: 'Planification sous 3 à 5 jours ouvrés',
    kickoffRequirements: [
      'Objectif précis de la séance et 2 à 3 questions clés',
      'Liens ou documents à examiner avant l’échange (facultatif)',
    ],
    priceHt: 180,
    active: true,
    sortOrder: 6,
    internalCostHt: 75,
    partnerFeeHt: 0,
    variableFeeHt: 10,
  },
];

export const DEFAULT_ADMIN_CONSULTING_OFFERS: AdminConsultingOffer[] = [
  {
    id: 'growth-strategy',
    name: 'Growth Strategy',
    tagline: 'Pilotage stratégique mensuel pour dirigeantes et responsables marketing',
    priceHtMonthly: 900,
    isStartingFrom: false,
    initialCommitmentMonths: 3,
    includedItems: [
      '1 réunion stratégique mensuelle (1h30) avec votre conseiller dédié',
      'Analyse continue des priorités commerciales et marketing',
      'Recommandations personnalisées ajustées chaque mois',
      'Suivi d’indicateurs KPI définis ensemble dès le démarrage',
    ],
    renewalTerms:
      'À l’issue de la période initiale de 3 mois, reconduction mensuelle tacite avec préavis de 30 jours avant l’échéance.',
    cancellationTerms:
      'Résiliation sans frais possible à l’issue des 3 premiers mois en respectant un préavis écrit de 30 jours.',
    requiresCustomProposal: false,
    active: true,
    sortOrder: 1,
    internalCostMonthlyHt: 360,
    partnerFeeMonthlyHt: 0,
    variableFeeMonthlyHt: 25,
  },
  {
    id: 'growth-performance',
    name: 'Growth Performance',
    tagline: 'Pilotage opérationnel de deux leviers d’acquisition clés',
    priceHtMonthly: 1800,
    isStartingFrom: false,
    initialCommitmentMonths: 3,
    includedItems: [
      '2 réunions de pilotage par mois avec votre équipe',
      'Pilotage actif de 2 leviers marketing (ex. : LinkedIn/Outbound, SEO/GEO, Contenu ou CRM)',
      'Analyse des performances et recommandations d’optimisation continues',
      'Reporting mensuel structuré orienté pipeline et conversion',
    ],
    renewalTerms:
      'À l’issue de la période initiale de 3 mois, reconduction mensuelle tacite avec préavis de 30 jours avant l’échéance.',
    cancellationTerms:
      'Résiliation possible après la période ferme initiale de 3 mois moyennant un préavis écrit de 30 jours.',
    requiresCustomProposal: false,
    active: true,
    sortOrder: 2,
    internalCostMonthlyHt: 740,
    partnerFeeMonthlyHt: 0,
    variableFeeMonthlyHt: 45,
  },
  {
    id: 'growth-partner',
    name: 'Growth Partner',
    tagline: 'Direction Growth externalisée et coordination multi-expertises',
    priceHtMonthly: 3000,
    isStartingFrom: true,
    initialCommitmentMonths: 3,
    includedItems: [
      'Accompagnement stratégique approfondi aux côtés de la direction',
      'Coordination de plusieurs expertises (acquisition, contenu/GEO, CRM, analytics)',
      'Suivi régulier des actions et pilotage hebdomadaire des objectifs',
      'Reporting direction et ajustements budgétaires & opérationnels',
      'Périmètre exact, volume d’intervention et livrables formalisés sur proposition commerciale dédiée',
    ],
    renewalTerms:
      'Engagement initial de 3 mois suivi d’un renouvellement défini dans la proposition commerciale sur mesure.',
    cancellationTerms:
      'Modalités de sortie et de réversibilité précisées dans le contrat d’accompagnement dédié (préavis standard de 30 jours après les 3 mois initiaux).',
    requiresCustomProposal: true,
    active: true,
    sortOrder: 3,
    internalCostMonthlyHt: 1250,
    partnerFeeMonthlyHt: 250,
    variableFeeMonthlyHt: 80,
  },
];
