/**
 * Asks the Next server to refresh the cached landing and pricing pages.
 * Returns false when it could not, so the caller can tell the superadmin the
 * public page may take up to an hour to update.
 */
export async function revalidatePlanPages(): Promise<boolean> {
  try {
    const token = localStorage.getItem("auth_token");
    if (!token) return false;
    const res = await fetch("/api/revalidate-plans", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.ok;
  } catch {
    return false;
  }
}
