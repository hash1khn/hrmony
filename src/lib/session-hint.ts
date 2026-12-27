const SESSION_HINT_KEY = "hrmony_signed_in";

const PUBLIC_PATHS = new Set(["/", "/pricing", "/login", "/signup", "/forgot-password", "/reset-password"]);

export function rememberSession(signedIn: boolean): void {
  try {
    if (signedIn) {
      window.localStorage.setItem(SESSION_HINT_KEY, "1");
    } else {
      window.localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    return;
  }
}

export function shouldRestoreSession(pathname: string): boolean {
  if (!PUBLIC_PATHS.has(pathname)) return true;
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === "1";
  } catch {
    return false;
  }
}
