"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiClient } from "@/lib/api";
import type { TicketAnswerInput, TicketQuestion } from "@/types/ticket.types";

export type TicketQuestionStatus = "idle" | "loading" | "ready" | "failed";

export function useTicketQuestionAnswers(category: string | null) {
  const [loaded, setLoaded] = useState<{ category: string; items: TicketQuestion[]; failed: boolean } | null>(null);
  const [values, setValues] = useState<Record<number, string>>({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (category === null) {
      setLoaded(null);
      return;
    }
    let current = true;
    apiClient
      .getTicketQuestions(category)
      .then((res) => {
        if (current) setLoaded({ category, items: res.data ?? [], failed: false });
      })
      .catch(() => {
        if (current) setLoaded({ category, items: [], failed: true });
      });
    return () => {
      current = false;
    };
  }, [category, version]);

  const match = category !== null && loaded?.category === category ? loaded : null;
  const questions = useMemo(() => match?.items ?? [], [match]);
  let status: TicketQuestionStatus = "idle";
  if (category !== null) status = !match ? "loading" : match.failed ? "failed" : "ready";

  const [valuesFor, setValuesFor] = useState(category);
  if (valuesFor !== category) {
    setValuesFor(category);
    setValues({});
  }

  const setValue = useCallback(
    (id: number, value: string) => setValues((current) => ({ ...current, [id]: value })),
    []
  );

  const reload = useCallback(() => {
    setLoaded(null);
    setVersion((v) => v + 1);
  }, []);

  const missingRequired = questions.find((q) => q.is_required && !(values[q.id] ?? "").trim());

  const answers: TicketAnswerInput[] = questions
    .map((q) => ({ question_id: q.id, answer: (values[q.id] ?? "").trim() }))
    .filter((a) => a.answer);

  return { questions, status, values, setValue, missingRequired, answers, reload };
}
