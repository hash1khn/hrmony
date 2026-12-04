import { apiClient } from "@/lib/api";

/**
 * Asks the Next server to refresh the cached landing and pricing pages.
 * Returns false when it could not, so the caller can tell the superadmin the
 * public page may take up to an hour to update.
 *
 * The session cookies reach /api/revalidate-plans when the browser talks to
 * the API through the same-origin proxy, or when the backend sets
 * COOKIE_DOMAIN to the parent domain (e.g. .hrmony.pk).
 */
export async function revalidatePlanPages(): Promise<boolean> {
  const send = () =>
    fetch("/api/revalidate-plans", {
      method: "POST",
      credentials: "same-origin",
    });

  try {
    let res = await send();
    // Access cookie expired: renew it once and retry
    if (res.status === 401 && (await apiClient.refreshSession())) {
      res = await send();
    }
    return res.ok;
  } catch {
    return false;
  }
}
