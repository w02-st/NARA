import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextRecommendedModuleId,
  markLibraryModuleCompleted,
  parseCompletedLibraryStorage
} from './libraryProgress';

test('markLibraryModuleCompleted appends once and preserves idempotency', () => {
  const step1 = markLibraryModuleCompleted([], 'active-listening');
  assert.deepEqual(step1, ['active-listening']);
  const step2 = markLibraryModuleCompleted(step1, 'active-listening');
  assert.deepEqual(step2, ['active-listening']);
});

test('getNextRecommendedModuleId returns first unread module or wraps to first', () => {
  const ids = ['active-listening', 'facts-feelings-assumptions', 'clear-kind-boundaries', 'digital-communication'];
  assert.equal(getNextRecommendedModuleId(ids, []), 'active-listening');
  assert.equal(getNextRecommendedModuleId(ids, ['active-listening']), 'facts-feelings-assumptions');
  assert.equal(getNextRecommendedModuleId(ids, ids), 'active-listening');
});

test('parseCompletedLibraryStorage handles malformed or valid JSON safely', () => {
  assert.deepEqual(parseCompletedLibraryStorage(null), []);
  assert.deepEqual(parseCompletedLibraryStorage('{bad'), []);
  assert.deepEqual(parseCompletedLibraryStorage('["active-listening", 123]'), ['active-listening']);
});
