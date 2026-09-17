export function createRecognizer({ onTranscript, onError, lang = 'en-US' } = {}) {
  const Recognition = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
  if (!Recognition) return null;

  const recognition = new Recognition();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = lang;

  let running = false;
  let shouldRun = false;

  recognition.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      if (result.isFinal) onTranscript?.(result[0].transcript);
    }
  };
  recognition.onerror = (event) => onError?.(event.error);
  recognition.onend = () => {
    running = false;
    if (shouldRun) {
      running = true;
      recognition.start();
    }
  };

  return {
    start() {
      shouldRun = true;
      if (!running) {
        running = true;
        recognition.start();
      }
    },
    stop() {
      shouldRun = false;
      recognition.stop();
    },
    get listening() {
      return shouldRun;
    },
  };
}

export function createVoice({ synth = globalThis.speechSynthesis, rate = 1, pitch = 1 } = {}) {
  return {
    speak(text, { onStart, onEnd } = {}) {
      if (!synth) {
        onStart?.();
        onEnd?.();
        return;
      }
      const utterance = new globalThis.SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.onstart = () => onStart?.();
      utterance.onend = () => onEnd?.();
      synth.cancel();
      synth.speak(utterance);
    },
  };
}
