"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Ticket, Clock, CheckCircle, User } from "lucide-react";
import { ErrorState } from "@/components/ui/data-states";
import { apiClient } from "@/lib/api";
import type { TicketCounts } from "@/hooks/useTicketCounts";
import { TICKET_STATUS, CATEGORY_LABELS, type Ticket as TicketType } from "@/types/ticket.types";
import { PriorityBadge } from "@/components/StatusBadge";
import Link from "next/link";

const SHOWN = 3;

/** The newest open tickets, then those in progress. Kept out of the store, which holds the tickets page's list. */
async function fetchActiveTickets(): Promise<TicketType[]> {
  const load = async (status: TICKET_STATUS) =>
    (await apiClient.searchTickets({ status, page: 1, limit: SHOWN })).data?.items ?? [];
  const [open, inProgress] = await Promise.all([load(TICKET_STATUS.OPEN), load(TICKET_STATUS.IN_PROGRESS)]);
  return [...open, ...inProgress].slice(0, SHOWN);
}

const TicketManagement = ({ counts }: { counts: TicketCounts | null }) => {
  const [activeTickets, setActiveTickets] = useState<TicketType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setIsLoading(true);
    setFailed(false);
    fetchActiveTickets()
      .then(setActiveTickets)
      .catch(() => setFailed(true))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(load, [load]);

  const getCategoryBadge = (category: string) => {
    const label = CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] ?? category;
    return <Badge variant="outline">{label}</Badge>;
  };

  return (
    <div className="space-y-4">
      {/* Ticket Stats - Compact */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3 transition-all rounded-2xl">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <Ticket className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Total</p>
              <p className="text-lg font-bold text-gray-900">
                {counts?.total ?? "—"}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-3 transition-all rounded-2xl">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <CheckCircle className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Resolved</p>
              <p className="text-lg font-bold text-gray-900">
                {counts?.closed ?? "—"}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Active Tickets - Compact */}
      <Card className="transition-all rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Ticket className="w-4 h-4" />
            Active Tickets
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {isLoading ? (
            <div className="py-8 text-center text-muted-foreground">Loading…</div>
          ) : failed ? (
            <ErrorState title="Could not load tickets." onRetry={load} />
          ) : activeTickets.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground text-sm">No active tickets</div>
          ) : (
            <div className="space-y-2">
              {activeTickets.map((ticket) => (
                <div key={ticket.id} className="rounded-lg border p-3">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-medium text-sm text-gray-900">{ticket.title}</h4>
                    <PriorityBadge priority={ticket.priority} />
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    {getCategoryBadge(ticket.category)}
                    <span className="text-xs text-gray-500">#{ticket.id}</span>
                  </div>
                  {ticket.description && (
                    <p className="text-xs text-gray-600 mb-1 truncate">{ticket.description}</p>
                  )}
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {ticket.assigned_user?.name ?? "Unassigned"}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {ticket.created_at.slice(0, 10)}
                    </div>
                  </div>
                </div>
              ))}

              <div className="text-center pt-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/hr-manager/tickets">All tickets</Link>
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TicketManagement;
