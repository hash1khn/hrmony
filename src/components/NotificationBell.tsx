"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Bell, CalendarDays, CheckCheck, Ticket, Megaphone, X, Loader2, Wallet } from "lucide-react";

import { ErrorState } from "@/components/ui/data-states";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
} from "@/store/slices/notificationsSlice";
import { useAuth } from "@/hooks/useAuth";
import { resolveNotificationLink } from "@/lib/notification-link";
import { NOTIFICATION_SOURCE_KIND } from "@/types/notification.types";
import type { Notification } from "@/types/notification.types";

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function NotifIcon({ kind }: { kind?: string | null }) {
  const icons: Record<string, typeof Megaphone> = {
    [NOTIFICATION_SOURCE_KIND.TICKET]: Ticket,
    [NOTIFICATION_SOURCE_KIND.LEAVE]: CalendarDays,
    [NOTIFICATION_SOURCE_KIND.PAYROLL_RUN]: Wallet,
  };
  const Icon = icons[kind ?? ""] ?? Megaphone;
  return (
    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
      <Icon className="w-4 h-4 text-primary" />
    </div>
  );
}

// ─── main component ──────────────────────────────────────────────────────────

interface NotificationBellProps {
  /** Extra classes for the outer wrapper (e.g. for sizing) */
  className?: string;
  buttonClassName?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function NotificationBell({ className = "", buttonClassName = "", open: controlledOpen, onOpenChange }: NotificationBellProps) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const role = useAuth().user?.role;

  const { items, unreadCount, isLoading, error } = useAppSelector((s) => s.notifications);
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? (controlledOpen as boolean) : internalOpen;
  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const [markingAll, setMarkingAll] = useState(false);

  // Initial fetch of unread count + poll every 60s
  useEffect(() => {
    dispatch(fetchUnreadCount());
    const interval = setInterval(() => dispatch(fetchUnreadCount()), 60_000);
    return () => clearInterval(interval);
  }, [dispatch]);

  // Refetch on window focus
  useEffect(() => {
    const onFocus = () => dispatch(fetchUnreadCount());
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [dispatch]);

  // Load list when panel opens
  useEffect(() => {
    if (open) {
      dispatch(fetchNotifications({ limit: 20 }));
    }
  }, [open, dispatch]);

  const handleClick = useCallback(
    async (notif: Notification) => {
      if (!notif.read_at) {
        await dispatch(markNotificationRead(notif.id));
      }
      setOpen(false);
      router.push(resolveNotificationLink(notif, role ?? ""));
    },
    [dispatch, router, role],
  );

  const handleMarkAll = useCallback(async () => {
    setMarkingAll(true);
    await dispatch(markAllNotificationsRead());
    setMarkingAll(false);
  }, [dispatch]);

  const hasUnread = unreadCount > 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={`relative ${className}`}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={buttonClassName}
            aria-label={hasUnread ? `Notifications, ${unreadCount} unread` : "Notifications"}
          >
            <Bell aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        {hasUnread && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold leading-none text-primary-foreground"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </div>

      <PopoverContent align="end" sideOffset={8} aria-label="Notifications" className="w-[360px] max-w-[calc(100vw-1rem)] overflow-hidden p-0">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" />
                <span className="font-semibold text-foreground text-sm">Notifications</span>
                {hasUnread && (
                  <span className="text-xs bg-primary/10 text-primary font-semibold px-1.5 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {hasUnread && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleMarkAll}
                    disabled={markingAll}
                    className="text-xs text-primary h-7 px-2 gap-1"
                  >
                    {markingAll ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <CheckCheck className="w-3 h-3" />
                    )}
                    Mark all read
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close notifications"
                  onClick={() => setOpen(false)}
                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-[420px] overflow-y-auto">
              {isLoading && items.length === 0 ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              ) : error && items.length === 0 ? (
                <ErrorState
                  title="Notifications could not be loaded"
                  onRetry={() => dispatch(fetchNotifications({ limit: 20 }))}
                />
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
                  <Bell className="w-10 h-10 opacity-20" />
                  <p className="text-sm font-medium">No notifications yet</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {items.map((notif) => {
                    const isUnread = !notif.read_at;
                    return (
                      <button
                        key={notif.id}
                        onClick={() => handleClick(notif)}
                        className={`w-full text-left flex items-start gap-3 px-4 py-3.5 hover:bg-muted transition-colors group ${isUnread ? "bg-primary/5" : ""}`}
                      >
                        <NotifIcon kind={notif.source_kind} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={`text-sm leading-snug truncate ${isUnread ? "font-semibold text-foreground" : "font-medium text-foreground"}`}>
                              {notif.title}
                            </p>
                            {isUnread && (
                              <span className="flex-shrink-0 w-2 h-2 rounded-full bg-primary mt-1" />
                            )}
                          </div>
                          {notif.body && (
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notif.body}</p>
                          )}
                          <p className="text-[12px] text-muted-foreground mt-1">{timeAgo(notif.created_at)}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t px-4 py-2.5">
                <p className="text-xs text-muted-foreground text-center">
                  Showing {items.length} most recent notifications
                </p>
              </div>
            )}
      </PopoverContent>
    </Popover>
  );
}
