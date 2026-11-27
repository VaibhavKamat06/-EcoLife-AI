import React, { useRef, useEffect } from "react";
import { Leaf, Sparkles, AlertCircle, RefreshCw, X } from "lucide-react";
import ChatMessage from "./ChatMessage";

export default function ChatWindow({
  messages,
  isLoading,
  error,
  onRetry,
  onPromptClick,
  language,
  speakingId,
  onSpeak,
  onStopSpeak,
  voiceWarning,
  onClearWarning,
  t,
}) {
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom on new messages or loading state change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  return (
    <div className="chat-window-scroll">
      {/* Voice Warning Banner (e.g. if Kannada/Hindi TTS voice is not present in browser) */}
      {voiceWarning && (
        <div className="voice-warning-banner">
          <AlertCircle size={16} />
          <span>{voiceWarning}</span>
          <button
            type="button"
            className="close-warning-btn"
            onClick={onClearWarning}
            aria-label="Dismiss warning"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Welcome Screen when conversation has no messages */}
      {messages.length === 0 ? (
        <div className="welcome-container">
          <div className="welcome-hero-card">
            <div className="welcome-icon-ring">
              <Leaf size={38} className="welcome-leaf-icon" />
            </div>
            <h2 className="welcome-title">{t.welcomeTitle}</h2>
            <p className="welcome-description">{t.welcomeSubtitle}</p>
          </div>

          <div className="prompts-section">
            <div className="prompts-header">
              <Sparkles size={16} className="sparkle-icon" />
              <span>{t.suggestedTopics}</span>
            </div>

            <div className="prompts-grid">
              {t.prompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="prompt-card"
                  onClick={() => onPromptClick(prompt.title)}
                >
                  <div className="prompt-card-top">
                    <span className="prompt-badge">#{idx + 1}</span>
                    <h3 className="prompt-title">{prompt.title}</h3>
                  </div>
                  <p className="prompt-desc">{prompt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="messages-thread">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              language={language}
              isSpeakingThis={speakingId === msg.id}
              onSpeak={onSpeak}
              onStopSpeak={onStopSpeak}
              t={t}
            />
          ))}

          {/* Typing Indicator while waiting for Gemini */}
          {isLoading && (
            <div className="chat-message-row ai-row">
              <div className="message-avatar ai-avatar">
                <Leaf size={18} className="leaf-avatar-icon animate-spin-slow" />
              </div>
              <div className="message-bubble ai-bubble typing-bubble">
                <div className="typing-dots-indicator">
                  <span className="bounce-dot dot1"></span>
                  <span className="bounce-dot dot2"></span>
                  <span className="bounce-dot dot3"></span>
                </div>
                <span className="typing-text">EcoLife AI is thinking...</span>
              </div>
            </div>
          )}

          {/* Error Banner with Retry */}
          {error && (
            <div className="chat-error-banner">
              <AlertCircle size={18} className="error-icon" />
              <div className="error-content">
                <p className="error-message">{error}</p>
              </div>
              {onRetry && (
                <button
                  type="button"
                  className="retry-button"
                  onClick={onRetry}
                >
                  <RefreshCw size={14} />
                  <span>{t.retry}</span>
                </button>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      )}
    </div>
  );
}
