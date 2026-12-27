import { describe, expect, it } from "vitest";
import { toChatHistory, type ChatMessage } from "./chatHistory";

describe("toChatHistory", () => {
  it("maps bot replies to the assistant role and leaves out the greeting and failed exchanges", () => {
    const messages: ChatMessage[] = [
      { role: "bot", text: "Hi!", local: true },
      { role: "user", text: "First" },
      { role: "bot", text: "Answer" },
      { role: "user", text: "Lost", local: true },
      { role: "bot", text: "Could not get a reply.", local: true },
    ];
    expect(toChatHistory(messages)).toEqual([
      { role: "user", content: "First" },
      { role: "assistant", content: "Answer" },
    ]);
  });

  it("keeps the last 6 turns and cuts each to the length the API accepts", () => {
    const messages: ChatMessage[] = Array.from({ length: 8 }, (_, i) => ({ role: "user", text: `${i}`.repeat(3000) }));
    const history = toChatHistory(messages);
    expect(history).toHaveLength(6);
    expect(history[0].content).toBe("2".repeat(2000));
  });
});
