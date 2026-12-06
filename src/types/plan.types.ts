/** Shape returned by the public, unauthenticated GET /plans/public. */
export interface PublicPlan {
  id: number;
  name: string;
  slug: string | null;
  description: string | null;
  price_monthly: number | null;
  price_yearly: number | null;
  currency: string;
  is_custom_pricing: boolean;
  is_featured: boolean;
  cta_label: string | null;
  trial_days: number;
  highlights: string[];
  /** null = unlimited */
  max_users: number | null;
  max_jobs: number | null;
  max_resumes_per_month: number | null;
}

/** Full plan as seen by the superadmin. */
export interface Plan extends PublicPlan {
  max_chatbot_messages_per_month: number | null;
  is_active: boolean;
  is_public: boolean;
  is_default: boolean;
  sort_order: number;
  subscriber_count?: number;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface CreatePlanDto {
  name: string;
  slug: string;
  description?: string;
  price_monthly?: number;
  price_yearly?: number;
  currency?: string;
  is_custom_pricing?: boolean;
  is_featured?: boolean;
  is_active?: boolean;
  is_public?: boolean;
  is_default?: boolean;
  sort_order?: number;
  cta_label?: string;
  trial_days?: number;
  highlights?: string[];
  /** null = unlimited */
  max_users?: number | null;
  max_jobs?: number | null;
  max_resumes_per_month?: number | null;
  max_chatbot_messages_per_month?: number | null;
}

export type UpdatePlanDto = Partial<CreatePlanDto>;

export interface PlanPaginatedResponse {
  items: Plan[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
