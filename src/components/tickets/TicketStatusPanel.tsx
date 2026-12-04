"use client";

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, History, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  STATUS_LABELS,
  STATUS_TRANSITIONS,
  TICKET_STATUS,
  Ticket,
} from '@/types/ticket.types';

interface TicketStatusPanelProps {
  ticket: Ticket;
  /** HR/Admin can change status; employees only see the history. */
  canChange?: boolean;
  /** Change to open / in progress; resolves to true on success (clears the note). */
  onChangeStatus?: (status: TICKET_STATUS, note: string) => Promise<boolean>;
  /** Closing goes through the resolution dialog so a resolution is always captured. */
  onRequestClose?: () => void;
}

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

function transitionButton(from: TICKET_STATUS, to: TICKET_STATUS) {
  if (to === TICKET_STATUS.IN_PROGRESS) return { label: 'Start Progress', Icon: Clock };
  if (to === TICKET_STATUS.CLOSED) return { label: 'Close with Resolution…', Icon: CheckCircle2 };
  if (from === TICKET_STATUS.CLOSED) return { label: 'Reopen', Icon: RotateCcw };
  return { label: 'Move Back to Open', Icon: RotateCcw };
}

export default function TicketStatusPanel({
  ticket,
  canChange = false,
  onChangeStatus,
  onRequestClose,
}: TicketStatusPanelProps) {
  const [note, setNote] = useState('');
  const [pending, setPending] = useState<TICKET_STATUS | null>(null);
  const history = ticket.status_history ?? [];
  const transitions = STATUS_TRANSITIONS[ticket.status] ?? [];

  const handleClick = async (to: TICKET_STATUS) => {
    if (to === TICKET_STATUS.CLOSED) {
      onRequestClose?.();
      return;
    }
    if (!onChangeStatus) return;
    setPending(to);
    const ok = await onChangeStatus(to, note);
    setPending(null);
    if (ok) setNote('');
  };

  return (
    <div className="space-y-4 pt-4 border-t">
      {canChange && transitions.length > 0 && (
        <div className="space-y-2">
          <Label className="text-sm text-foreground/70">Change Status</Label>
          <Input
            placeholder="Note for the history (optional)"
            value={note}
            maxLength={500}
            onChange={(e) => setNote(e.target.value)}
            disabled={pending !== null}
          />
          <div className="flex flex-wrap gap-2">
            {transitions.map((to) => {
              const { label, Icon } = transitionButton(ticket.status, to);
              return (
                <Button
                  key={to}
                  size="sm"
                  variant={to === TICKET_STATUS.CLOSED ? 'default' : 'outline'}
                  disabled={pending !== null}
                  onClick={() => handleClick(to)}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {pending === to ? 'Updating…' : label}
                </Button>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label className="text-sm text-foreground/70 flex items-center gap-1">
          <History className="w-4 h-4" />
          Status History
        </Label>
        <ol className="space-y-3 border-l pl-4">
          <li className="relative">
            <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-foreground/30" />
            <p className="text-sm font-medium">Created as {STATUS_LABELS[TICKET_STATUS.OPEN]}</p>
            <p className="text-xs text-foreground/50">{formatDateTime(ticket.created_at)}</p>
          </li>
          {history.map((h) => (
            <li key={h.id} className="relative">
              <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
              <p className="text-sm font-medium flex items-center gap-1">
                {h.from_status ? STATUS_LABELS[h.from_status] : '—'}
                <ArrowRight className="w-3 h-3" />
                {STATUS_LABELS[h.to_status]}
              </p>
              <p className="text-xs text-foreground/50">
                {formatDateTime(h.created_at)}
                {h.changed_by_name ? ` · ${h.changed_by_name}` : ''}
              </p>
              {h.note && (
                <p className="text-sm mt-1 whitespace-pre-wrap text-foreground/80">{h.note}</p>
              )}
            </li>
          ))}
        </ol>
        {history.length === 0 && ticket.status !== TICKET_STATUS.OPEN && (
          <p className="text-xs text-foreground/50">
            Changes made before status history was added are not shown.
          </p>
        )}
      </div>
    </div>
  );
}
