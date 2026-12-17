export function serverApiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "") ||
    process.env.BACKEND_URL?.trim().replace(/\/$/, "") ||
    "http://127.0.0.1:8080"
  );
}
