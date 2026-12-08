import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isClientSelected } from '../client/client_selection.js';

test('returns true for a selected client', () => {
  assert.equal(isClientSelected(['a', 'b'], 'a'), true);
});

test('returns false for a client that was not selected', () => {
  assert.equal(isClientSelected(['a', 'b'], 'c'), false);
});

test('returns false when nobody was selected', () => {
  assert.equal(isClientSelected([], 'a'), false);
});

test('rejects a missing client ID', () => {
  assert.throws(() => isClientSelected(['a'], ''), /clientId is required/);
});

test('rejects an invalid selection list', () => {
  assert.throws(() => isClientSelected(undefined, 'a'), /must be an array/);
});
