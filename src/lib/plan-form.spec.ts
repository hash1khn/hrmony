import { describe, expect, it } from "vitest";
import { validatePlanForm, type PlanFormState } from "./plan-form";

const valid: PlanFormState = {
  name: "Pro", slug: "pro", description: "", currency: "USD", price_monthly: "10", price_yearly: "100",
  is_custom_pricing: false, trial_days: "14", cta_label: "", max_users: "50", max_jobs: "",
  max_resumes_per_month: "", max_chatbot_messages_per_month: "", highlights: "",
  is_featured: false, is_active: true, is_public: true, is_default: false,
};

describe("validatePlanForm", () => {
  it("accepts a valid plan; a blank limit means unlimited", () => {
    const result = validatePlanForm(valid);
    expect(result.errors).toEqual({});
    expect(result).toMatchObject({ monthly: 10, yearly: 100, limits: { max_users: 50, max_jobs: null } });
  });

  it("reports every wrong field at once", () => {
    const { errors } = validatePlanForm({
      ...valid, name: " ", slug: "Pro Plan", price_monthly: "", price_yearly: "-1", max_users: "0", max_jobs: "1.5",
      trial_days: "400", is_default: true, is_active: false,
    });
    expect(Object.keys(errors).sort()).toEqual(
      ["is_default", "max_jobs", "max_users", "name", "price_monthly", "price_yearly", "slug", "trial_days"],
    );
  });

  it("does not ask for prices with custom pricing", () => {
    expect(validatePlanForm({ ...valid, is_custom_pricing: true, price_monthly: "", price_yearly: "" }).errors).toEqual({});
  });
});
