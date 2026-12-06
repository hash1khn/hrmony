export type AiFeature = "resume_screening" | "chatbot";

export interface AiFeatureUsage {
  feature: AiFeature;
  used: number;
  limit: number | null;
  remaining: number | null;
}

export interface AiUsage {
  period_start: string;
  resets_at: string;
  features: AiFeatureUsage[];
}
