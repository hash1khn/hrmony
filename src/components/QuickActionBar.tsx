import Link from "next/link";
import { ArrowRight, BarChart3, Clock, Settings, UserPlus, Users } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { isPathEnabled } from "@/lib/features";

const QUICK_ACTIONS = [
  { title: "Create HR manager", description: "Add a new HR manager account", icon: UserPlus, href: "/admin/hr-management" },
  { title: "Attendance", description: "View and manage attendance records", icon: Clock, href: "/admin/attendance" },
  { title: "Add employee", description: "Create a new employee profile", icon: Users, href: "/admin/hr-management?tab=employees&action=add" },
  { title: "Leave policies", description: "Manage leave rules and policies", icon: Settings, href: "/admin/organization?tab=leave-policies" },
  { title: "Reports", description: "View and export reports", icon: BarChart3, href: "/admin/reports" },
];

export default function QuickActionBar() {
  const { user } = useAuth();
  const actions = QUICK_ACTIONS.filter((action) => isPathEnabled(user, action.href));
  return (
    <section aria-labelledby="quick-actions" className="flex h-full flex-col rounded-xl border bg-card p-4">
      <h2 id="quick-actions" className="mb-4 text-lg font-semibold text-foreground">
        Quick actions
      </h2>
      <ul className="flex-1 divide-y">
        {actions.map(({ title, description, icon: Icon, href }) => (
          <li key={title}>
            <Link
              href={href}
              className="flex items-center gap-4 rounded-lg px-2 py-3 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">{title}</span>
                <span className="block text-sm text-muted-foreground">{description}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
