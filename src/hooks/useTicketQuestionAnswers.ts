"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiClient } from "@/lib/api";
import type { TicketAnswerInput, TicketQuestion } from "@/types/ticket.types";

export function useTicketQuestionAnswers(category: string) {
  const [loaded, setLoaded] = useState<{ category: string; items: TicketQuestion[] } | null>(null);
  const [values, setValues] = useState<Record<number, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [version, setVersion] = useState(0);
  const latest = useRef(0);

  useEffect(() => {
    const request = ++latest.current;
    setIsLoading(true);
    apiClient
      .getTicketQuestions(category)
      .then((res) => {
        if (request === latest.current) setLoaded({ category, items: res.data ?? [] });
      })
      .catch(() => {
        if (request === latest.current) setLoaded({ category, items: [] });
      })
      .finally(() => {
        if (request === latest.current) setIsLoading(false);
      });
  }, [category, version]);

  const questions = useMemo(
    () => (loaded?.category === category ? loaded.items : []),
    [loaded, category]
  );
  const [typedFor, setValuesFor] = useState(category);
  if (typedFor !== category) {
    setValuesFor(category);
    setValues({});
  }

  const setValue = useCallback(
    (id: number, value: string) => setValues((current) => ({ ...current, [id]: value })),
    []
  );

  const reset = useCallback(() => setValues({}), []);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  const missingRequired = questions.find((q) => q.is_required && !(values[q.id] ?? "").trim());

  const answers: TicketAnswerInput[] = questions
    .map((q) => ({ question_id: q.id, answer: (values[q.id] ?? "").trim() }))
    .filter((a) => a.answer);

  return { questions, isLoading, values, setValue, missingRequired, answers, reset, reload };
}
