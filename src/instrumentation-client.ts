import { reportError } from "@/lib/error-reporting";

window.addEventListener("error", (event) => {
  if (event.error) reportError(event.error);
});
window.addEventListener("unhandledrejection", (event) => reportError(event.reason));
