import React, { useRef, useEffect } from "react";
import { Send, Mic, MicOff, Square } from "lucide-react";

export default function ChatInput({
  inputMessage,
  setInputMessage,
  onSendMessage,
  isLoading,
  isListening,
  onStartListening,
  onStopListening,
  isMicSupported,
  language,
  t,
}) {
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 140)}px`;
    }
  }, [inputMessage]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && inputMessage.trim()) {
        onSendMessage();
      }
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      onStopListening();
    } else {
      onStartListening(language);
    }
  };

  return (
    <div className="chat-input-container">
      <div className={`chat-input-box ${isListening ? "listening-glow" : ""}`}>
        <textarea
          ref={textareaRef}
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isListening ? t.listeningPlaceholder : t.inputPlaceholder
          }
          disabled={isLoading}
          rows={1}
          className="chat-textarea"
          aria-label="Message input"
        />

        <div className="input-action-buttons">
          {/* Microphone button */}
          {isMicSupported && (
            <button
              type="button"
              className={`mic-button ${isListening ? "active-mic" : ""}`}
              onClick={handleMicClick}
              title={isListening ? t.stopListening : t.startListening}
              aria-label={isListening ? t.stopListening : t.startListening}
              disabled={isLoading}
            >
              {isListening ? (
                <MicOff size={19} className="mic-icon-recording" />
              ) : (
                <Mic size={19} />
              )}
            </button>
          )}

          {/* Send / Loading button */}
          <button
            type="button"
            className="send-button"
            onClick={onSendMessage}
            disabled={isLoading || !inputMessage.trim()}
            title={t.send}
            aria-label={t.send}
          >
            {isLoading ? (
              <div className="spinner-dots">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </div>
            ) : (
              <Send size={18} className="send-icon" />
            )}
          </button>
        </div>
      </div>
      <div className="input-footer-hint">
        <span>Enter ↵ to send • Shift+Enter for new line</span>
      </div>
    </div>
  );
}
