"use client";

import Link from "next/link";
import { splitChatReply } from "@/lib/chatReplyLinks";
import { UserRole } from "@/types/auth.types";

interface ChatReplyTextProps {
  text: string;
  role: UserRole | undefined;
}

/** The assistant writes simple markdown: show **bold** as bold and "* item" as a bullet. */
function formatText(text: string) {
  return text
    .replace(/^(\s*)[*-] /gm, "$1• ")
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part.replace(/\*\*/g, "")));
}

export function ChatReplyText({ text, role }: ChatReplyTextProps) {
  return (
    <>
      {splitChatReply(text, role).map((seg, i) =>
        seg.href ? (
          <Link
            key={i}
            href={seg.href}
            className="font-medium text-primary underline"
          >
            {seg.text}
          </Link>
        ) : (
          <span key={i}>{formatText(seg.text)}</span>
        )
      )}
    </>
  );
}
