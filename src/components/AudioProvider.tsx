"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import {
  FeedbackSoundKind,
  isSpeechSupported,
  playFeedbackSound,
  speakEnglish,
  stopSpeaking,
} from "@/lib/audio";

const SOUND_STORAGE_KEY = "tenselab-sound-enabled";

interface AudioContextValue {
  soundEnabled: boolean;
  toggleSound: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  playSound: (kind: FeedbackSoundKind) => void;
  speechSupported: boolean;
  activeSpeechId: string | null;
  speak: (id: string, text: string, rate?: number) => void;
  stop: () => void;
}

const AudioContext = createContext<AudioContextValue>({
  soundEnabled: true,
  toggleSound: () => {},
  setSoundEnabled: () => {},
  playSound: () => {},
  speechSupported: false,
  activeSpeechId: null,
  speak: () => {},
  stop: () => {},
});

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const activeSpeechIdRef = useRef<string | null>(null);

  useEffect(() => {
    const supported = isSpeechSupported();
    let stored = true;
    try {
      const raw = localStorage.getItem(SOUND_STORAGE_KEY);
      if (raw === "0" || raw === "false") stored = false;
    } catch {
      // Ignore storage errors
    }

    queueMicrotask(() => {
      setSpeechSupported(supported);
      setSoundEnabledState(stored);
    });

    // Trigger voices loading on Chrome/Edge
    if (supported) {
      window.speechSynthesis.getVoices();
    }

    return () => {
      stopSpeaking();
    };
  }, []);

  // Stop active speech when navigating between routes (Next.js 16 Activity friendly)
  useEffect(() => {
    stopSpeaking();
    activeSpeechIdRef.current = null;
    queueMicrotask(() => {
      setActiveSpeechId(null);
    });
  }, [pathname]);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSoundEnabledState(enabled);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((current) => {
      const next = !current;
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      if (next) {
        playFeedbackSound("tap");
      }
      return next;
    });
  }, []);

  const playSound = useCallback(
    (kind: FeedbackSoundKind) => {
      if (!soundEnabled) return;
      playFeedbackSound(kind);
    },
    [soundEnabled],
  );

  const stop = useCallback(() => {
    stopSpeaking();
    activeSpeechIdRef.current = null;
    setActiveSpeechId(null);
  }, []);

  const speak = useCallback((id: string, text: string, rate = 1.0) => {
    if (!isSpeechSupported()) return;

    if (activeSpeechIdRef.current === id) {
      stopSpeaking();
      activeSpeechIdRef.current = null;
      setActiveSpeechId(null);
      return;
    }

    activeSpeechIdRef.current = id;
    setActiveSpeechId(id);

    const started = speakEnglish(text, {
      rate,
      onEnd: () => {
        if (activeSpeechIdRef.current === id) {
          activeSpeechIdRef.current = null;
          setActiveSpeechId(null);
        }
      },
    });

    if (!started) {
      activeSpeechIdRef.current = null;
      setActiveSpeechId(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      soundEnabled,
      toggleSound,
      setSoundEnabled,
      playSound,
      speechSupported,
      activeSpeechId,
      speak,
      stop,
    }),
    [
      soundEnabled,
      toggleSound,
      setSoundEnabled,
      playSound,
      speechSupported,
      activeSpeechId,
      speak,
      stop,
    ],
  );

  return (
    <AudioContext.Provider value={value}>{children}</AudioContext.Provider>
  );
}

export function useAudio() {
  return useContext(AudioContext);
}
