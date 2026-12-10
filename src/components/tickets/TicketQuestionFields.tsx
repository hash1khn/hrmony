"use client";

import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TICKET_QUESTION_TYPE, TicketQuestion } from '@/types/ticket.types';

interface TicketQuestionFieldsProps {
  questions: TicketQuestion[];
  values: Record<number, string>;
  onChange: (id: number, value: string) => void;
}

export default function TicketQuestionFields({ questions, values, onChange }: TicketQuestionFieldsProps) {
  if (questions.length === 0) return null;
  return (
    <div className="space-y-4">
      {questions.map((q) => {
        const id = `ticket-question-${q.id}`;
        return (
          <div key={q.id} className="space-y-2">
            <Label htmlFor={id}>{q.label}{q.is_required ? ' *' : ''}</Label>
            {q.answer_type === TICKET_QUESTION_TYPE.SELECT ? (
              <Select value={values[q.id] ?? ''} onValueChange={(v) => onChange(q.id, v)}>
                <SelectTrigger id={id} aria-required={q.is_required}><SelectValue placeholder="Select an option" /></SelectTrigger>
                <SelectContent>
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
                maxLength={1000}
                onChange={(e) => onChange(q.id, e.target.value)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
