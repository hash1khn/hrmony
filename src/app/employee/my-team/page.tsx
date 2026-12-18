"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Users,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Plane,
  CalendarOff,
  Moon,
  HelpCircle,
  LogIn,
  LogOut,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/data-states";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiClient } from "@/lib/api";
import { toErrorMessage } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchMyEmployee } from "@/store/slices/employeesSlice";
import { useRouter } from "next/navigation";

// ── types ─────────────────────────────────────────────────────────────────────

interface TeamAttendance {
  status: string | null;
  check_in_time: string | null;
  check_out_time: string | null;
  late_minutes: number | null;
  notes: string | null;
}

interface TeamMember {
  employee_id: number;
  name: string;
  avatar: string | null;
  department: string | null;
  position: string | null;
  attendance: TeamAttendance | null;
}

// ── status config ─────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; icon: React.ComponentType<{ className?: string }> }
> = {
  present:   { label: "Present",   color: "border-green-400 text-green-700 bg-green-50",   icon: CheckCircle2 },
  late:      { label: "Late",      color: "border-amber-400 text-amber-700 bg-amber-50",   icon: Clock },
  absent:    { label: "Absent",    color: "border-red-400 text-red-700 bg-red-50",         icon: XCircle },
  half_day:  { label: "Half Day",  color: "border-yellow-400 text-yellow-700 bg-yellow-50",icon: CalendarOff },
  on_leave:  { label: "On Leave",  color: "border-blue-400 text-blue-700 bg-blue-50",      icon: Plane },
  holiday:   { label: "Holiday",   color: "border-purple-400 text-purple-700 bg-purple-50",icon: Moon },
  weekend:   { label: "Weekend",   color: "border-gray-300 text-gray-600 bg-gray-50",      icon: Moon },
};

const NO_RECORD_CONFIG = {
  label: "No record",
  color: "border-gray-200 text-gray-400 bg-gray-50",
  icon: HelpCircle,
};

function getStatusConfig(status: string | null | undefined) {
  if (!status) return NO_RECORD_CONFIG;
  return STATUS_CONFIG[status.trim().toLowerCase()] ?? NO_RECORD_CONFIG;
}

function fmtTime(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

// ── summary bar ───────────────────────────────────────────────────────────────

function SummaryBar({ members }: { members: TeamMember[] }) {
  const counts = useMemo(() => {
    const result: Record<string, number> = { present: 0, late: 0, absent: 0, on_leave: 0, half_day: 0, no_record: 0 };
    members.forEach((m) => {
      const s = m.attendance?.status?.trim().toLowerCase() ?? "";
      if (!s) { result.no_record++; return; }
      if (s === "present") result.present++;
      else if (s === "late") result.late++;
      else if (s === "absent") result.absent++;
      else if (s === "on_leave") result.on_leave++;
      else if (s === "half_day") result.half_day++;
      else result.no_record++;
    });
    return result;
  }, [members]);

  const tiles = [
    { key: "present",   label: "Present",   color: "text-green-700  bg-green-50  border-green-200" },
    { key: "late",      label: "Late",      color: "text-amber-700  bg-amber-50  border-amber-200" },
    { key: "absent",    label: "Absent",    color: "text-red-700    bg-red-50    border-red-200" },
    { key: "on_leave",  label: "On Leave",  color: "text-blue-700   bg-blue-50   border-blue-200" },
    { key: "half_day",  label: "Half Day",  color: "text-yellow-700 bg-yellow-50 border-yellow-200" },
    { key: "no_record", label: "Not marked",color: "text-gray-500   bg-gray-50   border-gray-200" },
  ];

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {tiles.map(({ key, label, color }) => (
        <div key={key} className={`rounded-xl border p-3 text-center ${color}`}>
          <p className="text-2xl font-bold">{counts[key]}</p>
          <p className="text-xs font-medium mt-0.5">{label}</p>
        </div>
      ))}
    </div>
  );
}

// ── member card ───────────────────────────────────────────────────────────────

function MemberCard({ member }: { member: TeamMember }) {
  const cfg = getStatusConfig(member.attendance?.status);
  const Icon = cfg.icon;
  const att = member.attendance;
  const hasCheckedIn = !!att?.check_in_time;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-11 w-11 border flex-shrink-0">
            <AvatarImage src={member.avatar ?? ""} />
            <AvatarFallback className="text-sm font-semibold bg-[hsl(var(--employee-primary))]/10 text-[hsl(var(--employee-primary))]">
              {initials(member.name || "?")}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-foreground truncate">{member.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {member.position && member.department
                    ? `${member.position} · ${member.department}`
                    : member.position || member.department || "—"}
                </p>
              </div>
              <Badge variant="outline" className={`text-xs flex-shrink-0 flex items-center gap-1 ${cfg.color}`}>
                <Icon className="h-3 w-3" />
                {cfg.label}
              </Badge>
            </div>

            {/* Attendance detail row */}
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {hasCheckedIn ? (
                <>
                  <span className="flex items-center gap-1">
                    <LogIn className="h-3 w-3" />
                    {fmtTime(att!.check_in_time)}
                  </span>
                  <span className="flex items-center gap-1">
                    <LogOut className="h-3 w-3" />
                    {att?.check_out_time ? fmtTime(att.check_out_time) : "Not checked out"}
                  </span>
                  {(att?.late_minutes ?? 0) > 0 && (
                    <span className="flex items-center gap-1 text-amber-600">
                      <Timer className="h-3 w-3" />
                      {att!.late_minutes}m late
                    </span>
                  )}
                </>
              ) : (
                <span className="italic">No check-in today</span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── main page ─────────────────────────────────────────────────────────────────

export default function MyTeamPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { toast } = useToast();

  const rawEmployee = useAppSelector((s) => s.employees.myEmployee);
  const myEmployeeLoading = useAppSelector((s) => s.employees.myEmployeeLoading);

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const isManager = Boolean(
    rawEmployee &&
      ((rawEmployee as Record<string, unknown>).ismanager === true ||
        (rawEmployee as Record<string, unknown>).is_manager === true),
  );

  useEffect(() => {
    dispatch(fetchMyEmployee());
  }, [dispatch]);

  const latestCall = useRef(0);

  const fetchTeam = async () => {
    const call = ++latestCall.current;
    setLoading(true);
    setLoadError(null);
    try {
      const res = await apiClient.getMyTeamAttendance();
      if (call !== latestCall.current) return;
      setMembers((res.data as any)?.members ?? []);
    } catch (e) {
      if (call !== latestCall.current) return;
      const message = toErrorMessage(e, "Could not fetch team attendance.");
      setLoadError(message);
      if (members.length > 0) {
        toast({ title: "Failed to load team", description: message, variant: "destructive" });
      }
    } finally {
      if (call === latestCall.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (!myEmployeeLoading) fetchTeam();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myEmployeeLoading]);

  // Redirect if not a manager
  useEffect(() => {
    if (!myEmployeeLoading && rawEmployee && !isManager) {
      router.replace("/employee");
    }
  }, [myEmployeeLoading, rawEmployee, isManager, router]);

  const statusOptions = [
    { value: "all",      label: "All" },
    { value: "present",  label: "Present" },
    { value: "late",     label: "Late" },
    { value: "absent",   label: "Absent" },
    { value: "on_leave", label: "On Leave" },
    { value: "half_day", label: "Half Day" },
    { value: "no_record",label: "Not marked" },
  ];

  const filtered = useMemo(() => {
    let list = members;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.department?.toLowerCase().includes(q) ||
          m.position?.toLowerCase().includes(q),
      );
    }
    if (statusFilter !== "all") {
      if (statusFilter === "no_record") {
        list = list.filter((m) => !m.attendance?.status);
      } else {
        list = list.filter(
          (m) => m.attendance?.status?.trim().toLowerCase() === statusFilter,
        );
      }
    }
    return list;
  }, [members, search, statusFilter]);

  if (myEmployeeLoading || (loading && members.length === 0)) {
    return <LoadingState label="Loading your team..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="h-6 w-6 text-[hsl(var(--employee-primary))]" />
            My Team
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Today&apos;s attendance for your direct reports ·{" "}
            {new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void fetchTeam()} disabled={loading} className="gap-2 self-start sm:self-auto">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </motion.div>

      {loadError && members.length === 0 ? (
        <Card>
          <CardContent>
            <ErrorState title="Could not load your team." description={loadError} onRetry={() => void fetchTeam()} />
          </CardContent>
        </Card>
      ) : members.length === 0 && !loading ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={Users}
              title="No direct reports yet"
              description="Employees assigned to you as manager will appear here."
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary tiles */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}>
            <SummaryBar members={members} />
          </motion.div>

          {/* Filters */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                Team Members
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({filtered.length} of {members.length})
                </span>
              </CardTitle>
              <CardDescription>
                Click Refresh to get the latest attendance data.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    className="pl-9"
                    placeholder="Search by name, department, position…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger aria-label="Filter by status" className="w-full sm:w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Member cards grid */}
          {filtered.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No team members match your filter"
              description="Change the search or the status filter."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((member, i) => (
                <motion.div
                  key={member.employee_id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <MemberCard member={member} />
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
