// ──────────────────────────────────────────────────
// Enhanced Audio Narration Engine (Zero-Overlap)
// Strictly uses pre-generated static MP3s from audioMap.js
// with clean browser speechSynthesis fallback.
// NO API keys or external TTS calls in frontend code.
// ──────────────────────────────────────────────────

import audioMap from './audioMap.js';

let currentQueue = null;
let currentAudio = null;
let playId = 0;
let activePauseCancel = null;
let soundEffectsEnabled = true;

const SPEECH_STYLES = {
  statement: { rate: 0.85, pitch: 1.18, volume: 0.95 },
  question: { rate: 0.78, pitch: 1.28, volume: 0.98 },
  encouragement: { rate: 0.90, pitch: 1.32, volume: 1.0 },
  emphasis: { rate: 0.74, pitch: 1.22, volume: 0.98 },
  thinking: { rate: 0.80, pitch: 1.14, volume: 0.92 },
  celebration: { rate: 0.96, pitch: 1.38, volume: 1.0 },
  instruction: { rate: 0.84, pitch: 1.18, volume: 0.95 },
};

export function cleanForSpeech(text) {
  if (!text) return '';
  return text
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function setSoundEffectsEnabled(enabled) {
  soundEffectsEnabled = Boolean(enabled);
}

function lookupStaticAudio(text) {
  if (!audioMap || !text) return null;
  if (audioMap[text]) return audioMap[text];
  const cleaned = cleanForSpeech(text);
  if (cleaned && audioMap[cleaned]) return audioMap[cleaned];
  return null;
}

function stopActiveMedia() {
  if (currentAudio) {
    try {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch { /* ignore */ }
    currentAudio = null;
  }
  if (activePauseCancel) {
    const cancelPause = activePauseCancel;
    activePauseCancel = null;
    cancelPause();
  }
  try {
    window.speechSynthesis?.cancel();
  } catch { /* ignore */ }
}

export async function getAudioUrl(text) {
  const staticUrl = lookupStaticAudio(text);
  if (staticUrl) return staticUrl;
  throw new Error('No pre-generated audio available.');
}

export function speak(text, enabled = true, style = 'statement') {
  return new Promise((resolve) => {
    const spoken = cleanForSpeech(text);
    if (!enabled || !spoken) {
      resolve();
      return;
    }

    playId++;
    const myPlayId = playId;
    stopActiveMedia();

    (async () => {
      try {
        const audioUrl = await getAudioUrl(text);
        if (myPlayId !== playId) {
          resolve();
          return;
        }

        const audio = new Audio(audioUrl);
        currentAudio = audio;

        const finish = () => {
          if (currentAudio === audio) currentAudio = null;
          audio.onended = null;
          audio.onerror = null;
          resolve();
        };

        audio.onended = finish;
        audio.onerror = () => {
          if (myPlayId !== playId) {
            finish();
            return;
          }
          if (currentAudio === audio) currentAudio = null;
          fallbackSpeech(spoken, style, myPlayId, resolve);
        };

        await audio.play();
      } catch {
        if (myPlayId !== playId) {
          resolve();
          return;
        }
        fallbackSpeech(spoken, style, myPlayId, resolve);
      }
    })();
  });
}

function fallbackSpeech(text, style, myPlayId, resolve) {
  if (myPlayId !== playId || !window.speechSynthesis) {
    resolve();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const styleObj = SPEECH_STYLES[style] || SPEECH_STYLES.statement;
    utterance.rate = styleObj.rate;
    utterance.pitch = styleObj.pitch;
    utterance.volume = styleObj.volume;
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  } catch {
    resolve();
  }
}

export function seg(text, style = 'statement', pause = 180) {
  return { text, style, pause };
}

export const say = (text, pause = 160) => seg(text, 'statement', pause);
export const ask = (text, pause = 160) => seg(text, 'question', pause);
export const cheer = (text, pause = 160) => seg(text, 'encouragement', pause);
export const emphasize = (text, pause = 160) => seg(text, 'emphasis', pause);
export const think = (text, pause = 160) => seg(text, 'thinking', pause);
export const celebrate = (text, pause = 180) => seg(text, 'celebration', pause);
export const instruct = (text, pause = 160) => seg(text, 'instruction', pause);
export const pause = (ms = 200) => seg('', 'statement', ms);

export function preloadNarration(segments) {
  if (!segments) return;
  segments.forEach((s) => {
    if (s?.text && cleanForSpeech(s.text)) {
      getAudioUrl(s.text).catch(() => {});
    }
  });
}

export function narrate(segments, enabled = true) {
  stopNarration();

  const queueId = Symbol('narration');
  currentQueue = queueId;
  let cancelled = false;

  const cancel = () => {
    if (cancelled) return;
    cancelled = true;
    if (currentQueue === queueId) {
      currentQueue = null;
      playId++;
      stopActiveMedia();
    }
  };

  const promise = (async () => {
    if (!enabled || !segments || segments.length === 0) return;

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      if (cancelled || currentQueue !== queueId) return;

      if (i + 1 < segments.length) {
        const nextSeg = segments[i + 1];
        if (nextSeg?.text && cleanForSpeech(nextSeg.text)) {
          getAudioUrl(nextSeg.text).catch(() => {});
        }
      }

      if (segment.text && cleanForSpeech(segment.text)) {
        await speak(segment.text, true, segment.style);
      }

      if (cancelled || currentQueue !== queueId) return;

      if (segment.pause > 0) {
        await new Promise((r) => {
          const timer = setTimeout(() => {
            if (activePauseCancel === done) activePauseCancel = null;
            r();
          }, segment.pause);
          const done = () => {
            clearTimeout(timer);
            r();
          };
          activePauseCancel = done;
        });
      }
    }

    if (currentQueue === queueId) {
      currentQueue = null;
    }
  })();

  return { cancel, promise };
}

export function stopNarration() {
  playId++;
  currentQueue = null;
  stopActiveMedia();
}

let audioCtx = null;
function getCtx() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) audioCtx = new AudioCtx();
  }
  if (audioCtx?.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(frequency, duration = 200) {
  if (!soundEffectsEnabled) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration / 1000);
  } catch { /* silent fallback */ }
}

export const sounds = {
  correct: () => {
    playTone(523, 140);
    setTimeout(() => playTone(659, 140), 130);
    setTimeout(() => playTone(784, 180), 260);
  },
  wrong: () => playTone(220, 260),
  badge: () => {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 180), i * 130));
  },
  click: () => playTone(440, 70),
  streak: () => {
    playTone(880, 100);
    setTimeout(() => playTone(1100, 140), 100);
  },
  frogHop: () => playTone(660, 90),
};
