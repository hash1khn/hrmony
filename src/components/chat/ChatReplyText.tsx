"use client";

import Link from "next/link";
import { splitChatReply } from "@/lib/chatReplyLinks";
import { UserRole } from "@/types/auth.types";

interface ChatReplyTextProps {
  text: string;
  role: UserRole | undefined;
  color: string;
}

export function ChatReplyText({ text, role, color }: ChatReplyTextProps) {
  return (
    <>
      {splitChatReply(text, role).map((seg, i) =>
        seg.href ? (
          <Link
            key={i}
            href={seg.href}
            className="underline font-medium"
            style={{ color }}
          >
            {seg.text}
          </Link>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </>
  );
}
