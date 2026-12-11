"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { TicketQuestionStatus } from '@/hooks/useTicketQuestions';
import { TICKET_QUESTION_LIMITS, TICKET_QUESTION_TYPE, TicketQuestion } from '@/types/ticket.types';

const NO_ANSWER = '__none__';

interface TicketQuestionFieldsProps {
  questions: TicketQuestion[];
  values: Record<number, string>;
  onChange: (id: number, value: string) => void;
  status: TicketQuestionStatus;
  onRetry: () => void;
}

export default function TicketQuestionFields({ questions, values, onChange, status, onRetry }: TicketQuestionFieldsProps) {
  if (status === 'loading') {
    return <p role="status" className="text-sm text-muted-foreground">Loading questions...</p>;
  }
  if (status === 'failed') {
    return (
      <div role="alert" className="flex items-center justify-between gap-2 text-sm text-destructive">
        <p>Could not load the questions for this category.</p>
        <Button type="button" size="sm" variant="outline" onClick={onRetry}>Retry</Button>
      </div>
    );
  }
  if (questions.length === 0) return null;
  return (
    <div className="space-y-4">
      {questions.map((q) => {
        const id = `ticket-question-${q.id}`;
        return (
          <div key={q.id} className="space-y-2">
            <Label htmlFor={id}>{q.label}{q.is_required ? ' *' : ''}</Label>
            {q.answer_type === TICKET_QUESTION_TYPE.SELECT ? (
              <Select value={values[q.id] || (q.is_required ? '' : NO_ANSWER)} onValueChange={(v) => onChange(q.id, v === NO_ANSWER ? '' : v)}>
                <SelectTrigger id={id} aria-required={q.is_required}><SelectValue placeholder="Select an option" /></SelectTrigger>
                <SelectContent>
                  {!q.is_required && <SelectItem value={NO_ANSWER}>No answer</SelectItem>}
                  {q.options.map((option) => (
                    <SelectItem key={option} value={option}>{option}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                id={id}
                aria-required={q.is_required}
                value={values[q.id] ?? ''}
                maxLength={TICKET_QUESTION_LIMITS.ANSWER_LENGTH}
                onChange={(e) => onChange(q.id, e.target.value)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
