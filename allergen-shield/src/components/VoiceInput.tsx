"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Square } from "lucide-react";

interface VoiceInputProps {
  onTranscript: (text: string, mode: "append" | "replace") => void;
  targetField?: string;
}

type SpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
};

type SpeechRecognitionEvent = {
  results: SpeechRecognitionResultList;
};

type SpeechRecognitionResultList = {
  [index: number]: SpeechRecognitionResult;
  length: number;
};

type SpeechRecognitionResult = {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
};

type SpeechRecognitionAlternative = {
  transcript: string;
};

type SpeechRecognitionErrorEvent = {
  error: string;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  }
}

export default function VoiceInput({ onTranscript, targetField }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setSupported(false);
    }
  }, []);

  const start = () => {
    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) return;

    setError(null);
    const recognition = new SpeechRecognitionClass();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let final = "";
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + " ";
        } else {
          interim += result[0].transcript;
        }
      }
      setInterimText(interim);
      if (final) {
        onTranscript(final.trim(), "append");
        setInterimText("");
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "not-allowed") {
        setError("Microphone permission denied. Allow microphone access and try again.");
      } else if (event.error === "no-speech") {
        setError("No speech detected. Try again.");
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimText("");
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const stop = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
    setInterimText("");
  };

  if (!supported) {
    return (
      <p className="text-xs text-slate-400 italic">
        Voice input is not supported in this browser. Use Chrome or Safari for voice dictation.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={isListening ? stop : start}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            isListening
              ? "bg-red-100 border border-red-300 text-red-700 hover:bg-red-200"
              : "bg-slate-100 border border-slate-200 text-slate-700 hover:bg-slate-200"
          }`}
        >
          {isListening ? (
            <>
              <Square className="w-4 h-4 fill-current" />
              Stop Recording
            </>
          ) : (
            <>
              <Mic className="w-4 h-4" />
              Voice Input{targetField ? ` → ${targetField}` : ""}
            </>
          )}
        </button>
        {isListening && (
          <span className="flex items-center gap-1.5 text-xs text-red-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            Listening…
          </span>
        )}
      </div>

      {interimText && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
          <p className="text-sm text-slate-500 italic">{interimText}</p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 text-red-600 text-xs">
          <MicOff className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      <p className="text-xs text-slate-400">
        Speak your ingredients, dish name, or notes. Text will be added to the active field.
      </p>
    </div>
  );
}
