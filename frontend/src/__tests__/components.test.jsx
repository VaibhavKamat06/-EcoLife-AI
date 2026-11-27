import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import ChatMessage from "../components/ChatMessage";
import ChatInput from "../components/ChatInput";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import LanguageSelector from "../components/LanguageSelector";
import { translations } from "../i18n/translations";

const t = translations.en;

describe("ChatMessage Component", () => {
  it("renders user message correctly with text and 'You'", () => {
    const msg = {
      id: "1",
      role: "user",
      content: "How do I start composting?",
      timestamp: new Date().toISOString(),
    };

    render(
      <ChatMessage
        message={msg}
        language="en"
        isSpeakingThis={false}
        onSpeak={vi.fn()}
        onStopSpeak={vi.fn()}
        t={t}
      />
    );

    expect(screen.getByText("How do I start composting?")).toBeTruthy();
    expect(screen.getByText("You")).toBeTruthy();
  });

  it("renders AI message with markdown headings and lists", () => {
    const msg = {
      id: "2",
      role: "model",
      content: "### Water Saving Tips\n* Fix leaking taps\n* Use a bucket instead of shower\n\nSave water today!",
      timestamp: new Date().toISOString(),
    };

    render(
      <ChatMessage
        message={msg}
        language="en"
        isSpeakingThis={false}
        onSpeak={vi.fn()}
        onStopSpeak={vi.fn()}
        t={t}
      />
    );

    expect(screen.getByText("Water Saving Tips")).toBeTruthy();
    expect(screen.getByText("Fix leaking taps")).toBeTruthy();
    expect(screen.getByText("Save water today!")).toBeTruthy();
    expect(screen.getByTitle(t.speakResponse)).toBeTruthy();
    expect(screen.getByTitle(t.copyText)).toBeTruthy();
  });

  it("calls onSpeak when speaker button is clicked", () => {
    const onSpeakMock = vi.fn();
    const msg = {
      id: "3",
      role: "model",
      content: "Clean solar energy.",
      timestamp: new Date().toISOString(),
    };

    render(
      <ChatMessage
        message={msg}
        language="en"
        isSpeakingThis={false}
        onSpeak={onSpeakMock}
        onStopSpeak={vi.fn()}
        t={t}
      />
    );

    const speakBtn = screen.getByTitle(t.speakResponse);
    fireEvent.click(speakBtn);
    expect(onSpeakMock).toHaveBeenCalledWith("Clean solar energy.", "en", "3");
  });
});

describe("ChatInput Component", () => {
  it("renders input field and disables send button when empty", () => {
    render(
      <ChatInput
        inputMessage=""
        setInputMessage={vi.fn()}
        onSendMessage={vi.fn()}
        isLoading={false}
        isListening={false}
        onStartListening={vi.fn()}
        onStopListening={vi.fn()}
        isMicSupported={true}
        language="en"
        t={t}
      />
    );

    const sendBtn = screen.getByTitle(t.send);
    expect(sendBtn.hasAttribute("disabled")).toBe(true);
  });

  it("enables send button and calls onSendMessage when clicked with text", () => {
    const onSendMock = vi.fn();
    render(
      <ChatInput
        inputMessage="Tell me about recycling"
        setInputMessage={vi.fn()}
        onSendMessage={onSendMock}
        isLoading={false}
        isListening={false}
        onStartListening={vi.fn()}
        onStopListening={vi.fn()}
        isMicSupported={true}
        language="en"
        t={t}
      />
    );

    const sendBtn = screen.getByTitle(t.send);
    expect(sendBtn.hasAttribute("disabled")).toBe(false);
    fireEvent.click(sendBtn);
    expect(onSendMock).toHaveBeenCalled();
  });
});

describe("Header Component", () => {
  it("renders title, online status, and theme toggle", () => {
    render(
      <Header
        currentLanguage="en"
        onLanguageChange={vi.fn()}
        theme="light"
        onToggleTheme={vi.fn()}
        onToggleSidebar={vi.fn()}
        onClearChat={vi.fn()}
        hasMessages={true}
        backendStatus={{ online: true, checking: false, model: "gemini-3.5-flash" }}
        onCheckBackend={vi.fn()}
        t={t}
      />
    );

    expect(screen.getByText("EcoLife AI")).toBeTruthy();
    expect(screen.getByText("Online")).toBeTruthy();
    expect(screen.getByTitle("Clear Chat")).toBeTruthy();
  });
});

describe("LanguageSelector Component", () => {
  it("allows selecting Kannada and Hindi", () => {
    const onChangeMock = vi.fn();
    render(
      <LanguageSelector
        currentLanguage="en"
        onLanguageChange={onChangeMock}
      />
    );

    const selectorBtn = screen.getByLabelText("Select language");
    fireEvent.click(selectorBtn);

    const knOption = screen.getByText("ಕನ್ನಡ");
    expect(knOption).toBeTruthy();
    fireEvent.click(knOption);
    expect(onChangeMock).toHaveBeenCalledWith("kn");
  });
});

describe("Sidebar Component", () => {
  it("renders conversation history and New Chat button", () => {
    const onNewChatMock = vi.fn();
    const onDeleteMock = vi.fn();
    const convs = [
      { id: "c1", title: "Water Saving Discussion", updatedAt: new Date().toISOString() },
      { id: "c2", title: "Solar Power Tips", updatedAt: new Date().toISOString() }
    ];

    render(
      <Sidebar
        isOpen={true}
        onClose={vi.fn()}
        conversations={convs}
        activeConversationId="c1"
        onSelectConversation={vi.fn()}
        onNewChat={onNewChatMock}
        onDeleteConversation={onDeleteMock}
        t={t}
      />
    );

    expect(screen.getByText("New Chat")).toBeTruthy();
    expect(screen.getByText("Water Saving Discussion")).toBeTruthy();
    expect(screen.getByText("Solar Power Tips")).toBeTruthy();

    const newChatBtn = screen.getByText("New Chat");
    fireEvent.click(newChatBtn);
    expect(onNewChatMock).toHaveBeenCalled();
  });
});
