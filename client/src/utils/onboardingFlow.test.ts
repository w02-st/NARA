import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextOnboardStage,
  getPrevOnboardStage,
  removeAccountFromList,
  resolveInitialSession
} from './onboardingFlow';

const ALLOWED = ['overview', 'journey', 'nara', 'score', 'empathy', 'scenarios', 'library', 'progress', 'community', 'profile'] as const;

test('fresh browser has zero accounts and starts onboarding', () => {
  const state = resolveInitialSession({
    profilesRaw: null,
    activeProfileId: null,
    onboardedFlag: null,
    legacyName: null,
    legacyLang: null,
    autostart: false,
    requestedSection: null,
    allowedSections: ALLOWED
  });

  assert.equal(state.accounts.length, 0);
  assert.equal(state.activeAccountId, '');
  assert.equal(state.shouldShowOnboarding, true);
  assert.equal(state.initialSection, 'overview');
});

test('returning logged-in user skips onboarding and goes straight to overview', () => {
  const state = resolveInitialSession({
    profilesRaw: JSON.stringify([
      {
        id: 'acc-1',
        name: 'Rina',
        context: 'Personal & Friendship',
        tone: 'Warm & Empathetic',
        goal: 'Understanding Others',
        lang: 'id',
        aiLanguage: 'Follow my language'
      }
    ]),
    activeProfileId: 'acc-1',
    onboardedFlag: 'yes',
    legacyName: 'Rina',
    legacyLang: 'id',
    autostart: false,
    requestedSection: null,
    allowedSections: ALLOWED
  });

  assert.equal(state.accounts.length, 1);
  assert.equal(state.activeAccountId, 'acc-1');
  assert.equal(state.shouldShowOnboarding, false);
  assert.equal(state.initialSection, 'overview');
});

test('signed-out user keeps saved accounts for quick re-entry but shows onboarding', () => {
  const state = resolveInitialSession({
    profilesRaw: JSON.stringify([
      {
        id: 'acc-1',
        name: 'Rina',
        context: 'Personal & Friendship',
        tone: 'Warm & Empathetic',
        goal: 'Understanding Others',
        lang: 'id',
        aiLanguage: 'Follow my language'
      }
    ]),
    activeProfileId: null,
    onboardedFlag: null,
    legacyName: null,
    legacyLang: null,
    autostart: false,
    requestedSection: null,
    allowedSections: ALLOWED
  });

  assert.equal(state.accounts.length, 1);
  assert.equal(state.shouldShowOnboarding, true);
});

test('onboarding order flows intro -> language -> name -> context -> tone -> goal', () => {
  let step = getNextOnboardStage('intro');
  assert.equal(step, 'language');
  step = getNextOnboardStage(step);
  assert.equal(step, 'name');
  step = getNextOnboardStage(step);
  assert.equal(step, 'context');
  step = getNextOnboardStage(step);
  assert.equal(step, 'tone');
  step = getNextOnboardStage(step);
  assert.equal(step, 'goal');
  assert.equal(getNextOnboardStage(step), 'goal');
  assert.equal(getPrevOnboardStage('goal', false), 'tone');
  assert.equal(getPrevOnboardStage('tone', false), 'context');
  assert.equal(getPrevOnboardStage('language', true), 'language');
  assert.equal(getPrevOnboardStage('language', false), 'intro');
});

test('removeAccountFromList returns onboarding state when last account is deleted', () => {
  const result = removeAccountFromList(
    [
      {
        id: 'acc-1',
        name: 'Bima',
        context: 'Personal & Friendship',
        tone: 'Warm & Empathetic',
        goal: 'Understanding Others',
        lang: 'id',
        aiLanguage: 'Follow my language'
      }
    ],
    'acc-1'
  );

  assert.equal(result.remainingAccounts.length, 0);
  assert.equal(result.nextActiveAccount, null);
  assert.equal(result.requiresOnboarding, true);
});

test('removeAccountFromList promotes next remaining account when deleting one of multiple accounts', () => {
  const result = removeAccountFromList(
    [
      {
        id: 'acc-1',
        name: 'Bima',
        context: 'Personal & Friendship',
        tone: 'Warm & Empathetic',
        goal: 'Understanding Others',
        lang: 'id',
        aiLanguage: 'Follow my language'
      },
      {
        id: 'acc-2',
        name: 'Sari',
        context: 'Professional Communication',
        tone: 'Calm & Thoughtful',
        goal: 'Building Confidence',
        lang: 'en',
        aiLanguage: 'Follow my language'
      }
    ],
    'acc-1'
  );

  assert.equal(result.remainingAccounts.length, 1);
  assert.equal(result.nextActiveAccount?.id, 'acc-2');
  assert.equal(result.requiresOnboarding, false);
});
