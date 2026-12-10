"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiClient } from "@/lib/api";
import type { TicketAnswerInput, TicketQuestion } from "@/types/ticket.types";

export function useTicketQuestionAnswers(category: string | null) {
  const [loaded, setLoaded] = useState<{ category: string; items: TicketQuestion[] } | null>(null);
  const [values, setValues] = useState<Record<number, string>>({});
  const [version, setVersion] = useState(0);
  const latest = useRef(0);

  useEffect(() => {
    const request = ++latest.current;
    if (category === null) return;
    apiClient
      .getTicketQuestions(category)
      .then((res) => {
        if (request === latest.current) setLoaded({ category, items: res.data ?? [] });
      })
      .catch(() => {
        if (request === latest.current) setLoaded({ category, items: [] });
      });
  }, [category, version]);

  const questions = useMemo(
    () => (category !== null && loaded?.category === category ? loaded.items : []),
    [loaded, category]
  );
  const [valuesFor, setValuesFor] = useState(category);
  if (valuesFor !== category) {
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

  return { questions, values, setValue, missingRequired, answers, reset, reload };
}
