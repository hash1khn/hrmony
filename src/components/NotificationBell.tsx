"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, Ticket, Megaphone, X, Loader2, Wallet } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
} from "@/store/slices/notificationsSlice";
import { useTheme } from "@/hooks/useTheme";
import { NOTIFICATION_SOURCE_KIND, NOTIFICATION_TYPE } from "@/types/notification.types";
import type { Notification } from "@/types/notification.types";

// ─── deep-link helpers ───────────────────────────────────────────────────────

function resolveLink(notif: Notification, role: string): string {
  const kind = notif.source_kind;
  const id = notif.source_id;

  if (kind === NOTIFICATION_SOURCE_KIND.TICKET && id) {
    switch (role) {
      case "admin":       return `/admin/tickets`;
      case "hr_manager":  return `/hr-manager/tickets`;
      default:            return `/employee/tickets`;
    }
  }
  if (kind === NOTIFICATION_SOURCE_KIND.ANNOUNCEMENT && id) {
    switch (role) {
      case "admin":       return `/admin`;
      case "hr_manager":  return `/hr-manager`;
      default:            return `/employee`;
    }
  }
  if (
    kind === NOTIFICATION_SOURCE_KIND.EMPLOYEE &&
    id &&
    (role === "admin" || role === "hr_manager")
  ) {
    return `/hr-manager/employees/${id}`;
  }
  if (kind === NOTIFICATION_SOURCE_KIND.PAYROLL_RUN) {
    if (role === "admin") {
      return notif.type === NOTIFICATION_TYPE.PAYROLL_RUN_SUBMITTED ? "/admin/approvals" : "/admin/payroll";
    }
    if (role === "hr_manager") return "/hr-manager/payroll";
  }
  return "/";
}

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function NotifIcon({ kind }: { kind?: string | null }) {
  if (kind === NOTIFICATION_SOURCE_KIND.TICKET) {
    return (
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[hsl(var(--theme-accent))]/20 to-[hsl(var(--theme-primary))]/10 flex items-center justify-center flex-shrink-0">
        <Ticket className="w-4 h-4 text-[hsl(var(--theme-primary))]" />
      </div>
    );
  }
  if (kind === NOTIFICATION_SOURCE_KIND.PAYROLL_RUN) {
    return (
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[hsl(var(--theme-accent))]/20 to-[hsl(var(--theme-primary))]/10 flex items-center justify-center flex-shrink-0">
        <Wallet className="w-4 h-4 text-[hsl(var(--theme-primary))]" />
      </div>
    );
  }
  return (
    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[hsl(var(--theme-primary))]/20 to-[hsl(var(--theme-accent))]/10 flex items-center justify-center flex-shrink-0">
      <Megaphone className="w-4 h-4 text-[hsl(var(--theme-primary))]" />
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
  const { role } = useTheme();

  const { items, unreadCount, isLoading } = useAppSelector((s) => s.notifications);
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? (controlledOpen as boolean) : internalOpen;
  const setOpen = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const [markingAll, setMarkingAll] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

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

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleClick = useCallback(
    async (notif: Notification) => {
      if (!notif.read_at) {
        await dispatch(markNotificationRead(notif.id));
      }
      setOpen(false);
      router.push(resolveLink(notif, role ?? ""));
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
    <div className={`relative ${className}`} ref={panelRef}>
      {/* Bell button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(!open)}
        className={buttonClassName || "bg-white/60 backdrop-blur-md border border-white/30 hover:bg-white/80 text-gray-700 hover:text-gray-900 rounded-full w-10 h-10 lg:w-11 lg:h-11 transition-all duration-300 hover:scale-110"}
        style={{ boxShadow: "0 2px 4px -1px rgba(0,0,0,0.1)" }}
      >
        <Bell className="h-5 w-5 font-bold stroke-[2.5]" />
      </Button>

      {/* Unread badge */}
      {hasUnread && (
        <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center bg-[hsl(var(--theme-primary))] rounded-full border-2 border-white px-1 pointer-events-none">
          <span className="text-[10px] font-bold text-white leading-none">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        </div>
      )}

      {/* Dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 top-14 z-[9998] w-[360px] max-w-[calc(100vw-1rem)] bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/30 overflow-hidden"
            style={{ boxShadow: "0 20px 40px -8px rgba(0,0,0,0.18), 0 0 0 1px rgba(255,255,255,0.3)" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/20 bg-gradient-to-r from-[hsl(var(--theme-primary))]/5 to-[hsl(var(--theme-accent))]/5">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[hsl(var(--theme-primary))]" />
                <span className="font-semibold text-gray-900 text-sm">Notifications</span>
                {hasUnread && (
                  <span className="text-xs bg-[hsl(var(--theme-primary))]/10 text-[hsl(var(--theme-primary))] font-semibold px-1.5 py-0.5 rounded-full">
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
                    className="text-xs text-[hsl(var(--theme-primary))] hover:text-[hsl(var(--theme-primary))] h-7 px-2 gap-1"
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
                  onClick={() => setOpen(false)}
                  className="h-7 w-7 text-gray-500 hover:text-gray-900"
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
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
                  <Bell className="w-10 h-10 opacity-20" />
                  <p className="text-sm font-medium">No notifications yet</p>
                </div>
              ) : (
                <div className="divide-y divide-white/20">
                  {items.map((notif) => {
                    const isUnread = !notif.read_at;
                    return (
                      <button
                        key={notif.id}
                        onClick={() => handleClick(notif)}
                        className={`w-full text-left flex items-start gap-3 px-4 py-3.5 hover:bg-white/60 transition-colors group ${isUnread ? "bg-[hsl(var(--theme-primary))]/5" : ""}`}
                      >
                        <NotifIcon kind={notif.source_kind} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className={`text-sm leading-snug truncate ${isUnread ? "font-semibold text-gray-900" : "font-medium text-gray-700"}`}>
                              {notif.title}
                            </p>
                            {isUnread && (
                              <span className="flex-shrink-0 w-2 h-2 rounded-full bg-[hsl(var(--theme-primary))] mt-1" />
                            )}
                          </div>
                          {notif.body && (
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notif.body}</p>
                          )}
                          <p className="text-[10px] text-muted-foreground/70 mt-1">{timeAgo(notif.created_at)}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-white/20 px-4 py-2.5 bg-gradient-to-r from-[hsl(var(--theme-primary))]/5 to-transparent">
                <p className="text-xs text-muted-foreground text-center">
                  Showing {items.length} most recent notifications
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
