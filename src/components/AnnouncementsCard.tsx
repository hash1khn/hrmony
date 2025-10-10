"use client"

import Image from "next/image"
import { Megaphone, Bookmark, BookmarkCheck, Calendar, Eye, ChevronDown, ChevronUp } from "lucide-react"
import { useState } from "react"

interface Announcement {
  id: number
  title: string
  content: string
  author: string
  authorImage: string
  department: string
  date: string
  views: number
  priority: "high" | "medium" | "low"
}

const announcements: Announcement[] = [
  {
    id: 1,
    title: "Quarterly Performance Review",
    content:
      "Annual performance reviews will begin next week. Please ensure all self-assessments are completed by Friday.",
    author: "Sarah Malik",
    authorImage: "https://i.pravatar.cc/100?img=12",
    department: "HR Department",
    date: "2 days ago",
    views: 142,
    priority: "high",
  },
  {
    id: 2,
    title: "Office Renovation Schedule",
    content: "The 2nd floor meeting rooms will be unavailable from Oct 12–20 due to maintenance and interior updates.",
    author: "Ali Raza",
    authorImage: "https://i.pravatar.cc/100?img=7",
    department: "Admin Team",
    date: "5 days ago",
    views: 89,
    priority: "medium",
  },
  {
    id: 3,
    title: "New Leave Policy Effective November",
    content:
      "All annual leaves must now be requested at least two weeks in advance to ensure proper scheduling and coverage.",
    author: "Fatima Noor",
    authorImage: "https://i.pravatar.cc/100?img=15",
    department: "HR Department",
    date: "1 week ago",
    views: 212,
    priority: "high",
  },
  {
    id: 4,
    title: "Team Building Event — Desert Retreat",
    content:
      "Join us for our annual team-building retreat on Nov 5–6 in Al Qudra. RSVP by October 25 to confirm your spot.",
    author: "Hamza Khan",
    authorImage: "https://i.pravatar.cc/100?img=5",
    department: "People & Culture",
    date: "3 days ago",
    views: 305,
    priority: "low",
  },
  {
    id: 5,
    title: "Health Insurance Renewal",
    content:
      "Employees are requested to verify their dependent details before Oct 20 to ensure accurate renewal processing.",
    author: "Ayesha Siddiqui",
    authorImage: "https://i.pravatar.cc/100?img=22",
    department: "Finance & HR",
    date: "1 day ago",
    views: 178,
    priority: "medium",
  },
]

export default function AnnouncementsSection() {
  return (
    <section className="space-y-6">
      {/* Container with attractive theme background */}
      <div className="rounded-3xl p-6 border bg-card/70 glass-soft shadow-xl border-[hsl(var(--border))] text-foreground">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-foreground flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-[hsl(var(--primary))]" />
            Latest Announcements
            <span className="text-sm font-normal text-foreground/60">({announcements.length})</span>
          </h2>
        </div>

        {/* Announcements Grid */}
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {announcements.map((a) => (
            <AnnouncementCard key={a.id} {...a} />
          ))}
        </div>
      </div>
    </section>
  )
}

function AnnouncementCard({ title, content, author, authorImage, department, date, views, priority }: Announcement) {
  const [bookmarked, setBookmarked] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const priorityColors = {
    high: "from-red-500/85 to-rose-400/65",
    medium: "from-amber-500/85 to-yellow-400/65",
    low: "from-emerald-500/85 to-green-400/65",
  }

  return (
    <article
      className={`relative rounded-2xl p-5 bg-primary/10 border border-[hsl(var(--border))]
        shadow-sm hover:shadow-lg transition-all duration-300
        hover:-translate-y-1.5 group text-foreground animate-fade-in-up ${isHovered ? "scale-[1.01]" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="article"
      aria-label={`${title} by ${author}`}
    >
      {/* Priority gradient strip */}
      <div
        className={`absolute left-0 top-0 h-full w-1.5 rounded-l-2xl bg-gradient-to-b ${priorityColors[priority]}`}
        aria-hidden="true"
      />

      {/* Top-right bookmark (fixed placement) */}
      <button
        type="button"
        aria-pressed={bookmarked}
        aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
        onClick={(e) => {
          e.stopPropagation()
          setBookmarked((v) => !v)
        }}
        className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center
                   rounded-full border border-[hsl(var(--border))] bg-card/70 backdrop-blur
                   hover:bg-[hsl(var(--input))] transition-colors shadow-sm"
      >
        {bookmarked ? (
          <BookmarkCheck className="h-4 w-4 text-amber-500" />
        ) : (
          <Bookmark className="h-4 w-4 text-foreground/65" />
        )}
      </button>

      {/* Header */}
      <div className="flex items-start gap-3 mb-4 pr-10">
        <div className="h-10 w-10 rounded-full overflow-hidden ring-2 ring-[hsl(var(--border))] shadow-sm border border-white/30 flex-shrink-0">
          <Image
            src={authorImage || "/placeholder.svg"}
            alt={author}
            width={40}
            height={40}
            className="object-cover w-full h-full"
          />
        </div>
        <div className="min-w-0">
          <h4 className="text-base font-semibold text-foreground group-hover:text-[hsl(var(--primary))] transition-colors">
            {title}
          </h4>
          <p className="text-xs text-foreground/70 flex items-center gap-2 mt-1">
            <span className="px-2 py-1 rounded-lg bg-[hsl(var(--input))] text-foreground/80 text-xs font-medium border border-[hsl(var(--border))]">
              {department}
            </span>
            <span className="flex items-center gap-1 text-foreground/60">
              <Calendar className="h-3 w-3" /> {date}
            </span>
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="mb-4">
        <p
          className={`text-sm text-foreground/80 leading-relaxed transition-all duration-300 ${
            isExpanded ? "" : "line-clamp-2"
          }`}
        >
          {content}
        </p>
        {content.length > 100 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setIsExpanded((v) => !v)
            }}
            className="mt-2 text-xs font-medium inline-flex items-center gap-1
                       text-[hsl(var(--primary))] underline-offset-4 hover:underline"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="h-3 w-3" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="h-3 w-3" />
                Read more
              </>
            )}
          </button>
        )}
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="inline-flex items-center gap-1 rounded-lg bg-card/70 px-2 py-1 
            border border-[hsl(var(--border))] text-foreground/70 backdrop-blur-sm"
          >
            <Eye className="h-3 w-3" /> {views} views
          </span>
          <span
            className={`px-2 py-1 rounded-lg text-xs font-medium border ${
              priority === "high"
                ? "bg-red-500/10 text-red-600 border-red-500/20"
                : priority === "medium"
                  ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                  : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
            }`}
          >
            {priority.toUpperCase()}
          </span>
        </div>

        {/* Consistent secondary action; no duplicate 'Read more' styles */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setIsExpanded((v) => !v)
          }}
          className="px-3 py-1.5 rounded-lg border border-[hsl(var(--border))]
                     bg-card/70 text-foreground/80 hover:bg-[hsl(var(--input))]
                     hover:translate-x-0.5 transition-all duration-200
                     font-medium shadow-sm hover:shadow-md"
        >
          {isExpanded ? "Collapse" : "Expand"}
        </button>
      </footer>
    </article>
  )
}
