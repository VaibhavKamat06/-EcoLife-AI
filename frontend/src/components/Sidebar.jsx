import React from "react";
import {
  Plus,
  MessageSquare,
  Trash2,
  X,
  Sparkles,
  Leaf,
  Clock,
} from "lucide-react";

function formatTimestamp(timestamp) {
  if (!timestamp) return "";
  try {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

export default function Sidebar({
  isOpen,
  onClose,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  t,
}) {
  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`sidebar-backdrop ${isOpen ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`app-sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <Leaf size={20} className="sidebar-leaf" />
            <span className="sidebar-brand-name">EcoLife AI</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="new-chat-wrapper">
          <button
            type="button"
            className="new-chat-btn"
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 768) onClose();
            }}
          >
            <Plus size={18} />
            <span>{t.newChat}</span>
          </button>
        </div>

        {/* Conversation History List */}
        <div className="conversations-section">
          <div className="conversations-heading">
            <Clock size={14} />
            <span>{t.chatHistory}</span>
          </div>

          <div className="conversations-list">
            {conversations.length === 0 ? (
              <div className="empty-history-notice">
                <MessageSquare size={24} className="empty-history-icon" />
                <p>{t.noHistory}</p>
              </div>
            ) : (
              conversations.map((conv) => {
                const isActive = conv.id === activeConversationId;
                return (
                  <div
                    key={conv.id}
                    className={`conversation-item ${isActive ? "active" : ""}`}
                    onClick={() => {
                      onSelectConversation(conv.id);
                      if (window.innerWidth < 768) onClose();
                    }}
                  >
                    <MessageSquare size={16} className="conv-msg-icon" />
                    <div className="conv-info">
                      <span className="conv-title" title={conv.title}>
                        {conv.title || t.newChat}
                      </span>
                      <span className="conv-time">
                        {formatTimestamp(conv.updatedAt || conv.createdAt)}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="delete-conv-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteConversation(conv.id);
                      }}
                      title={t.deleteChat}
                      aria-label={t.deleteChat}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Sustainability Tip Footer */}
        <div className="sidebar-footer">
          <div className="eco-tip-card">
            <div className="tip-header">
              <Sparkles size={14} className="tip-star" />
              <span>Eco Tip of the Day</span>
            </div>
            <p className="tip-content">
              Turning off unused lights and taps saves both resources and household utility bills!
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
