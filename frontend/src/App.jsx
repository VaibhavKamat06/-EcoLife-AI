import React, { useState, useEffect, useCallback, useMemo } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import ChatInput from "./components/ChatInput";
import VoiceControls from "./components/VoiceControls";
import { translations } from "./i18n/translations";
import { checkBackendHealth, sendChatMessage } from "./services/api";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition";
import { useSpeechSynthesis } from "./hooks/useSpeechSynthesis";
import "./App.css";

const STORAGE_LANG = "ecolife_language";
const STORAGE_THEME = "ecolife_theme";
const STORAGE_CONVS = "ecolife_conversations";
const STORAGE_ACTIVE = "ecolife_active_conv_id";

function generateId() {
  return "conv_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6);
}

export default function App() {
  // --- Persistent State ---
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem(STORAGE_LANG) || "en";
  });

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(STORAGE_THEME) || "light";
  });

  const [conversations, setConversations] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CONVS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Failed to parse saved conversations", e);
    }
    const initialId = generateId();
    return [
      {
        id: initialId,
        title: "New Chat",
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
  });

  const [activeConversationId, setActiveConversationId] = useState(() => {
    const savedActive = localStorage.getItem(STORAGE_ACTIVE);
    return savedActive || (conversations[0] ? conversations[0].id : "");
  });

  // --- UI State ---
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [chatError, setChatError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState({
    online: false,
    checking: true,
    model: "",
  });

  // Localized strings
  const t = useMemo(() => translations[language] || translations.en, [language]);

  // Active conversation object
  const activeConversation = useMemo(() => {
    return (
      conversations.find((c) => c.id === activeConversationId) ||
      conversations[0] || {
        id: generateId(),
        title: "New Chat",
        messages: [],
      }
    );
  }, [conversations, activeConversationId]);

  // Sync theme attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_THEME, theme);
  }, [theme]);

  // Sync language to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_LANG, language);
  }, [language]);

  // Sync conversations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONVS, JSON.stringify(conversations));
    } catch (e) {
      console.warn("Could not save to localStorage", e);
    }
  }, [conversations]);

  // Sync active conversation ID
  useEffect(() => {
    if (activeConversationId) {
      localStorage.setItem(STORAGE_ACTIVE, activeConversationId);
    }
  }, [activeConversationId]);

  // --- Check Backend Health ---
  const checkBackend = useCallback(async () => {
    setBackendStatus((prev) => ({ ...prev, checking: true }));
    const result = await checkBackendHealth();
    if (result.ok) {
      setBackendStatus({
        online: true,
        checking: false,
        model: result.data?.model || "Gemini",
      });
    } else {
      setBackendStatus({
        online: false,
        checking: false,
        model: "",
      });
    }
  }, []);

  useEffect(() => {
    checkBackend();
    const interval = setInterval(checkBackend, 30000);
    return () => clearInterval(interval);
  }, [checkBackend]);

  // --- Speech Recognition Hook ---
  const handleSpeechResult = useCallback((text) => {
    setInputMessage(text);
  }, []);

  const handleSpeechError = useCallback((errText) => {
    setChatError(errText);
  }, []);

  const {
    isListening,
    isSupported: isMicSupported,
    startListening,
    stopListening,
  } = useSpeechRecognition({
    onResult: handleSpeechResult,
    onError: handleSpeechError,
  });

  // --- Speech Synthesis Hook ---
  const {
    isSpeaking,
    speakingId,
    voiceWarning,
    speakText,
    stopSpeaking,
    clearWarning,
  } = useSpeechSynthesis();

  // --- Theme Toggle ---
  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // --- Conversation Management ---
  const handleNewChat = () => {
    stopSpeaking();
    const newId = generateId();
    const newConv = {
      id: newId,
      title: t.newChat,
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newId);
    setChatError(null);
    setInputMessage("");
  };

  const handleSelectConversation = (id) => {
    stopSpeaking();
    setActiveConversationId(id);
    setChatError(null);
    setInputMessage("");
  };

  const handleDeleteConversation = (idToDelete) => {
    stopSpeaking();
    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== idToDelete);
      if (filtered.length === 0) {
        const fresh = {
          id: generateId(),
          title: t.newChat,
          messages: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setActiveConversationId(fresh.id);
        return [fresh];
      }
      if (activeConversationId === idToDelete) {
        setActiveConversationId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleClearChat = () => {
    if (window.confirm(t.clearChatConfirm)) {
      stopSpeaking();
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? { ...c, messages: [], updatedAt: new Date().toISOString() }
            : c
        )
      );
      setChatError(null);
    }
  };

  // --- Send Message ---
  const handleSendMessage = async (textToSend = null) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    stopSpeaking();
    if (isListening) stopListening();

    setChatError(null);

    const userMessageId = "msg_" + Date.now();
    const userMessage = {
      id: userMessageId,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    // Calculate updated messages list
    const currentMessages = activeConversation.messages || [];
    const updatedMessages = [...currentMessages, userMessage];

    // Compute updated title if first message
    let updatedTitle = activeConversation.title;
    if (currentMessages.length === 0 || updatedTitle === "New Chat" || updatedTitle === t.newChat) {
      updatedTitle = text.length > 36 ? text.substring(0, 36) + "..." : text;
    }

    // Update conversation state immediately with user message
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? {
              ...c,
              title: updatedTitle,
              messages: updatedMessages,
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );

    setInputMessage("");
    setIsLoading(true);

    try {
      // Send conversation history to backend (last 8 messages for context)
      const contextHistory = currentMessages.slice(-8);
      const res = await sendChatMessage(text, language, contextHistory);

      const aiMessage = {
        id: "msg_" + (Date.now() + 1),
        role: "model",
        content: res.reply,
        timestamp: new Date().toISOString(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConversation.id
            ? {
                ...c,
                messages: [...c.messages, aiMessage],
                updatedAt: new Date().toISOString(),
              }
            : c
        )
      );
    } catch (err) {
      console.error("Chat error:", err);
      let errorMsg = t.errorGeneral;
      if (err.message && err.message.includes("Failed to fetch")) {
        errorMsg = t.errorConnection;
      } else if (err.message) {
        errorMsg = err.message;
      }
      setChatError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Retry sending the last user message
  const handleRetry = () => {
    const messages = activeConversation.messages || [];
    if (messages.length === 0) return;
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    if (lastUserMsg) {
      handleSendMessage(lastUserMsg.content);
    }
  };

  const handlePromptClick = (promptText) => {
    handleSendMessage(promptText);
  };

  return (
    <div className="ecolife-app-layout">
      {/* Sidebar for chat history */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversation.id}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        t={t}
      />

      <div className="main-content-area">
        {/* Header */}
        <Header
          currentLanguage={language}
          onLanguageChange={(code) => setLanguage(code)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onClearChat={handleClearChat}
          hasMessages={(activeConversation.messages || []).length > 0}
          backendStatus={backendStatus}
          onCheckBackend={checkBackend}
          t={t}
        />

        {/* Global Voice Activity Bar */}
        <VoiceControls
          isListening={isListening}
          onStopListening={stopListening}
          isSpeaking={isSpeaking}
          onStopSpeaking={stopSpeaking}
          t={t}
        />

        {/* Main Chat Conversation Thread */}
        <main className="chat-viewport">
          <ChatWindow
            messages={activeConversation.messages || []}
            isLoading={isLoading}
            error={chatError}
            onRetry={chatError ? handleRetry : null}
            onPromptClick={handlePromptClick}
            language={language}
            speakingId={speakingId}
            onSpeak={speakText}
            onStopSpeak={stopSpeaking}
            voiceWarning={voiceWarning}
            onClearWarning={clearWarning}
            t={t}
          />
        </main>

        {/* Chat Input Bar */}
        <footer className="chat-footer">
          <ChatInput
            inputMessage={inputMessage}
            setInputMessage={setInputMessage}
            onSendMessage={() => handleSendMessage()}
            isLoading={isLoading}
            isListening={isListening}
            onStartListening={startListening}
            onStopListening={stopListening}
            isMicSupported={isMicSupported}
            language={language}
            t={t}
          />
        </footer>
      </div>
    </div>
  );
}
