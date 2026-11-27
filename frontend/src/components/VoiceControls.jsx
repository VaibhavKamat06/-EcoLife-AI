import React from "react";
import { VolumeX, Mic, MicOff, Volume2 } from "lucide-react";

export default function VoiceControls({
  isListening,
  onStopListening,
  isSpeaking,
  onStopSpeaking,
  t,
}) {
  if (!isListening && !isSpeaking) return null;

  return (
    <div className="voice-controls-bar">
      {isListening && (
        <div className="voice-indicator listening-pulse">
          <div className="pulse-dot"></div>
          <Mic size={15} className="mic-active-icon" />
          <span>{t.listeningPlaceholder}</span>
          <button
            type="button"
            className="stop-voice-btn"
            onClick={onStopListening}
            title={t.stopListening}
          >
            <MicOff size={14} />
            <span>{t.stopListening}</span>
          </button>
        </div>
      )}

      {isSpeaking && (
        <div className="voice-indicator speaking-wave">
          <Volume2 size={16} className="speaking-icon animate-bounce-subtle" />
          <div className="sound-wave">
            <span className="wave-bar bar1"></span>
            <span className="wave-bar bar2"></span>
            <span className="wave-bar bar3"></span>
            <span className="wave-bar bar4"></span>
          </div>
          <span>{t.speakResponse}...</span>
          <button
            type="button"
            className="stop-speech-btn"
            onClick={onStopSpeaking}
            title={t.stopSpeaking}
          >
            <VolumeX size={14} />
            <span>{t.stopSpeaking}</span>
          </button>
        </div>
      )}
    </div>
  );
}
