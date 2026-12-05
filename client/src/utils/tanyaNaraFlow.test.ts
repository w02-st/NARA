import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_CURHAT_FRAMEWORKS,
  MAX_CURHAT_QUESTIONS,
  extractKnownContext,
  normalizeFrameworkResponse,
  normalizeUnderstandResult,
  upsertCurhatAnswer
} from './tanyaNaraFlow';

test('normalizeUnderstandResult caps questions at 7 and preserves core categories on round 1', () => {
  const manyQuestions = Array.from({ length: 11 }, (_, i) => ({
    id: `q-${i}`,
    category: i === 0 ? 'relationship' : i === 1 ? 'style' : i === 2 ? 'intent' : 'context',
    question: `Question ${i + 1}`,
    helper: 'Helper',
    options: [
      { id: 'a', label: 'Option A', hint: 'Hint A' },
      { id: 'b', label: 'Option B', hint: 'Hint B' }
    ]
  }));

  const normalized = normalizeUnderstandResult(
    {
      observedFacts: ['Fact 1', 'Fact 2'],
      emotionalRead: 'They sound tired.',
      isClearEnough: false,
      clarifyingQuestion: 'Who sent this?',
      questions: manyQuestions as never
    },
    'id',
    1
  );

  assert.equal(normalized.questions.length, MAX_CURHAT_QUESTIONS);
  assert.equal(normalized.isClearEnough, false);
  assert.equal(normalized.clarifyingQuestion, 'Who sent this?');
  assert.equal(normalized.questions.some((q) => q.category === 'relationship'), true);
  assert.equal(normalized.questions.some((q) => q.category === 'style'), true);
  assert.equal(normalized.questions.some((q) => q.category === 'intent'), true);
});

test('normalizeUnderstandResult injects missing core questions on round 1 while capping at 7', () => {
  const normalized = normalizeUnderstandResult(
    {
      observedFacts: ['Short text'],
      emotionalRead: 'Sounds unsure.',
      isClearEnough: true,
      questions: [
        {
          id: 'ctx-1',
          category: 'context',
          question: 'Need advice or listening?',
          helper: '',
          options: [
            { id: 'listen', label: 'Listening', hint: '' },
            { id: 'advice', label: 'Advice', hint: '' }
          ]
        }
      ]
    },
    'en',
    1
  );

  assert.equal(normalized.questions.length, 4);
  assert.equal(normalized.questions[0].category, 'relationship');
  assert.equal(normalized.questions[1].category, 'style');
  assert.equal(normalized.questions[2].category, 'intent');
  assert.equal(normalized.questions[3].category, 'context');
});

test('normalizeUnderstandResult keeps round 2+ follow-up questions concise (<= 3)', () => {
  const normalized = normalizeUnderstandResult(
    {
      observedFacts: ['They replied warmly'],
      emotionalRead: 'More open now.',
      isClearEnough: true,
      questions: Array.from({ length: 6 }, (_, i) => ({
        id: `r2-${i}`,
        category: 'intent' as const,
        question: `Follow-up ${i}`,
        helper: '',
        options: [
          { id: 'a', label: 'A', hint: '' },
          { id: 'b', label: 'B', hint: '' }
        ]
      }))
    },
    'id',
    2
  );

  assert.equal(normalized.questions.length, 3);
});

test('normalizeFrameworkResponse always enforces fewer than 5 frameworks and keeps impression indicators', () => {
  const rawFrameworks = Array.from({ length: 7 }, (_, i) => ({
    id: `fw-${i}`,
    name: `Framework ${i}`,
    impressionLabel: `Impression ${i}`,
    impressionWarmth: 'High',
    impressionTone: 'Casual',
    impressionSpace: 'Open',
    pattern: '[Validate] + [Ask]',
    whenItFits: 'When they feel tired',
    starterDraft: `Draft message ${i}`
  }));

  const normalized = normalizeFrameworkResponse({ summary: 'Summary', frameworks: rawFrameworks }, 'id');
  assert.equal(normalized.frameworks.length, MAX_CURHAT_FRAMEWORKS);
  assert.ok(normalized.frameworks.length < 5);
  assert.equal(normalized.frameworks[0].impressionLabel, 'Impression 0');
});

test('upsertCurhatAnswer updates existing question answer and extractKnownContext reads relationship and style', () => {
  let answers = upsertCurhatAnswer([], {
    questionId: 'core-relationship',
    category: 'relationship',
    question: 'Hubungan?',
    answer: 'Teman dekat',
    isCustom: false
  });
  answers = upsertCurhatAnswer(answers, {
    questionId: 'core-style',
    category: 'style',
    question: 'Gaya?',
    answer: 'Santai & akrab',
    isCustom: false
  });
  answers = upsertCurhatAnswer(answers, {
    questionId: 'core-style',
    category: 'style',
    question: 'Gaya?',
    answer: 'Pakai gue-lo santai',
    isCustom: true
  });

  assert.equal(answers.length, 2);
  const known = extractKnownContext(answers);
  assert.equal(known.relationship, 'Teman dekat');
  assert.equal(known.textingStyle, 'Pakai gue-lo santai');
});
