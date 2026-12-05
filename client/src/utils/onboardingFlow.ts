export type AppLang = 'en' | 'id';

export interface StoredAccount {
  id: string;
  name: string;
  context: string;
  tone: string;
  goal: string;
  lang: AppLang;
  aiLanguage: string;
}

export type OnboardStage = 'intro' | 'language' | 'name' | 'context' | 'tone' | 'goal';

export const ONBOARD_STAGE_ORDER: OnboardStage[] = [
  'intro',
  'language',
  'name',
  'context',
  'tone',
  'goal'
];

export interface InitialSessionState {
  accounts: StoredAccount[];
  activeAccountId: string;
  shouldShowOnboarding: boolean;
  initialSection: 'overview' | string;
}

export function resolveInitialSession(params: {
  profilesRaw: string | null;
  activeProfileId: string | null;
  onboardedFlag: string | null;
  legacyName: string | null;
  legacyLang: string | null;
  autostart: boolean;
  requestedSection: string | null;
  allowedSections: readonly string[];
}): InitialSessionState {
  let accounts: StoredAccount[] = [];

  if (params.profilesRaw) {
    try {
      const parsed = JSON.parse(params.profilesRaw);
      if (Array.isArray(parsed)) {
        accounts = parsed.filter(
          (item): item is StoredAccount =>
            Boolean(item && typeof item.id === 'string' && typeof item.name === 'string' && item.name.trim())
        );
      }
    } catch {
      accounts = [];
    }
  }

  // Only migrate legacy storage when the user genuinely completed onboarding previously
  if (accounts.length === 0 && params.onboardedFlag === 'yes' && params.legacyName?.trim()) {
    accounts = [
      {
        id: 'legacy-profile',
        name: params.legacyName.trim(),
        context: 'Personal & Friendship',
        tone: 'Warm & Empathetic',
        goal: 'Understanding Others',
        lang: params.legacyLang === 'id' ? 'id' : 'en',
        aiLanguage: 'Follow my language'
      }
    ];
  }

  const hasValidOnboardedSession = params.onboardedFlag === 'yes' && accounts.length > 0;
  const activeAccount =
    accounts.find((a) => a.id === params.activeProfileId) || (hasValidOnboardedSession ? accounts[0] : undefined);

  const shouldShowOnboarding = !params.autostart && !hasValidOnboardedSession;

  const validRequested =
    params.requestedSection && params.allowedSections.includes(params.requestedSection)
      ? params.requestedSection
      : null;

  // Returning logged-in users always land on overview unless an explicit section query param is passed
  const initialSection = validRequested || 'overview';

  return {
    accounts,
    activeAccountId: activeAccount?.id || '',
    shouldShowOnboarding,
    initialSection
  };
}

export function getNextOnboardStage(current: OnboardStage): OnboardStage {
  const idx = ONBOARD_STAGE_ORDER.indexOf(current);
  if (idx === -1 || idx >= ONBOARD_STAGE_ORDER.length - 1) return current;
  return ONBOARD_STAGE_ORDER[idx + 1];
}

export function getPrevOnboardStage(current: OnboardStage, addingAccount: boolean): OnboardStage {
  const idx = ONBOARD_STAGE_ORDER.indexOf(current);
  if (idx <= 0) return 'intro';
  if (addingAccount && current === 'language') return 'language';
  return ONBOARD_STAGE_ORDER[idx - 1];
}

export interface DeleteAccountResult {
  remainingAccounts: StoredAccount[];
  nextActiveAccount: StoredAccount | null;
  requiresOnboarding: boolean;
}

export function removeAccountFromList(
  accounts: StoredAccount[],
  accountIdToDelete: string
): DeleteAccountResult {
  const remainingAccounts = accounts.filter((acc) => acc.id !== accountIdToDelete);
  const nextActiveAccount = remainingAccounts[0] || null;
  return {
    remainingAccounts,
    nextActiveAccount,
    requiresOnboarding: remainingAccounts.length === 0
  };
}
