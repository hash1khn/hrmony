"use client";

import React, { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Ticket, Clock, CheckCircle, AlertTriangle, User } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchTickets } from "@/store/slices/ticketsSlice";
import { TICKET_STATUS, TICKET_PRIORITY, CATEGORY_LABELS } from "@/types/ticket.types";

const TicketManagement = () => {
  const dispatch = useAppDispatch();
  const { tickets, pagination, isLoading } = useAppSelector((s) => s.tickets);

  useEffect(() => {
    dispatch(fetchTickets({ limit: 50 }));
  }, [dispatch]);

  // Derive stats from real data
  const openTickets = tickets.filter((t) => t.status === TICKET_STATUS.OPEN);
  const inProgressTickets = tickets.filter((t) => t.status === TICKET_STATUS.IN_PROGRESS);
  const resolvedTickets = tickets.filter((t) => t.status === TICKET_STATUS.CLOSED);
  const totalTickets = pagination.total;

  // Active tickets = open + in-progress, show up to 3
  const activeTickets = [...openTickets, ...inProgressTickets].slice(0, 3);

  const getPriorityBadge = (priority: TICKET_PRIORITY) => {
    switch (priority) {
      case TICKET_PRIORITY.HIGH:
      case TICKET_PRIORITY.URGENT:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent"><AlertTriangle className="w-3 h-3 mr-1" />High</Badge>;
      case TICKET_PRIORITY.MEDIUM:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-yellow-800 shadow-none hover:bg-transparent"><Clock className="w-3 h-3 mr-1" />Medium</Badge>;
      case TICKET_PRIORITY.LOW:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent"><CheckCircle className="w-3 h-3 mr-1" />Low</Badge>;
      default:
        return <Badge variant="secondary">{priority}</Badge>;
    }
  };

  const getCategoryBadge = (category: string) => {
    const label = CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] ?? category;
    const colorMap: Record<string, string> = {
      it_support: "bg-blue-100 text-blue-800",
      payroll: "bg-green-100 text-green-800",
      hr_inquiry: "bg-purple-100 text-purple-800",
      facilities: "bg-orange-100 text-orange-800",
      leave_request: "bg-teal-100 text-teal-800",
      attendance: "bg-indigo-100 text-indigo-800",
      benefits: "bg-pink-100 text-pink-800",
      other: "bg-gray-100 text-gray-800",
    };
    const cls = colorMap[category] ?? "bg-gray-100 text-gray-800";
    return <Badge className={`${cls} hover:${cls}`}>{label}</Badge>;
  };

  return (
    <div className="space-y-4">
      {/* Ticket Stats - Compact */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-3 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[hsl(var(--theme-primary))]/10 rounded-lg">
              <Ticket className="w-4 h-4 text-[hsl(var(--theme-primary))]" />
            </div>
            <div>
              <p className="text-xs text-gray-600">Total</p>
              <p className="text-lg font-bold text-gray-900">
                {isLoading ? "—" : totalTickets}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-3 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[hsl(var(--theme-primary))]/10 rounded-lg">
              <CheckCircle className="w-4 h-4 text-[hsl(var(--theme-primary))]" />
            </div>
            <div>
              {/* Label qualified because count is derived from the loaded batch (limit: 50), not a server aggregate */}
              <p className="text-xs text-gray-600">Resolved (shown)</p>
              <p className="text-lg font-bold text-gray-900">
                {isLoading ? "—" : resolvedTickets.length}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Active Tickets - Compact */}
      <Card className="frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Ticket className="w-4 h-4" />
            Active Tickets
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {isLoading ? (
            <div className="py-8 text-center text-gray-400">Loading…</div>
          ) : activeTickets.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-sm">No active tickets</div>
          ) : (
            <div className="space-y-2">
              {activeTickets.map((ticket) => (
                <div key={ticket.id} className="p-3 bg-[hsl(var(--theme-primary))]/5 border-l-4 border-l-[hsl(var(--theme-primary))] rounded-lg">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-medium text-sm text-gray-900">{ticket.title}</h4>
                    {getPriorityBadge(ticket.priority)}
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
                <Button variant="outline" size="sm" className="text-xs">
                  Manage All Tickets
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
