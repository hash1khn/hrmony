export const MAIN_CONTENT_ID = "main-content";

export function SkipLink({ href = "#main" }: { href?: string }) {
  return (
    <a
      href={href}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0e1a20] focus:px-5 focus:py-3 focus:font-bold focus:text-white focus:shadow-lg"
    >
      Skip to content
    </a>
  );
}
