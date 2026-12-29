"use client";

import React, { useState, useEffect, useRef } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { Bot, Send, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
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
const CHAT_ERROR_TEXT = "Could not get a reply. Please try again.";

const VirtualHRAssistant: React.FC<VirtualHRAssistantProps> = ({ className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [failedQuestion, setFailedQuestion] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { user } = useAuth();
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
    setFailedQuestion(null);
  }, [currentUserId]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, isLoading]);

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
    setFailedQuestion(null);
    setIsLoading(true);
    inputRef.current?.focus();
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
      setFailedQuestion(trimmed);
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

  if (!user) return null;

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setIsOpen} modal={false}>
      <DialogPrimitive.Trigger asChild>
        <Button
          size="icon"
          aria-label={isOpen ? "Close assistant" : "Open assistant"}
          className={cn("fixed bottom-6 right-6 z-header h-14 w-14 rounded-full shadow-lg [&_svg]:size-6", className)}
        >
          {isOpen ? <X aria-hidden="true" /> : <Bot aria-hidden="true" />}
        </Button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          // The page stays usable next to the panel, so clicking it must not close the conversation.
          onInteractOutside={(e) => e.preventDefault()}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className="fixed inset-0 z-overlay flex flex-col bg-background outline-none sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(520px,calc(100dvh-7.5rem))] sm:w-96 sm:rounded-lg sm:border sm:shadow-lg"
        >
          <div className="flex shrink-0 items-center justify-between gap-2 bg-primary px-4 py-3 text-primary-foreground sm:rounded-t-lg">
            <DialogPrimitive.Title className="flex items-center gap-2 text-sm font-semibold">
              <Bot className="h-5 w-5" aria-hidden="true" />
              {assistantName}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="Close chat"
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-primary-foreground/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground sm:h-8 sm:w-8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <div role="log" aria-label="Conversation" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-relaxed [overflow-wrap:anywhere]",
                    msg.role === "user"
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm bg-muted text-foreground"
                  )}
                >
                  {msg.role === "user" ? msg.text : <ChatReplyText text={msg.text} role={user.role} />}
                </div>
              </div>
            ))}

            {isLoading && (
              <p className="flex w-fit items-center gap-2 rounded-2xl rounded-bl-sm bg-muted px-3 py-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                Looking that up…
              </p>
            )}

            {failedQuestion && !isLoading && (
              <Button variant="outline" size="sm" onClick={() => sendMessage(failedQuestion)}>
                Ask again
              </Button>
            )}

            {/* Only under the greeting */}
            {messages.length === 1 && !isLoading && (
              <div className="space-y-1.5 pt-1">
                <p className="px-1 text-xs font-medium text-muted-foreground">Try asking:</p>
                {starters.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="min-h-11 w-full rounded-xl border px-3 py-2 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-0"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="shrink-0 border-t p-3">
            <div className="flex items-center gap-2">
              <Input
                ref={inputRef}
                aria-label="Your question"
                maxLength={CHAT_MAX_LENGTH}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask an HR question"
              />
              <Button
                size="icon"
                className="shrink-0"
                onClick={() => sendMessage(input)}
                aria-label="Send message"
                disabled={!input.trim() || isLoading}
              >
                <Send aria-hidden="true" />
              </Button>
            </div>
            <p
              className={cn("px-1 text-xs text-muted-foreground", input.length > CHAT_COUNTER_THRESHOLD && "pt-1")}
              aria-live="polite"
            >
              {input.length > CHAT_COUNTER_THRESHOLD && `${input.length}/${CHAT_MAX_LENGTH}`}
            </p>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default VirtualHRAssistant;
