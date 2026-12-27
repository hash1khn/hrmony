import type { ErrorEvent } from "@sentry/browser";
import { expect, it } from "vitest";
import { routeOf, withoutPersonalData } from "./error-reporting";

it.each([
  ["/admin/employees/540", "/admin/employees/:id"],
  ["/jobs/3f2a-11/apply", "/jobs/:id/apply"],
  ["/employee/payroll", "/employee/payroll"],
])("reports %s as %s", (path, route) => {
  expect(routeOf(path)).toBe(route);
});

it("sends no personal data", () => {
  const event = {
    type: undefined,
    request: { url: "https://x/?token=secret" },
    user: { email: "secret" },
    breadcrumbs: [{ message: "secret" }],
    extra: { salary: "secret" },
    tags: { where: "/employee/payroll" },
    exception: { values: [{ type: "Error", value: "No record for sara@acme.pk, 35202-1234567-1" }] },
  } as ErrorEvent;
  const sent = withoutPersonalData(event);
  expect(JSON.stringify(sent)).not.toContain("secret");
  expect(sent.exception?.values?.[0].value).toBe("No record for [email], [number]");
  expect(sent.tags).toEqual({ where: "/employee/payroll" });
});
