import assert from 'node:assert/strict';
import test from 'node:test';
import { isAddressed, normalize, parseAddress } from '../src/wakeWord.js';

test('normalize strips punctuation and collapses whitespace', () => {
  assert.equal(normalize('  Hey,   VIRUS!! '), 'hey virus');
  assert.equal(normalize(null), '');
});

test('parseAddress extracts the request after the name', () => {
  assert.deepEqual(parseAddress('virus, tell me a joke'), {
    name: 'virus',
    body: 'tell me a joke',
    greetedOnly: false,
  });
});

test('parseAddress falls back to text before the name', () => {
  assert.deepEqual(parseAddress('what time is it virus'), {
    name: 'virus',
    body: 'what time is it',
    greetedOnly: false,
  });
});

test('parseAddress flags a bare call of the name', () => {
  assert.equal(parseAddress('Virus?').greetedOnly, true);
});

test('parseAddress accepts common mishearings', () => {
  assert.equal(parseAddress('vyrus hello').name, 'vyrus');
});

test('parseAddress returns null when unaddressed or empty', () => {
  assert.equal(parseAddress('tell me a joke'), null);
  assert.equal(parseAddress('   '), null);
});

test('isAddressed mirrors parseAddress', () => {
  assert.equal(isAddressed('hey virus'), true);
  assert.equal(isAddressed('hey there'), false);
});
