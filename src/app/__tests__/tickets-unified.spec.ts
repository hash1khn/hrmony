import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (rel: string) =>
  readFileSync(path.resolve(process.cwd(), rel), "utf8");

const isReExport = (src: string) =>
  src.trim() ===
  '"use client";\n\nexport { default } from "../../hr-manager/tickets/page";';

const isSharedPage = (src: string) =>
  src.includes("function TicketsPage") &&
  src.includes("Total tickets") &&
  src.includes("handleViewTicket(ticket)") &&
  !src.includes("useAuth") &&
  !src.includes("rounded-full px-5");

describe("tickets page unification", () => {
  it("admin tickets page is a one-line re-export of the shared page", () => {
    expect(isReExport(read("src/app/admin/tickets/page.tsx"))).toBe(true);
  });

  it("shared page holds the admin behaviour without useAuth or pill tabs", () => {
    expect(isSharedPage(read("src/app/hr-manager/tickets/page.tsx"))).toBe(
      true,
    );
  });

  it("control: predicates reject content without the markers", () => {
    expect(isReExport("export default function X() {}")).toBe(false);
    expect(isSharedPage("export default function X() {}")).toBe(false);
  });
});
