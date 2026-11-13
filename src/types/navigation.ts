export type SitePageId =
  | 'accueil'
  | 'intelligence'
  | 'services'
  | 'diagnostic'
  | 'bureaux'
  | 'story'
  | 'workspace'
  | 'admin';

export interface SitePageDefinition {
  id: SitePageId;
  label: string;
  hash: string;
  showInTabs: boolean;
}

export const SITE_PAGES: Record<SitePageId, SitePageDefinition> = {
  accueil: {
    id: 'accueil',
    label: 'Accueil',
    hash: 'accueil',
    showInTabs: true,
  },
  intelligence: {
    id: 'intelligence',
    label: 'Méthode & IA',
    hash: 'intelligence',
    showInTabs: true,
  },
  services: {
    id: 'services',
    label: 'Services & Consulting',
    hash: 'services',
    showInTabs: true,
  },
  diagnostic: {
    id: 'diagnostic',
    label: 'Diagnostic IA',
    hash: 'diagnostic',
    showInTabs: true,
  },
  bureaux: {
    id: 'bureaux',
    label: 'Bureaux Paris',
    hash: 'bureaux',
    showInTabs: true,
  },
  story: {
    id: 'story',
    label: 'À propos',
    hash: 'apropos',
    showInTabs: true,
  },
  workspace: {
    id: 'workspace',
    label: 'Mon espace',
    hash: 'mon-espace',
    showInTabs: false,
  },
  admin: {
    id: 'admin',
    label: 'Administration',
    hash: 'administration',
    showInTabs: false,
  },
};

export const RELEVANT_TAB_PAGES: SitePageDefinition[] = Object.values(SITE_PAGES).filter(
  (page) => page.showInTabs,
);

export interface ResolvedHashRoute {
  pageId: SitePageId;
  sectionId?: string;
}

export function resolvePageFromHash(hashValue: string): ResolvedHashRoute | null {
  const clean = hashValue.replace(/^#/, '').trim().toLowerCase();
  if (!clean) return null;

  const direct = Object.values(SITE_PAGES).find(
    (p) => p.hash.toLowerCase() === clean || p.id.toLowerCase() === clean,
  );
  if (direct) return { pageId: direct.id };

  if (clean === 'fonctionnement' || clean === 'solutions') {
    return { pageId: 'intelligence', sectionId: clean };
  }
  if (clean === 'consulting' || clean === 'configurateur') {
    return { pageId: 'services', sectionId: clean };
  }
  if (clean === 'faq') {
    return { pageId: 'accueil', sectionId: 'faq' };
  }
  if (clean === 'rencontre') {
    return { pageId: 'bureaux', sectionId: 'rencontre' };
  }

  return null;
}
