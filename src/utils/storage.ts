import type {
  AssistantMessage,
  DiagnosticApiResponse,
  GrowthAction,
  UserWorkspaceState,
} from '../types/diagnostic';

import type { CompanyBillingProfile } from '../types/commercial';

const STORAGE_KEY = 'growthpilot_workspace_v1';

export function createEmptyWorkspaceState(): UserWorkspaceState {
  return {
    schemaVersion: 1,
    userId: null,
    lastDiagnostic: null,
    completedActionIds: [],
    assistantHistory: [],
    selectedServiceIds: [],
    trackedReferenceIds: [],
    companyProfile: null,
    updatedAt: new Date().toISOString(),
  };
}

export function getActionId(weekNumber: number, actionIndex: number, actionName: string): string {
  const slug = actionName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 32);
  return `w${weekNumber}-a${actionIndex}-${slug}`;
}

export function countTotalPlanActions(diagnostic: DiagnosticApiResponse | null): number {
  if (!diagnostic) return 0;
  return diagnostic.diagnostic.growthPlan30Days.reduce(
    (sum, week) => sum + week.actions.length,
    0,
  );
}

export interface PriorityWeeklyAction {
  id: string;
  weekNumber: number;
  weekTitle: string;
  action: GrowthAction;
}

export function getWeeklyPriorityActions(
  diagnostic: DiagnosticApiResponse | null,
  completedIds: string[],
): PriorityWeeklyAction[] {
  if (!diagnostic) return [];
  const all: PriorityWeeklyAction[] = [];

  for (const week of diagnostic.diagnostic.growthPlan30Days) {
    week.actions.forEach((action, idx) => {
      all.push({
        id: getActionId(week.weekNumber, idx, action.name),
        weekNumber: week.weekNumber,
        weekTitle: week.weekTitle,
        action,
      });
    });
  }

  // Prioriser les actions Haute priorité non encore terminées, puis compléter jusqu'à 3
  const pendingHigh = all.filter(
    (item) =>
      !completedIds.includes(item.id) &&
      item.action.priority.toLowerCase().includes('haute'),
  );
  const pendingOther = all.filter(
    (item) =>
      !completedIds.includes(item.id) &&
      !item.action.priority.toLowerCase().includes('haute'),
  );
  const completed = all.filter((item) => completedIds.includes(item.id));

  return [...pendingHigh, ...pendingOther, ...completed].slice(0, 3);
}

/**
 * Adaptateur de persistance locale prêt à être remplacé par un backend authentifié.
 */
export const workspaceStorage = {
  load(): UserWorkspaceState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyWorkspaceState();
      const parsed = JSON.parse(raw) as Partial<UserWorkspaceState>;
      if (parsed.schemaVersion !== 1) return createEmptyWorkspaceState();
      return {
        schemaVersion: 1,
        userId: parsed.userId ?? null,
        lastDiagnostic: parsed.lastDiagnostic ?? null,
        completedActionIds: Array.isArray(parsed.completedActionIds)
          ? parsed.completedActionIds
          : [],
        assistantHistory: Array.isArray(parsed.assistantHistory) ? parsed.assistantHistory : [],
        selectedServiceIds: Array.isArray(parsed.selectedServiceIds)
          ? parsed.selectedServiceIds
          : [],
        trackedReferenceIds: Array.isArray(parsed.trackedReferenceIds)
          ? parsed.trackedReferenceIds
          : [],
        companyProfile: parsed.companyProfile ?? null,
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      };
    } catch {
      return createEmptyWorkspaceState();
    }
  },

  save(state: UserWorkspaceState): void {
    try {
      const payload: UserWorkspaceState = {
        ...state,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignorer silencieusement si le stockage local est indisponible
    }
  },

  updateDiagnostic(
    current: UserWorkspaceState,
    diagnostic: DiagnosticApiResponse,
  ): UserWorkspaceState {
    const next: UserWorkspaceState = {
      schemaVersion: 1,
      userId: current.userId,
      lastDiagnostic: diagnostic,
      completedActionIds: [],
      assistantHistory: [],
      selectedServiceIds: current.selectedServiceIds,
      trackedReferenceIds: current.trackedReferenceIds,
      companyProfile: current.companyProfile ?? (diagnostic.input.companyName
        ? {
            companyName: diagnostic.input.companyName,
            billingAddress: '',
            contactName: '',
            contactEmail: '',
          }
        : null),
      updatedAt: new Date().toISOString(),
    };
    this.save(next);
    return next;
  },

  toggleAction(current: UserWorkspaceState, actionId: string): UserWorkspaceState {
    const exists = current.completedActionIds.includes(actionId);
    const completedActionIds = exists
      ? current.completedActionIds.filter((id) => id !== actionId)
      : [...current.completedActionIds, actionId];
    const next: UserWorkspaceState = {
      ...current,
      completedActionIds,
      updatedAt: new Date().toISOString(),
    };
    this.save(next);
    return next;
  },

  appendAssistantMessages(
    current: UserWorkspaceState,
    messages: AssistantMessage[],
  ): UserWorkspaceState {
    const next: UserWorkspaceState = {
      ...current,
      assistantHistory: [...current.assistantHistory, ...messages].slice(-30),
      updatedAt: new Date().toISOString(),
    };
    this.save(next);
    return next;
  },

  setSelectedServiceIds(
    current: UserWorkspaceState,
    selectedServiceIds: string[],
  ): UserWorkspaceState {
    const unique = Array.from(new Set(selectedServiceIds));
    const next: UserWorkspaceState = {
      ...current,
      selectedServiceIds: unique,
      updatedAt: new Date().toISOString(),
    };
    this.save(next);
    return next;
  },

  addTrackedReferenceId(current: UserWorkspaceState, referenceId: string): UserWorkspaceState {
    const trackedReferenceIds = current.trackedReferenceIds.includes(referenceId)
      ? current.trackedReferenceIds
      : [referenceId, ...current.trackedReferenceIds];
    const next: UserWorkspaceState = {
      ...current,
      trackedReferenceIds,
      updatedAt: new Date().toISOString(),
    };
    this.save(next);
    return next;
  },

  updateCompanyProfile(
    current: UserWorkspaceState,
    companyProfile: CompanyBillingProfile,
  ): UserWorkspaceState {
    const next: UserWorkspaceState = {
      ...current,
      companyProfile,
      updatedAt: new Date().toISOString(),
    };
    this.save(next);
    return next;
  },
};
