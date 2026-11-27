import React, { useState } from "react";
import {
  Volume2,
  VolumeX,
  Copy,
  Check,
  User,
  Leaf,
  Sparkles,
} from "lucide-react";

/**
 * Safe, clean markdown parser to render headings, bold text, bullet points, and numbered lists.
 */
function renderMarkdown(content) {
  if (!content) return null;

  const lines = content.split("\n");
  const elements = [];
  let currentList = [];
  let listType = null; // 'ul' or 'ol'

  const flushList = () => {
    if (currentList.length > 0) {
      if (listType === "ul") {
        elements.push(
          <ul key={`ul-${elements.length}`} className="markdown-ul">
            {currentList.map((item, idx) => (
              <li key={idx}>{parseInline(item)}</li>
            ))}
          </ul>
        );
      } else if (listType === "ol") {
        elements.push(
          <ol key={`ol-${elements.length}`} className="markdown-ol">
            {currentList.map((item, idx) => (
              <li key={idx}>{parseInline(item)}</li>
            ))}
          </ol>
        );
      }
      currentList = [];
      listType = null;
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    // Horizontal rule
    if (/^[-*─=]{3,}$/.test(trimmed)) {
      flushList();
      elements.push(<hr key={`hr-${idx}`} className="markdown-hr" />);
      return;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      flushList();
      elements.push(
        <h4 key={`h4-${idx}`} className="markdown-h4">
          {parseInline(trimmed.substring(4))}
        </h4>
      );
      return;
    }
    if (trimmed.startsWith("## ")) {
      flushList();
      elements.push(
        <h3 key={`h3-${idx}`} className="markdown-h3">
          {parseInline(trimmed.substring(3))}
        </h3>
      );
      return;
    }
    if (trimmed.startsWith("# ")) {
      flushList();
      elements.push(
        <h2 key={`h2-${idx}`} className="markdown-h2">
          {parseInline(trimmed.substring(2))}
        </h2>
      );
      return;
    }

    // Bullet points (* or -)
    const bulletMatch = trimmed.match(/^[-*•]\s+(.*)/);
    if (bulletMatch) {
      if (listType !== "ul") flushList();
      listType = "ul";
      currentList.push(bulletMatch[1]);
      return;
    }

    // Numbered lists (1. or 2.)
    const numberMatch = trimmed.match(/^\d+[.)]\s+(.*)/);
    if (numberMatch) {
      if (listType !== "ol") flushList();
      listType = "ol";
      currentList.push(numberMatch[1]);
      return;
    }

    // Regular line / paragraph
    flushList();
    if (trimmed.length > 0) {
      elements.push(
        <p key={`p-${idx}`} className="markdown-p">
          {parseInline(trimmed)}
        </p>
      );
    }
  });

  flushList();
  return elements;
}

/**
 * Parses inline bold (**text**), italics (*text*), and code (`code`)
 */
function parseInline(text) {
  if (!text) return "";
  // Split on bold, italic, code tokens
  const parts = [];
  const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
  let lastIdx = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.substring(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={`b-${lastIdx}`} className="markdown-bold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={`i-${lastIdx}`} className="markdown-italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code key={`c-${lastIdx}`} className="markdown-code">
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < text.length) {
    parts.push(text.substring(lastIdx));
  }

  return parts;
}

function formatTime(timestamp) {
  if (!timestamp) return "";
  try {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export default function ChatMessage({
  message,
  language,
  isSpeakingThis,
  onSpeak,
  onStopSpeak,
  t,
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn("Copy failed:", err);
    }
  };

  return (
    <div className={`chat-message-row ${isUser ? "user-row" : "ai-row"}`}>
      <div className={`message-avatar ${isUser ? "user-avatar" : "ai-avatar"}`}>
        {isUser ? (
          <User size={18} />
        ) : (
          <Leaf size={18} className="leaf-avatar-icon" />
        )}
      </div>

      <div className={`message-bubble ${isUser ? "user-bubble" : "ai-bubble"}`}>
        <div className="message-header-info">
          <span className="sender-name">
            {isUser ? "You" : t.appTitle}
          </span>
          {message.timestamp && (
            <span className="message-time">
              {formatTime(message.timestamp)}
            </span>
          )}
        </div>

        <div className="message-body">
          {isUser ? (
            <p className="user-text">{message.content}</p>
          ) : (
            <div className="ai-markdown-content">
              {renderMarkdown(message.content)}
            </div>
          )}
        </div>

        {/* Action buttons on AI messages */}
        {!isUser && (
          <div className="message-actions">
            <button
              type="button"
              className={`action-btn ${isSpeakingThis ? "active-speech" : ""}`}
              onClick={() => {
                if (isSpeakingThis) {
                  onStopSpeak();
                } else {
                  onSpeak(message.content, language, message.id);
                }
              }}
              title={isSpeakingThis ? t.stopSpeaking : t.speakResponse}
              aria-label={isSpeakingThis ? t.stopSpeaking : t.speakResponse}
            >
              {isSpeakingThis ? (
                <>
                  <VolumeX size={15} />
                  <span className="action-label">{t.stopSpeaking}</span>
                </>
              ) : (
                <>
                  <Volume2 size={15} />
                  <span className="action-label">{t.speakResponse}</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="action-btn"
              onClick={handleCopy}
              title={t.copyText}
              aria-label={t.copyText}
            >
              {copied ? (
                <>
                  <Check size={15} className="text-emerald-500" />
                  <span className="action-label copied-text">{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy size={15} />
                  <span className="action-label">{t.copyText}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
