import { useState, useRef, useEffect, useCallback } from "react";

const SPEECH_LOCALES = {
  en: "en-IN",
  kn: "kn-IN",
  hi: "hi-IN",
};

export function useSpeechRecognition({ onResult, onError } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const isSupported =
    typeof window !== "undefined" &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        // Ignore stop error
      }
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (langCode = "en") => {
      if (!isSupported) {
        const errMsg = "Speech recognition is not supported in this browser.";
        setError(errMsg);
        if (onError) onError(errMsg);
        return;
      }

      // Stop any existing session
      stopListening();
      setError(null);
      setTranscript("");

      try {
        const SpeechRecognition =
          window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.lang = SPEECH_LOCALES[langCode] || "en-IN";
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event) => {
          let currentTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscript(currentTranscript);
          if (onResult) {
            onResult(currentTranscript);
          }
        };

        recognition.onerror = (event) => {
          let friendlyError = "Speech recognition error.";
          if (event.error === "not-allowed" || event.error === "permission-denied") {
            friendlyError = "Microphone access was denied. Please allow microphone access in your browser settings.";
          } else if (event.error === "no-speech") {
            friendlyError = "No speech detected. Please try speaking closer to the microphone.";
          } else if (event.error === "network") {
            friendlyError = "Network error during speech recognition.";
          } else if (event.error === "audio-capture") {
            friendlyError = "No microphone found. Please connect a microphone.";
          }
          setError(friendlyError);
          setIsListening(false);
          if (onError) onError(friendlyError);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        const errText = err.message || "Failed to start speech recognition.";
        setError(errText);
        setIsListening(false);
        if (onError) onError(errText);
      }
    },
    [isSupported, onError, onResult, stopListening]
  );

  const resetTranscript = useCallback(() => {
    setTranscript("");
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // cleanup
        }
      }
    };
  }, []);

  return {
    isListening,
    isSupported,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
}
