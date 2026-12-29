"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Users,
  Search,
  RefreshCw,
  LogIn,
  LogOut,
  Timer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/data-states";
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

function fmtTime(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
}

// ── summary bar ───────────────────────────────────────────────────────────────

const STATUS_FILTERS = [
  { key: "present", label: "Present" },
  { key: "late", label: "Late" },
  { key: "absent", label: "Absent" },
  { key: "on_leave", label: "On leave" },
  { key: "half_day", label: "Half day" },
  { key: "no_record", label: "Not marked" },
];

const statusKey = (member: TeamMember) => member.attendance?.status?.trim().toLowerCase() || "no_record";

/** The tiles are the status filter: pressing one shows only those people, pressing it again shows everyone. */
function StatusFilter({ members, value, onChange }: { members: TeamMember[]; value: string; onChange: (value: string) => void }) {
  return (
    <div role="group" aria-label="Filter by status" className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {STATUS_FILTERS.map(({ key, label }) => {
        const pressed = value === key;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(pressed ? "all" : key)}
            className={`rounded-xl border p-3 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              pressed ? "border-primary bg-primary/10 text-primary" : "bg-card text-foreground hover:bg-muted"
            }`}
          >
            <span className="block text-2xl font-semibold tabular-nums">{members.filter((m) => statusKey(m) === key).length}</span>
            <span className="mt-0.5 block text-xs font-medium">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ── member card ───────────────────────────────────────────────────────────────

function MemberCard({ member }: { member: TeamMember }) {
  const att = member.attendance;
  const hasCheckedIn = !!att?.check_in_time;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="h-11 w-11 border flex-shrink-0">
            <AvatarImage src={member.avatar ?? ""} />
            <AvatarFallback className="text-sm font-semibold bg-primary/10 text-primary">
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
              <StatusBadge status={att?.status || "Not marked"} className="shrink-0" />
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
    if (statusFilter !== "all") list = list.filter((m) => statusKey(m) === statusFilter);
    return list;
  }, [members, search, statusFilter]);

  if (myEmployeeLoading || (loading && members.length === 0)) {
    return <LoadingState label="Loading your team..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold text-foreground flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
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
      </div>

      {loadError && members.length === 0 ? (
        <Card>
          <CardContent>
            <ErrorState title="Could not load your team." onRetry={() => void fetchTeam()} />
          </CardContent>
        </Card>
      ) : members.length === 0 ? (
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
          {/* Status tiles */}
          <StatusFilter members={members} value={statusFilter} onChange={setStatusFilter} />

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
                  <Input aria-label="Search by name, department, position"
                    className="pl-9"
                    placeholder="Search by name, department, position…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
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
              {filtered.map((member) => (
                <MemberCard key={member.employee_id} member={member} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
