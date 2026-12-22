import type { ErrorEvent } from "@sentry/browser";

const DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;
const EMAIL = /[^\s@"'<>(),;:]+@[^\s@"'<>(),;:]+/g;
const LONG_NUMBER = /\d(?:[\s-]?\d){4,}/g;

const maskText = (text = "") => text.replace(EMAIL, "[email]").replace(LONG_NUMBER, "[number]");

/** "/admin/employees/540" becomes "/admin/employees/:id". */
export const routeOf = (pathname: string) => pathname.replace(/\/[^/]*\d[^/]*/g, "/:id");

/** Sends the error type, code location, page and a masked message, never who or what was on screen. */
export function withoutPersonalData(event: ErrorEvent): ErrorEvent {
  return {
    type: undefined,
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: event.platform,
    level: event.level,
    environment: event.environment,
    sdk: event.sdk,
    tags: event.tags,
    exception: event.exception && {
      values: event.exception.values?.map(({ type, value, stacktrace }) => ({ type, value: maskText(value), stacktrace })),
    },
  };
}

let client: Promise<typeof import("@sentry/browser")> | undefined;

function loadClient() {
  client ??= import("@sentry/browser").then((Sentry) => {
    Sentry.init({
      dsn: DSN,
      environment: process.env.NODE_ENV,
      maxBreadcrumbs: 0,
      defaultIntegrations: false,
      integrations: [Sentry.linkedErrorsIntegration(), Sentry.dedupeIntegration()],
      beforeSend: withoutPersonalData,
    });
    return Sentry;
  });
  return client;
}

/** Does nothing, and downloads nothing, unless NEXT_PUBLIC_SENTRY_DSN is set. */
export function reportError(error: unknown): void {
  if (!DSN) return;
  const where = routeOf(window.location.pathname);
  loadClient()
    .then((Sentry) => Sentry.captureException(error, { tags: { where } }))
    .catch(() => undefined); // blocked by an ad blocker or offline
}
