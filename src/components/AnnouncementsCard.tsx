"use client";

import Image from "next/image";
import {
  Megaphone,
  Bookmark,
  BookmarkCheck,
  Eye,
  ChevronDown,
  ChevronUp,
  Clock,
  User,
  AlertCircle,
  Info,
  CheckCircle,
} from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";

interface Announcement {
  id: number;
  title: string;
  content: string;
  author: string;
  authorImage: string;
  department: string;
  date: string;
  views: number;
  priority: "high" | "medium" | "low";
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
    content:
      "The 2nd floor meeting rooms will be unavailable from Oct 12–20 due to maintenance and interior updates.",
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
  {
    id: 6,
    title: "New Employee Onboarding Program",
    content:
      "We're launching an enhanced onboarding program for new hires starting next month. All managers are required to attend the training session on October 30th.",
    author: "Omar Hassan",
    authorImage: "https://i.pravatar.cc/100?img=8",
    department: "HR Department",
    date: "4 days ago",
    views: 156,
    priority: "high",
  },
  {
    id: 7,
    title: "IT Security Awareness Training",
    content:
      "Mandatory cybersecurity training for all employees must be completed by November 15th. Access the training module through the employee portal.",
    author: "Ahmed Al-Rashid",
    authorImage: "https://i.pravatar.cc/100?img=3",
    department: "IT Security",
    date: "6 days ago",
    views: 298,
    priority: "high",
  },
  {
    id: 8,
    title: "Company Holiday Schedule 2025",
    content:
      "The official holiday calendar for 2025 has been published. Please review the dates and plan your leave requests accordingly.",
    author: "Layla Mohammed",
    authorImage: "https://i.pravatar.cc/100?img=18",
    department: "HR Department",
    date: "1 week ago",
    views: 423,
    priority: "medium",
  },
  {
    id: 9,
    title: "Parking Space Allocation",
    content:
      "Due to increased staff numbers, parking spaces will be reassigned. Please check your new parking spot assignment in the employee portal.",
    author: "Khalid Al-Zahra",
    authorImage: "https://i.pravatar.cc/100?img=25",
    department: "Facilities Management",
    date: "2 days ago",
    views: 187,
    priority: "low",
  },
  {
    id: 10,
    title: "Remote Work Policy Update",
    content:
      "Updated remote work guidelines are now in effect. All remote work requests must be submitted through the new approval system.",
    author: "Nour Al-Din",
    authorImage: "https://i.pravatar.cc/100?img=14",
    department: "HR Department",
    date: "3 days ago",
    views: 267,
    priority: "medium",
  },
  {
    id: 11,
    title: "Employee Wellness Program Launch",
    content:
      "We're excited to announce our new employee wellness program including gym memberships, mental health support, and nutrition counseling.",
    author: "Dr. Mariam Al-Kindi",
    authorImage: "https://i.pravatar.cc/100?img=31",
    department: "Wellness & Benefits",
    date: "5 days ago",
    views: 334,
    priority: "medium",
  },
  {
    id: 12,
    title: "Quarterly All-Hands Meeting",
    content:
      "Join us for our Q4 all-hands meeting on October 28th at 2:00 PM in the main auditorium. We'll discuss company performance and upcoming initiatives.",
    author: "CEO Office",
    authorImage: "https://i.pravatar.cc/100?img=1",
    department: "Executive Team",
    date: "1 day ago",
    views: 445,
    priority: "high",
  },
  {
    id: 13,
    title: "New Coffee Machine Installation",
    content:
      "A new premium coffee machine has been installed in the 3rd floor break room. Enjoy complimentary coffee and tea throughout the day.",
    author: "Facilities Team",
    authorImage: "https://i.pravatar.cc/100?img=9",
    department: "Facilities Management",
    date: "4 hours ago",
    views: 89,
    priority: "low",
  },
  {
    id: 14,
    title: "Performance Bonus Distribution",
    content:
      "Q3 performance bonuses will be processed and distributed by October 31st. Check your payslip for detailed breakdown of your bonus calculation.",
    author: "Finance Department",
    authorImage: "https://i.pravatar.cc/100?img=6",
    department: "Finance & HR",
    date: "2 days ago",
    views: 512,
    priority: "high",
  },
  {
    id: 15,
    title: "Office Temperature Policy",
    content:
      "To ensure energy efficiency and comfort, office temperature will be maintained at 22°C. Please dress appropriately for the climate-controlled environment.",
    author: "Facilities Management",
    authorImage: "https://i.pravatar.cc/100?img=11",
    department: "Facilities Management",
    date: "1 week ago",
    views: 123,
    priority: "low",
  },
];

export default function AnnouncementsSection() {
  const [filter, setFilter] = useState<"all" | "high" | "medium" | "low">("all");
  
  const filteredAnnouncements = announcements.filter(
    announcement => filter === "all" || announcement.priority === filter
  );

  return (
    <section className="space-y-6">
      <Card 
        className="frosted-glass p-6 h-full flex flex-col shadow-xl" 
        style={{
          boxShadow: `
            0 10px 15px -3px rgba(0, 0, 0, 0.1),
            0 4px 6px -2px rgba(0, 0, 0, 0.05),
            0 0 0 1px rgba(59, 130, 246, 0.08),
            0 20px 25px -5px rgba(0, 0, 0, 0.1)
          `
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: 'hsl(var(--primary))' }}
          >
            <Megaphone className="w-5 h-5 text-white" />
          </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Latest Announcements
              </h2>
              <p className="text-sm text-muted-foreground">
                {filteredAnnouncements.length} of {announcements.length} announcements
              </p>
            </div>
          </div>

          {/* Filter Buttons */}
          <div className="flex gap-2">
            {[
              { key: "all", label: "All", icon: Info },
              { key: "high", label: "High", icon: AlertCircle },
              { key: "medium", label: "Medium", icon: Clock },
              { key: "low", label: "Low", icon: CheckCircle },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setFilter(key as "all" | "high" | "medium" | "low")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                  filter === key
                    ? "text-white shadow-lg hover:shadow-xl"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted hover:shadow-md"
                }`}
                style={filter === key ? { backgroundColor: 'hsl(var(--primary))' } : {}}
              >
                <Icon className="w-3 h-3 mr-1.5 inline" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Announcements List */}
        <div className="space-y-3 flex-1 overflow-y-auto">
          {filteredAnnouncements.slice(0, 3).map((announcement, i) => (
            <motion.div
              key={announcement.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <AnnouncementCard {...announcement} />
            </motion.div>
          ))}
        </div>

        {/* Show More Button */}
        {filteredAnnouncements.length > 3 && (
          <div className="mt-3 text-center">
            <button 
              className="text-xs hover:underline font-medium px-2 py-1 rounded-md hover:shadow-sm transition-all duration-200"
              style={{ 
                color: 'hsl(var(--primary))',
                backgroundColor: 'transparent'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'hsl(var(--primary))';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'hsl(var(--primary))';
              }}
            >
              View all {filteredAnnouncements.length} announcements →
            </button>
          </div>
        )}
      </Card>
    </section>
  );
}

function AnnouncementCard({
  title,
  content,
  author,
  authorImage,
  department,
  date,
  views,
  priority,
}: Announcement) {
  const [bookmarked, setBookmarked] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const priorityConfig = {
    high: { 
      color: "text-red-600", 
      bg: "bg-red-50", 
      border: "border-red-200",
      icon: AlertCircle,
      label: "High Priority"
    },
    medium: { 
      color: "text-amber-600", 
      bg: "bg-amber-50", 
      border: "border-amber-200",
      icon: Clock,
      label: "Medium Priority"
    },
    low: { 
      color: "text-green-600", 
      bg: "bg-green-50", 
      border: "border-green-200",
      icon: CheckCircle,
      label: "Low Priority"
    },
  };

  const config = priorityConfig[priority];

  return (
    <Card 
      className="p-3 hover:shadow-lg transition-all duration-300 hover:scale-[1.01] shadow-md hover:shadow-xl rounded-xl" 
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        backdropFilter: 'blur(20px)',
        boxShadow: `
          0 2px 4px -1px rgba(0, 0, 0, 0.1),
          0 1px 2px -1px rgba(0, 0, 0, 0.06),
          0 0 0 1px rgba(59, 130, 246, 0.05)
        `
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Image
            src={authorImage}
            alt={author}
            width={28}
            height={28}
            className="rounded-full border border-border/50"
          />
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-foreground text-sm leading-tight" style={{ opacity: 0.95 }}>
              {title}
            </h4>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-xs text-muted-foreground" style={{ opacity: 0.9 }}>{author}</span>
              <span className="text-xs text-muted-foreground" style={{ opacity: 0.9 }}>•</span>
              <span className="text-xs text-muted-foreground" style={{ opacity: 0.9 }}>{date}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Priority Badge */}
          <div className={`px-2 py-1 rounded-md text-xs font-medium ${config.bg} ${config.color} ${config.border} border shadow-sm`}>
            <config.icon className="w-3 h-3 inline mr-1" />
            {priority}
          </div>

          {/* Bookmark */}
          <button
            onClick={() => setBookmarked((v) => !v)}
            className="p-1.5 rounded-md hover:bg-muted transition-all duration-200 hover:shadow-md"
          >
            {bookmarked ? (
              <BookmarkCheck className="w-4 h-4 text-amber-500" />
            ) : (
              <Bookmark className="w-4 h-4 text-muted-foreground" />
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="mb-2">
        <p
          className={`text-xs text-muted-foreground leading-relaxed ${
            isExpanded ? "" : "line-clamp-2"
          }`}
          style={{ opacity: 0.9 }}
        >
          {content}
        </p>

        {content.length > 80 && (
          <button
            onClick={() => setIsExpanded((v) => !v)}
            className="mt-1 text-xs text-admin-primary font-medium flex items-center gap-1 hover:underline hover:shadow-sm px-1 py-0.5 rounded transition-all duration-200"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-2.5 h-2.5" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-2.5 h-2.5" />
                Read more
              </>
            )}
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 border-t border-border/20">
        <div className="flex items-center gap-3 text-xs text-muted-foreground" style={{ opacity: 0.9 }}>
          <div className="flex items-center gap-1">
            <Eye className="w-2.5 h-2.5" />
            {views}
          </div>
          <div className="flex items-center gap-1">
            <User className="w-2.5 h-2.5" />
            {department}
          </div>
        </div>
      </div>
    </Card>
  );
}
