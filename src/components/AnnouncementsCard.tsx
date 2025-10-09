"use client"

import { useMemo, useState } from "react"
import { Megaphone, ArrowRight, Bookmark, BookmarkCheck, Eye, Calendar, Search } from "lucide-react"

type Announcement = {
  id: number
  title: string
  posted_at: string // ISO date
  content: string
  priority: "high" | "medium" | "low"
  category: "HR" | "Benefits" | "Policy" | "Events" | "General"
  read: boolean
  bookmarked: boolean
  views: number
}

type Props = {
  items?: Announcement[]
  title?: string
  subtitle?: string
  onViewAll?: () => void
}

const DEFAULT_ITEMS: Announcement[] = [
  {
    id: 1,
    title: "Quarterly Performance Review",
    posted_at: "2024-10-15",
    content:
      "Annual performance reviews will begin next week. Please ensure all self-assessments are completed by Friday.",
    priority: "high",
    category: "HR",
    read: false,
    bookmarked: false,
    views: 142,
  },
  {
    id: 2,
    title: "New Healthcare Benefits Package",
    posted_at: "2024-10-10",
    content: "We've updated our healthcare benefits package with improved coverage and new wellness programs.",
    priority: "medium",
    category: "Benefits",
    read: true,
    bookmarked: true,
    views: 89,
  },
  {
    id: 3,
    title: "Office Holiday Schedule",
    posted_at: "2024-10-05",
    content:
      "The year-end holiday calendar has been published. Please review the schedule and plan your time off accordingly.",
    priority: "medium",
    category: "General",
    read: false,
    bookmarked: false,
    views: 203,
  },
  {
    id: 4,
    title: "Remote Work Policy Update",
    posted_at: "2024-10-01",
    content: "Updated remote work guidelines are now in effect. Please review the new policy in the employee handbook.",
    priority: "high",
    category: "Policy",
    read: true,
    bookmarked: false,
    views: 167,
  },
  {
    id: 5,
    title: "Team Building Event",
    posted_at: "2024-09-28",
    content: "Join us for our quarterly team building event this Friday at 3 PM in the main conference room.",
    priority: "low",
    category: "Events",
    read: false,
    bookmarked: true,
    views: 76,
  },
]

function timeAgo(dateString: string) {
  const date = new Date(dateString)
  const now = new Date()
  const diff = Math.max(0, now.getTime() - date.getTime())
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days === 0) return "Today"
  if (days === 1) return "Yesterday"
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.ceil(days / 7)} weeks ago`
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function priorityBadgeClasses(p: Announcement["priority"]) {
  switch (p) {
    case "high":
      return "bg-destructive/10 text-destructive border-destructive/20"
    case "medium":
      return "bg-chart-2/15 text-chart-2 border-chart-2/25"
    case "low":
      return "bg-chart-1/15 text-chart-1 border-chart-1/25"
  }
}

function categoryBadgeClasses(c: Announcement["category"]) {
  switch (c) {
    case "HR":
      return "bg-primary/10 text-primary border-primary/20"
    case "Benefits":
      return "bg-chart-3/15 text-chart-3 border-chart-3/25"
    case "Policy":
      return "bg-chart-2/15 text-chart-2 border-chart-2/25"
    case "Events":
      return "bg-accent/10 text-accent border-accent/20"
    default:
      return "bg-foreground/5 text-foreground/70 border-border"
  }
}

function priorityAccentGradient(p: Announcement["priority"]) {
  switch (p) {
    case "high":
      return "from-destructive/90 to-destructive/60"
    case "medium":
      return "from-chart-2/80 to-chart-2/50"
    case "low":
      return "from-chart-1/80 to-chart-1/50"
  }
}

export default function AnnouncementsCard({
  items,
  title = "Company Announcements",
  subtitle = "Stay updated with the latest news",
  onViewAll,
}: Props) {
  const [announcements, setAnnouncements] = useState<Announcement[]>(items ?? DEFAULT_ITEMS)
  const [filter, setFilter] = useState<"All" | Announcement["category"]>("All")
  const [query, setQuery] = useState("")
  const [unreadOnly, setUnreadOnly] = useState(false)
  const filtered = useMemo(() => {
    const base = (filter === "All" ? announcements : announcements.filter((a) => a.category === filter))
      .filter((a) => (unreadOnly ? !a.read : true))
      .filter((a) => {
        if (!query.trim()) return true
        const q = query.toLowerCase()
        return a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q)
      })
      .sort((a, b) => +new Date(b.posted_at) - +new Date(a.posted_at))
    return base
  }, [announcements, filter, unreadOnly, query])

  const toggleBookmark = (id: number) =>
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, bookmarked: !a.bookmarked } : a)))

  const markAsRead = (id: number) =>
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)))

  const markAllAsRead = () =>
    setAnnouncements((prev) => prev.map((a) => (filtered.some((f) => f.id === a.id) ? { ...a, read: true } : a)))

  return (
    <section
      aria-labelledby="company-announcements"
      className="rounded-3xl border bg-card/90 supports-[backdrop-filter]:bg-card/70 backdrop-blur p-6 shadow-sm glass-soft"
    >
      {/* Header */}
      <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl border border-border bg-primary/10 flex items-center justify-center">
            <Megaphone className="h-5 w-5 text-primary" aria-hidden />
          </div>
          <div>
            <h3 id="company-announcements" className="text-lg font-semibold text-foreground text-balance">
              {title}
            </h3>
            <p className="text-sm text-foreground/60">{subtitle}</p>
          </div>
        </div>

        <div className="flex w-full md:w-auto items-center gap-2">
          {/* Search field aligned with theme tokens */}
          <div className="relative ml-auto md:ml-0 w-full md:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/50" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search announcements"
              className="h-9 w-full rounded-full border border-border bg-input/70 pl-9 pr-3 text-sm text-foreground placeholder:text-foreground/40 outline-none focus:ring-2 focus:ring-primary/30"
              aria-label="Search announcements"
            />
          </div>

          {/* Filter chips */}
          <nav aria-label="Announcement filters" className="hidden md:flex gap-2">
            {(["All", "HR", "Benefits", "Policy", "Events"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setFilter(k as 'all' | 'urgent' | 'general' | 'policy')}
                className={`h-8 rounded-full border px-3 text-sm transition-colors ${
                  filter === k
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-foreground/70 border-border hover:bg-muted"
                }`}
                aria-pressed={filter === k}
              >
                {k}
              </button>
            ))}
          </nav>

          <button
            onClick={() => setUnreadOnly((v) => !v)}
            className={`hidden md:inline-flex h-8 items-center rounded-full border px-3 text-sm transition-colors ${
              unreadOnly
                ? "bg-secondary text-secondary-foreground border-secondary"
                : "bg-background text-foreground/70 border-border hover:bg-muted"
            }`}
            aria-pressed={unreadOnly}
          >
            Unread
          </button>

          {/* View all / Mark all read */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={onViewAll}
              className="flex items-center gap-2 h-9 rounded-full border border-secondary/20 bg-secondary/10 px-4 text-sm text-secondary transition-all hover:bg-secondary/15 hover:translate-x-px"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={markAllAsRead}
              className="h-9 rounded-full border border-border bg-muted/50 px-3 text-xs text-foreground/70 hover:bg-muted"
            >
              Mark all read
            </button>
          </div>
        </div>
      </header>

      {/* List */}
      <ul role="list" className="space-y-4">
        {filtered.map((a, idx) => (
          <li key={a.id} className="animate-fade-in-up" style={{ animationDelay: `${idx * 60}ms` }}>
            <article
              className={`group relative rounded-2xl border p-4 transition-all hover:shadow-lg hover:-translate-y-0.5 ${
                a.read ? "border-border bg-background/60" : "border-primary/40 bg-primary/5"
              }`}
              aria-label={a.title}
              onClick={() => markAsRead(a.id)}
            >
              {/* Priority accent bar */}
              <span
                aria-hidden
                className={`absolute inset-y-0 left-0 w-1.5 rounded-l-2xl bg-gradient-to-b ${priorityAccentGradient(
                  a.priority,
                )}`}
              />

              {/* Unread dot */}
              {!a.read && (
                <span
                  className="absolute -left-2 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-primary shadow animate-pulse-slow"
                  aria-hidden
                />
              )}

              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-1 text-xs font-medium backdrop-blur ${priorityBadgeClasses(
                      a.priority,
                    )}`}
                  >
                    {a.priority[0].toUpperCase() + a.priority.slice(1)}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-1 text-xs font-medium backdrop-blur ${categoryBadgeClasses(
                      a.category,
                    )}`}
                  >
                    {a.category}
                  </span>
                </div>

                <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleBookmark(a.id)
                    }}
                    aria-label={a.bookmarked ? "Remove bookmark" : "Bookmark"}
                    className="rounded-lg p-1 transition-transform hover:scale-110 hover:bg-muted"
                  >
                    {a.bookmarked ? (
                      <BookmarkCheck className="h-4 w-4 text-amber-500" />
                    ) : (
                      <Bookmark className="h-4 w-4 text-foreground/60" />
                    )}
                  </button>
                </div>
              </div>

              <h4 className="mb-1 pr-6 text-sm font-semibold text-foreground">{a.title}</h4>

              <p className="line-clamp-2 text-sm leading-relaxed text-foreground/70">{a.content}</p>

              <footer className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <div className="flex items-center gap-3 text-xs text-foreground/60">
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-2 py-1">
                    <Calendar className="h-3 w-3" />
                    {timeAgo(a.posted_at)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-2 py-1">
                    <Eye className="h-3 w-3" />
                    {a.views} views
                  </span>
                </div>

                <button
                  onClick={(e) => e.stopPropagation()}
                  className="opacity-0 transition-all group-hover:opacity-100 text-xs rounded-full border border-secondary/20 bg-secondary/10 px-3 py-1 text-secondary hover:bg-secondary/15"
                >
                  Read more →
                </button>
              </footer>
            </article>
          </li>
        ))}
      </ul>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="mt-8 rounded-2xl border border-border p-8 text-center">
          <Megaphone className="mx-auto mb-3 h-10 w-10 text-foreground/30" />
          <p className="text-sm text-foreground/60">No announcements found</p>
          <p className="mt-1 text-xs text-foreground/40">Try another filter to see more updates</p>
        </div>
      )}
    </section>
  )
}
