import React from "react";
import {
  Leaf,
  Menu,
  Moon,
  Sun,
  Trash2,
  RefreshCw,
  Sparkles,
  Wifi,
  WifiOff,
} from "lucide-react";
import LanguageSelector from "./LanguageSelector";

export default function Header({
  currentLanguage,
  onLanguageChange,
  theme,
  onToggleTheme,
  onToggleSidebar,
  onClearChat,
  hasMessages,
  backendStatus,
  onCheckBackend,
  t,
}) {
  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu size={22} />
        </button>

        <div className="brand-container">
          <div className="logo-badge">
            <Leaf size={22} className="logo-leaf-icon" />
          </div>
          <div className="brand-text">
            <div className="brand-title-row">
              <h1 className="brand-title">{t.appTitle}</h1>
              <span className="brand-pill">AI</span>
            </div>
            <p className="brand-tagline">{t.appSubtitle}</p>
          </div>
        </div>
      </div>

      <div className="header-right">
        {/* Backend health status badge */}
        <div
          className={`status-pill ${backendStatus.online ? "status-online" : "status-offline"}`}
          title={backendStatus.online ? `Backend connected (${backendStatus.model || 'Gemini'})` : "Backend disconnected - click to retry"}
          onClick={backendStatus.online ? undefined : onCheckBackend}
        >
          <span className="status-indicator-dot"></span>
          <span className="status-label">
            {backendStatus.checking
              ? t.connecting
              : backendStatus.online
              ? t.online
              : t.offline}
          </span>
          {!backendStatus.online && !backendStatus.checking && (
            <RefreshCw size={12} className="status-retry-icon" />
          )}
        </div>

        {/* Clear chat button */}
        {hasMessages && (
          <button
            type="button"
            className="header-icon-btn clear-btn"
            onClick={onClearChat}
            title={t.clearChat}
            aria-label={t.clearChat}
          >
            <Trash2 size={18} />
            <span className="btn-label-desktop">{t.clearChat}</span>
          </button>
        )}

        {/* Language selector */}
        <LanguageSelector
          currentLanguage={currentLanguage}
          onLanguageChange={onLanguageChange}
        />

        {/* Theme toggle */}
        <button
          type="button"
          className="header-icon-btn theme-toggle-btn"
          onClick={onToggleTheme}
          title={theme === "dark" ? t.themeLight : t.themeDark}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? (
            <Sun size={19} className="theme-sun-icon" />
          ) : (
            <Moon size={19} className="theme-moon-icon" />
          )}
        </button>
      </div>
    </header>
  );
}
