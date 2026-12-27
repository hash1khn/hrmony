import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PageHeader } from "./page-header";

const render = (props: Parameters<typeof PageHeader>[0]) =>
  renderToStaticMarkup(createElement(PageHeader, props));

describe("PageHeader", () => {
  it("renders only an h1 when given a title", () => {
    const html = render({ title: "Payroll" });
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("Payroll");
    expect(html).not.toContain("<p");
  });

  it("renders the description after the h1", () => {
    const html = render({ title: "Payroll", description: "Manage pay" });
    expect(html.indexOf("<p")).toBeGreaterThan(html.indexOf("</h1>"));
    expect(html).toContain("Manage pay");
  });

  it("renders actions after the text block in a wrapping container", () => {
    const html = render({ title: "Payroll", actions: createElement("button", null, "Go") });
    expect(html.indexOf("<button")).toBeGreaterThan(html.indexOf("</h1>"));
    expect(html).toContain("flex-wrap");
  });

  it("omits the actions container when no actions are given", () => {
    expect(render({ title: "Payroll" })).not.toContain("flex-wrap");
  });

  it("stacks on phones and goes side by side from sm", () => {
    const html = render({ title: "Payroll" });
    expect(html).toContain("flex-col");
    expect(html).toContain("sm:flex-row");
  });

  it("appends className on the root", () => {
    expect(render({ title: "Payroll", className: "extra-box" })).toMatch(/^<div class="[^"]*extra-box"/);
  });
});
