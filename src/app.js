import { Brain, createOpenAiLlm } from './brain.js';
import { createRecognizer, createVoice } from './speech.js';
import { GRID, drawFace, faceFrame, mouthOpenAt } from './face.js';

const PIXEL = 24;
const API_KEY_STORAGE = 'companion.apiKey';

const canvas = document.getElementById('face');
const ctx = canvas.getContext('2d');
canvas.width = GRID * PIXEL;
canvas.height = GRID * PIXEL;

const log = document.getElementById('log');
const status = document.getElementById('status');
const listenButton = document.getElementById('listen');
const input = document.getElementById('text-input');
const form = document.getElementById('text-form');
const keyInput = document.getElementById('api-key');

let speaking = null;

function render(timestamp) {
  const blink = Math.floor(timestamp / 300) % 14 === 0;
  const mouthOpen = speaking ? mouthOpenAt(speaking.text, timestamp - speaking.startedAt) : 0;
  drawFace(ctx, faceFrame({ mouthOpen, blink }), { pixel: PIXEL });
  requestAnimationFrame(render);
}
requestAnimationFrame(render);

function addLine(who, text) {
  const line = document.createElement('p');
  line.className = who;
  line.textContent = `${who === 'you' ? 'virus' : 'companion'}: ${text}`;
  log.append(line);
  log.scrollTop = log.scrollHeight;
}

const voice = createVoice({ rate: 1, pitch: 0.9 });
const brain = new Brain();

keyInput.value = localStorage.getItem(API_KEY_STORAGE) ?? '';
function syncLlm() {
  const apiKey = keyInput.value.trim();
  localStorage.setItem(API_KEY_STORAGE, apiKey);
  brain.llm = apiKey ? createOpenAiLlm({ apiKey }) : null;
}
keyInput.addEventListener('change', syncLlm);
syncLlm();

async function handle(transcript, { requireName }) {
  addLine('you', transcript);
  const reply = await brain.handle(transcript, { requireName });
  if (!reply) {
    status.textContent = 'heard you, but you did not say my name';
    return;
  }
  addLine('companion', reply);
  voice.speak(reply, {
    onStart: () => {
      speaking = { text: reply, startedAt: performance.now() };
    },
    onEnd: () => {
      speaking = null;
    },
  });
}

const recognizer = createRecognizer({
  onTranscript: (transcript) => handle(transcript, { requireName: true }),
  onError: (error) => {
    if (recognizer?.listening) status.textContent = `mic error: ${error}`;
  },
});

if (!recognizer) {
  listenButton.disabled = true;
  status.textContent = 'speech recognition unavailable — use the text box';
}

listenButton.addEventListener('click', () => {
  if (!recognizer) return;
  if (recognizer.listening) {
    recognizer.stop();
    listenButton.textContent = 'start listening';
    status.textContent = 'sleeping';
  } else {
    recognizer.start();
    listenButton.textContent = 'stop listening';
    status.textContent = 'listening — say "virus, ..."';
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  handle(text, { requireName: false });
});
