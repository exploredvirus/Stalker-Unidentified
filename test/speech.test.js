import assert from 'node:assert/strict';
import test from 'node:test';
import { createRecognizer, createVoice } from '../src/speech.js';

class FakeRecognition {
  constructor() {
    this.starts = 0;
    this.stops = 0;
    FakeRecognition.last = this;
  }

  start() {
    this.starts += 1;
  }

  stop() {
    this.stops += 1;
    this.onend?.();
  }
}

test('createRecognizer returns null without browser support', () => {
  assert.equal(createRecognizer({}), null);
});

test('recognizer reports final transcripts and restarts itself', (t) => {
  globalThis.SpeechRecognition = FakeRecognition;
  t.after(() => delete globalThis.SpeechRecognition);

  const heard = [];
  const errors = [];
  const recognizer = createRecognizer({
    onTranscript: (text) => heard.push(text),
    onError: (error) => errors.push(error),
  });
  recognizer.start();
  recognizer.start();
  assert.equal(FakeRecognition.last.starts, 1);
  assert.equal(recognizer.listening, true);

  FakeRecognition.last.onresult({
    resultIndex: 0,
    results: [
      { isFinal: false, 0: { transcript: 'partial' } },
      { isFinal: true, 0: { transcript: 'virus hello' } },
    ],
  });
  assert.deepEqual(heard, ['virus hello']);

  FakeRecognition.last.onend();
  assert.equal(FakeRecognition.last.starts, 2);

  FakeRecognition.last.onerror({ error: 'no-speech' });
  assert.deepEqual(errors, ['no-speech']);

  recognizer.stop();
  assert.equal(recognizer.listening, false);
  assert.equal(FakeRecognition.last.starts, 2);
});

test('voice speaks through the synthesizer and reports lifecycle', () => {
  const spoken = [];
  const synth = {
    cancel() {
      spoken.push('cancel');
    },
    speak(utterance) {
      spoken.push(utterance.text);
      utterance.onstart();
      utterance.onend();
    },
  };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };

  const events = [];
  createVoice({ synth, rate: 1.2 }).speak('hi', {
    onStart: () => events.push('start'),
    onEnd: () => events.push('end'),
  });
  assert.deepEqual(spoken, ['cancel', 'hi']);
  assert.deepEqual(events, ['start', 'end']);
  delete globalThis.SpeechSynthesisUtterance;
});

test('voice degrades gracefully without speech synthesis', () => {
  const events = [];
  createVoice({ synth: null }).speak('hi', {
    onStart: () => events.push('start'),
    onEnd: () => events.push('end'),
  });
  assert.deepEqual(events, ['start', 'end']);
});
