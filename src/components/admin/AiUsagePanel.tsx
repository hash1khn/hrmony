"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { apiClient } from "@/lib/api";
import type { AiFeature, AiUsage } from "@/types/ai-usage.types";

const FEATURE_LABELS: Record<AiFeature, string> = {
  resume_screening: "AI resume screening",
  chatbot: "AI assistant messages",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatDate = (value: string) => {
  const [year, month, day] = value.split("-");
  const name = MONTHS[Number(month) - 1];
  if (!year || !name || !day) return value;
  return `${Number(day)} ${name} ${year}`;
};

export default function AiUsagePanel() {
  const [usage, setUsage] = useState<AiUsage | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const response = await apiClient.get<AiUsage>("/ai-usage");
      if (!response.data) throw new Error("Empty response");
      setUsage(response.data);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <Card className="glass rounded-3xl p-8 border-0" data-testid="ai-usage-panel">
      <h3 className="text-xl font-semibold mb-6">AI Usage</h3>
      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      ) : failed || !usage ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Could not load AI usage.</p>
          <Button className="rounded-full" onClick={load}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {usage.features.map((item) => {
            const label = FEATURE_LABELS[item.feature] ?? item.feature;
            return (
              <div key={item.feature} className="space-y-2" data-testid={`ai-usage-${item.feature}`}>
                <p className="font-medium">{label}</p>
                {item.limit === null ? (
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{item.used} used</span>
                    <span>Unlimited</span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>
                        {item.used} of {item.limit} used
                      </span>
                      <span>{item.remaining} remaining</span>
                    </div>
                    <Progress
                      value={item.limit > 0 ? Math.min(100, Math.round((item.used / item.limit) * 100)) : 100}
                      aria-label={`${label} usage`}
                    />
                  </>
                )}
              </div>
            );
          })}
          <p className="text-sm text-muted-foreground">Resets on {formatDate(usage.resets_at)}</p>
        </div>
      )}
    </Card>
  );
}
