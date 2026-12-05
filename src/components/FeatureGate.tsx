"use client";

import React from "react";
import { useFeature } from "@/lib/features";
import type { FeatureKey } from "@/types/auth.types";

export default function FeatureGate({
  feature,
  children,
}: {
  feature: FeatureKey;
  children: React.ReactNode;
}) {
  return useFeature(feature) ? <>{children}</> : null;
}
