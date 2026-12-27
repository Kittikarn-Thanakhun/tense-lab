export type FeedbackSoundKind = "correct" | "wrong" | "complete" | "tap";

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = "sine",
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playFeedbackSound(kind: FeedbackSoundKind): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (kind === "tap") {
      playTone(ctx, 540, 0, 0.045, 0.035, "triangle");
      return;
    }

    if (kind === "correct") {
      playTone(ctx, 523.25, 0, 0.14, 0.075, "triangle"); // C5
      playTone(ctx, 659.25, 0.08, 0.22, 0.08, "triangle"); // E5
      return;
    }

    if (kind === "wrong") {
      playTone(ctx, 240, 0, 0.13, 0.065, "sine");
      playTone(ctx, 196, 0.09, 0.18, 0.06, "sine");
      return;
    }

    if (kind === "complete") {
      playTone(ctx, 523.25, 0, 0.16, 0.07, "triangle"); // C5
      playTone(ctx, 659.25, 0.09, 0.16, 0.07, "triangle"); // E5
      playTone(ctx, 783.99, 0.18, 0.18, 0.075, "triangle"); // G5
      playTone(ctx, 1046.5, 0.28, 0.32, 0.08, "sine"); // C6
    }
  } catch {
    // Ignore audio errors when browser blocks autoplay
  }
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferredNames = [
    "Google US English",
    "Microsoft Aria",
    "Microsoft Jenny",
    "Microsoft Guy",
    "Samantha",
    "Alex",
    "Daniel",
    "Google UK English Female",
  ];

  for (const name of preferredNames) {
    const match = voices.find((v) =>
      v.name.toLowerCase().includes(name.toLowerCase()),
    );
    if (match) return match;
  }

  return (
    voices.find((v) => v.lang.toLowerCase() === "en-us") ??
    voices.find((v) => v.lang.toLowerCase() === "en-gb") ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
    null
  );
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors
  }
}

export function speakEnglish(
  text: string,
  options?: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
  },
): boolean {
  if (!isSpeechSupported()) return false;
  const cleanText = text.trim();
  if (!cleanText) return false;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voice = pickEnglishVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = "en-US";
    }
    utterance.rate = options?.rate ?? 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => options?.onStart?.();
    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onEnd?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options?.onEnd?.();
    return false;
  }
}
