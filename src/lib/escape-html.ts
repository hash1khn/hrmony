const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Makes text safe to place inside an HTML string, as element text or a quoted attribute. */
export const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, (char) => ENTITIES[char]);
