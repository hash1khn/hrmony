"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  X,
  Sparkles,
  Bot,
  Send,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { getRoleTheme } from "@/lib/theme";
import { UserRole } from "@/types/auth.types";
import { apiClient } from "@/lib/api";
import { toChatHistory, type ChatMessage } from "@/lib/chatHistory";
import { ChatReplyText } from "@/components/chat/ChatReplyText";

interface VirtualHRAssistantProps {
  className?: string;
}

const ROLE_LABEL: Record<UserRole, string> = {
  [UserRole.SUPER_ADMIN]: "System Admin Assistant",
  [UserRole.ADMIN]: "Admin Assistant",
  [UserRole.HR_MANAGER]: "HR Manager Assistant",
  [UserRole.EMPLOYEE]: "Employee Assistant",
};

// Only questions the assistant's data can answer: org-wide counts and job postings for admin and
// HR, page directions for super admin. It has no attendance list, audit or system health data.
const STARTER_QUESTIONS: Record<UserRole, string[]> = {
  [UserRole.SUPER_ADMIN]: [
    "Where do I manage organizations?",
    "Where do I manage plans?",
    "Where do I manage holidays?",
  ],
  [UserRole.ADMIN]: [
    "How many pending leave requests are there?",
    "How many employees do we have?",
    "How many open tickets do we have?",
  ],
  [UserRole.HR_MANAGER]: [
    "How many pending leave requests are there?",
    "How many open tickets do we have?",
    "Which job postings are open?",
  ],
  [UserRole.EMPLOYEE]: [
    "How many leave days do I have left?",
    "What is my attendance status today?",
    "Do I have any open support tickets?",
  ],
};

const CHAT_MAX_LENGTH = 2000;
const CHAT_COUNTER_THRESHOLD = 1800;
const CHAT_ERROR_TEXT ="Could not get a reply. Please try again.";

const VirtualHRAssistant: React.FC<VirtualHRAssistantProps> = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { user } = useAuth();
  const theme = getRoleTheme(user?.role);
  const role = user?.role ?? UserRole.EMPLOYEE;
  const assistantName = ROLE_LABEL[role] ?? "Virtual HR Assistant";
  const starters = STARTER_QUESTIONS[role] ?? STARTER_QUESTIONS[UserRole.EMPLOYEE];

  // Clear chat history when the logged-in user changes (logout / switch account)
  const currentUserId = user?.id ?? null;
  useEffect(() => {
    setMessages([]);
    setInput("");
    setIsLoading(false);
    setIsOpen(false);
    setHasInteracted(false);
  }, [currentUserId]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  // Show greeting on first open
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          role: "bot",
          local: true,
          text:
            role === UserRole.SUPER_ADMIN
              ? `Hi! I'm your ${assistantName}. I can point you to the right page for organizations, plans and holidays.`
              : `Hi! I'm your ${assistantName}. I have access to your live HR data. Ask me about your leave balance, attendance, tickets, shifts, or anything HR related.`,
        },
      ]);
    }
  }, [isOpen]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setIsLoading(true);
    try {
      const res = await apiClient.post<{ reply: string }>("/chatbot/message", {
        message: trimmed,
        history: toChatHistory(messages),
      });
      const reply = (res as any)?.data?.reply ?? "Sorry, I could not get a response.";
      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
    } catch {
      // Keep the unanswered question out of the history sent with the next message
      setMessages((prev) => [
        ...prev.map((m, i) => (i === prev.length - 1 ? { ...m, local: true } : m)),
        { role: "bot", text: CHAT_ERROR_TEXT, local: true },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleToggle = () => {
    if (!hasInteracted) setHasInteracted(true);
    setIsOpen((prev) => !prev);
  };

  if (!user) return null;

  return (
    <div className={cn("fixed bottom-6 right-6 z-50 flex flex-col items-end", className)}>
      {/* Chat Panel */}
      {isOpen && (
        <Card
          className="mb-4 w-[calc(100vw-3rem)] max-w-96 shadow-2xl border border-gray-200 bg-white flex flex-col"
          style={{ height: "520px" }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 rounded-t-xl flex-shrink-0"
            style={{
              background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
            }}
          >
            <div className="flex items-center gap-2">
              <div className="relative">
                <Bot className="h-5 w-5 text-white" />
                <Sparkles className="h-2.5 w-2.5 text-yellow-300 absolute -top-1 -right-1 animate-pulse" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{assistantName}</p>
                {/* <Badge className="text-[10px] px-1.5 py-0 bg-white/20 text-white border-0">
                     by Gemini AI
                </Badge> */}
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="h-7 w-7 p-0 text-white hover:bg-white/20 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Messages */}
          <CardContent className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "flex",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]",
                    msg.role === "user"
                      ? "text-white rounded-br-sm"
                      : "bg-gray-100 text-gray-800 rounded-bl-sm"
                  )}
                  style={
                    msg.role === "user"
                      ? { backgroundColor: theme.primaryColor }
                      : undefined
                  }
                >
                  {msg.role === "user" ? (
                    msg.text
                  ) : (
                    <ChatReplyText
                      text={msg.text}
                      role={user?.role}
                      color={theme.primaryColor}
                    />
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
                  <span
                    className="h-1.5 w-1.5 rounded-full animate-bounce"
                    style={{ backgroundColor: theme.primaryColor, animationDelay: "0ms" }}
                  />
                  <span
                    className="h-1.5 w-1.5 rounded-full animate-bounce"
                    style={{ backgroundColor: theme.primaryColor, animationDelay: "150ms" }}
                  />
                  <span
                    className="h-1.5 w-1.5 rounded-full animate-bounce"
                    style={{ backgroundColor: theme.primaryColor, animationDelay: "300ms" }}
                  />
                </div>
              </div>
            )}

            {/* Starter suggestions – only on first greeting */}
            {messages.length === 1 && !isLoading && (
              <div className="space-y-1.5 pt-1">
                <p className="text-xs text-gray-400 font-medium px-1">Try asking:</p>
                {starters.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(q)}
                    className="w-full text-left text-xs px-3 py-2 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors text-gray-600"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </CardContent>

          {/* Input */}
          <div className="px-3 pb-3 pt-2 border-t border-gray-100 flex-shrink-0">
            <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2 border border-gray-200 focus-within:border-gray-400 transition-colors">
              <input
                ref={inputRef}
                type="text"
                maxLength={CHAT_MAX_LENGTH}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything HR related..."
                disabled={isLoading}
                className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400 text-gray-800 disabled:opacity-50"
              />
              <button
                onClick={() => sendMessage(input)}
                aria-label="Send message"
                disabled={!input.trim() || isLoading}
                className="h-7 w-7 rounded-lg flex items-center justify-center transition-all disabled:opacity-30 flex-shrink-0"
                style={{ backgroundColor: theme.primaryColor }}
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 text-white animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5 text-white" />
                )}
              </button>
            </div>
            <p
              className={cn("min-h-0 text-xs text-gray-500 px-1", input.length > CHAT_COUNTER_THRESHOLD && "pt-1")}
              aria-live="polite"
            >
              {input.length > CHAT_COUNTER_THRESHOLD && `${input.length}/${CHAT_MAX_LENGTH}`}
            </p>
          </div>
        </Card>
      )}

      {/* Floating Button */}
      <button
        onClick={handleToggle}
        aria-label={isOpen ? "Close assistant" : "Open assistant"}
        className={cn(
          "h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center relative overflow-hidden",
          !hasInteracted && "hover:animate-bounce"
        )}
        style={{
          background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
        }}
      >
        <div className="relative z-10">
          {isOpen ? (
            <X className="h-6 w-6 text-white transition-transform duration-300" />
          ) : (
            <div className="relative">
              <Bot className="h-6 w-6 text-white" />
              <Sparkles className="h-3 w-3 text-yellow-300 absolute -top-1 -right-1 animate-pulse" />
            </div>
          )}
        </div>
      </button>
    </div>
  );
};

export default VirtualHRAssistant;


