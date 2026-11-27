import { useState, useEffect, useRef, useCallback } from "react";

const LOCALE_PREFIXES = {
  en: ["en-IN", "en-US", "en-GB", "en"],
  kn: ["kn-IN", "kn"],
  hi: ["hi-IN", "hi"],
};

/**
 * Strips markdown markup, URLs and symbols for natural text-to-speech
 */
function cleanTextForSpeech(markdown) {
  if (!markdown) return "";
  return markdown
    .replace(/!\[.*?\]\(.*?\)/g, "") // images
    .replace(/\[(.*?)\]\(.*?\)/g, "$1") // links
    .replace(/#{1,6}\s+/g, "") // headers
    .replace(/(\*\*|__)(.*?)\1/g, "$2") // bold
    .replace(/(\*|_)(.*?)\1/g, "$2") // italics
    .replace(/`{1,3}.*?`{1,3}/gs, "") // code
    .replace(/^\s*[-*+]\s+/gm, "") // bullet points
    .replace(/^\s*\d+\.\s+/gm, "") // numbered lists
    .replace(/>\s+/g, "") // blockquotes
    .replace(/[-─=]{3,}/g, "") // horizontal rules
    .trim();
}

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [voices, setVoices] = useState([]);
  const [voiceWarning, setVoiceWarning] = useState(null);

  const isSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const updateVoices = useCallback(() => {
    if (!isSupported) return;
    const available = window.speechSynthesis.getVoices();
    setVoices(available);
  }, [isSupported]);

  useEffect(() => {
    if (!isSupported) return;

    updateVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported, updateVoices]);

  const stopSpeaking = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingId(null);
  }, [isSupported]);

  const speakText = useCallback(
    (text, langCode = "en", messageId = null) => {
      if (!isSupported) {
        setVoiceWarning("Text-to-speech is not supported in this browser.");
        return;
      }

      // Stop any current speech
      stopSpeaking();
      setVoiceWarning(null);

      const cleaned = cleanTextForSpeech(text);
      if (!cleaned) return;

      const utterance = new SpeechSynthesisUtterance(cleaned);
      const locales = LOCALE_PREFIXES[langCode] || ["en-US", "en"];

      // Find matching voice from system voices
      const currentVoices = window.speechSynthesis.getVoices();
      let matchedVoice = null;

      for (const loc of locales) {
        matchedVoice = currentVoices.find(
          (v) =>
            v.lang.toLowerCase() === loc.toLowerCase() ||
            v.lang.toLowerCase().startsWith(loc.toLowerCase())
        );
        if (matchedVoice) break;
      }

      // Handle voice unavailability for Kannada/Hindi
      if (langCode !== "en" && !matchedVoice) {
        const langLabel = langCode === "kn" ? "Kannada (ಕನ್ನಡ)" : "Hindi (हिन्दी)";
        setVoiceWarning(
          `A voice for ${langLabel} is not installed in your browser. Speech output might use your default voice.`
        );
      }

      if (matchedVoice) {
        utterance.voice = matchedVoice;
        utterance.lang = matchedVoice.lang;
      } else {
        utterance.lang = locales[0];
      }

      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeakingId(messageId);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingId(null);
      };

      utterance.onerror = (e) => {
        if (e.error !== "interrupted" && e.error !== "canceled") {
          console.warn("SpeechSynthesis error:", e);
        }
        setIsSpeaking(false);
        setSpeakingId(null);
      };

      window.speechSynthesis.speak(utterance);
    },
    [isSupported, stopSpeaking]
  );

  return {
    isSpeaking,
    speakingId,
    isSupported,
    voiceWarning,
    speakText,
    stopSpeaking,
    clearWarning: () => setVoiceWarning(null),
  };
}
