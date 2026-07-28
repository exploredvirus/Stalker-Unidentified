import assert from 'node:assert/strict';
import test from 'node:test';
import { FALLBACKS, pickReply, respond } from '../src/personality.js';

test('pickReply is deterministic for a given seed', () => {
  assert.equal(pickReply(['a', 'b', 'c'], 0), 'a');
  assert.equal(pickReply(['a', 'b', 'c'], 0.99), 'c');
  assert.equal(pickReply(['a', 'b', 'c'], 1), 'c');
});

test('pickReply resolves callable replies', () => {
  assert.equal(pickReply([() => 'dynamic'], 0), 'dynamic');
});

test('respond greets when only the name was spoken', () => {
  assert.equal(respond('', { seed: 0, greetedOnly: true }), 'Yeah?');
});

test('respond matches intent rules', () => {
  assert.match(respond('hey there', { seed: 0 }), /Hey virus/);
  assert.match(respond('I feel so lonely', { seed: 0 }), /heavy thing/);
  assert.match(respond('tell me a joke', { seed: 0 }), /byte walked into a bar/);
});

test('respond answers the time from a dynamic reply', () => {
  assert.match(respond('what time is it', { seed: 0 }), /^It is .+\.$/);
});

test('respond falls back for unknown input', () => {
  assert.ok(FALLBACKS.includes(respond('quantum badgers', { seed: 0 })));
});
