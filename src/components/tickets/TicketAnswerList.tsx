"use client";

import React from 'react';
import { ListChecks } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { TicketAnswer } from '@/types/ticket.types';

interface TicketAnswerListProps {
  answers?: TicketAnswer[];
}

export default function TicketAnswerList({ answers }: TicketAnswerListProps) {
  if (!answers || answers.length === 0) return null;
  return (
    <div className="space-y-2 pt-4 border-t">
      <Label className="text-sm text-foreground/70 flex items-center gap-1">
        <ListChecks className="w-4 h-4" />
        Additional details
      </Label>
      <dl className="space-y-3">
        {answers.map((a) => (
          <div key={a.id}>
            <dt className="text-sm font-medium">{a.question_label}</dt>
            <dd className="text-sm mt-1 whitespace-pre-wrap text-foreground/80">{a.answer}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
