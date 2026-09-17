import assert from 'node:assert/strict';
import test from 'node:test';
import { Brain, createOpenAiLlm } from '../src/brain.js';

test('ignores transcripts that do not use the name', async () => {
  const brain = new Brain();
  assert.equal(await brain.handle('just talking to myself'), null);
  assert.equal(brain.history.length, 0);
});

test('answers when addressed and records history', async () => {
  const brain = new Brain();
  const reply = await brain.handle('virus tell me a joke', { seed: 0 });
  assert.match(reply, /byte walked into a bar/);
  assert.deepEqual(brain.history, [
    { role: 'user', content: 'tell me a joke' },
    { role: 'assistant', content: reply },
  ]);
});

test('requireName false lets typed input through', async () => {
  const brain = new Brain();
  assert.match(await brain.handle('hello', { requireName: false, seed: 0 }), /Hey virus/);
});

test('uses the llm when configured and passes prior history', async () => {
  const calls = [];
  const brain = new Brain({ llm: async (payload) => (calls.push(payload), 'llm says hi') });
  await brain.handle('virus hello', { seed: 0 });
  await brain.handle('virus again', { seed: 0 });
  assert.equal(calls[1].message, 'again');
  assert.deepEqual(calls[1].history, [
    { role: 'user', content: 'hello' },
    { role: 'assistant', content: 'llm says hi' },
  ]);
});

test('falls back to the offline personality when the llm fails', async () => {
  const brain = new Brain({
    llm: async () => {
      throw new Error('offline');
    },
  });
  assert.match(await brain.handle('virus tell me a joke', { seed: 0 }), /byte walked into a bar/);
});

test('history is trimmed to the limit', async () => {
  const brain = new Brain({ historyLimit: 2 });
  await brain.handle('virus hello', { seed: 0 });
  await brain.handle('virus tell me a joke', { seed: 0 });
  assert.equal(brain.history.length, 2);
  assert.equal(brain.history[0].role, 'user');
});

test('createOpenAiLlm posts the conversation and returns the reply', async () => {
  let request;
  const llm = createOpenAiLlm({
    apiKey: 'sk-test',
    fetchImpl: async (url, options) => {
      request = { url, options };
      return { ok: true, json: async () => ({ choices: [{ message: { content: ' hi there ' } }] }) };
    },
  });
  const reply = await llm({ system: 'sys', history: [], message: 'yo' });
  assert.equal(reply, 'hi there');
  assert.equal(request.options.headers.Authorization, 'Bearer sk-test');
  const body = JSON.parse(request.options.body);
  assert.deepEqual(body.messages.at(-1), { role: 'user', content: 'yo' });
});

test('createOpenAiLlm throws on a failed request', async () => {
  const llm = createOpenAiLlm({ apiKey: 'sk', fetchImpl: async () => ({ ok: false, status: 401 }) });
  await assert.rejects(() => llm({ system: '', history: [], message: 'x' }), /401/);
});
