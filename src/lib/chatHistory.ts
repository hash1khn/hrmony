export interface ChatMessage {
  role: "user" | "bot";
  text: string;
  /** Shown to the user but not part of the conversation: the greeting, or an exchange that failed. */
  local?: boolean;
}

export interface ChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}

/** The API keeps only the last 6 turns and rejects a turn longer than 2000 characters. */
const HISTORY_LIMIT = 6;
const HISTORY_ITEM_MAX_LENGTH = 2000;

export function toChatHistory(messages: ChatMessage[]): ChatHistoryItem[] {
  return messages
    .filter((m) => !m.local)
    .slice(-HISTORY_LIMIT)
    .map((m) => ({
      role: m.role === "bot" ? "assistant" : "user",
      content: m.text.slice(0, HISTORY_ITEM_MAX_LENGTH),
    }));
}
