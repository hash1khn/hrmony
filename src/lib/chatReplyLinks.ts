import { UserRole } from "../types/auth.types";

export interface ChatReplySegment {
  text: string;
  href?: string;
}

const ROLE_PREFIX: Record<UserRole, string> = {
  [UserRole.EMPLOYEE]: "employee",
  [UserRole.HR_MANAGER]: "hr-manager",
  [UserRole.ADMIN]: "admin",
  [UserRole.SUPER_ADMIN]: "superadmin",
};

const PATH_RE =
  /(?<![\w/])\/(?:employee|hr-manager|admin|superadmin)(?:\/[a-z0-9-]+)*(?:\?tab=[a-z]+)?(?![\w/])/g;

export function splitChatReply(
  text: string,
  role: UserRole | undefined
): ChatReplySegment[] {
  const prefix = role ? ROLE_PREFIX[role] : undefined;
  const out: ChatReplySegment[] = [];
  let last = 0;
  for (const m of text.matchAll(PATH_RE)) {
    if (m[0].split(/[/?]/)[1] !== prefix) continue;
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[0], href: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out.length ? out : [{ text }];
}
