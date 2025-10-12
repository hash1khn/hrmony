"use client";

import { Card } from "@/components/ui/card";
import { Calendar, ChevronLeft, ChevronRight, Plus, Clock } from "lucide-react";

const CalendarCard = () => {
  const currentWeek = [
    { day: 'Mon', date: 22, events: 2 },
    { day: 'Tue', date: 23, events: 1 },
    { day: 'Wed', date: 24, events: 0, current: true },
    { day: 'Thu', date: 25, events: 3 },
    { day: 'Fri', date: 26, events: 1 },
    { day: 'Sat', date: 27, events: 0 },
  ];

  const upcomingEvents = [
    {
      time: '8:00 AM',
      title: 'Weekly Team Sync',
      description: 'Discuss progress on projects',
      participants: 3,
      type: 'team',
      color: 'bg-secondary'
    },
    {
      time: '11:00 AM', 
      title: 'Onboarding Session',
      description: 'Introduction for new hires',
      participants: 2,
      type: 'hr',
      color: 'bg-accent'
    },
    {
      time: '2:00 PM',
      title: 'Performance Review',
      description: 'Quarterly assessment meeting',
      participants: 1,
      type: 'review',
      color: 'bg-green-400'
    },
    {
      time: '4:30 PM',
      title: 'Client Meeting',
      description: 'Project status update with stakeholders',
      participants: 4,
      type: 'client',
      color: 'bg-blue-500'
    }
  ];

  return (
    <Card className="frosted-glass p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-admin-primary/10 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-admin-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Calendar
            </h2>
            <p className="text-sm text-muted-foreground">
              September 2024 • Today, September 24
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <button className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Week Grid */}
      <div className="grid grid-cols-7 gap-1 mb-6">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <div key={`day-${index}`} className="text-center text-xs font-medium text-muted-foreground py-2">
            {day}
          </div>
        ))}
        {currentWeek.map((item, idx) => (
          <div
            key={idx}
            className={`relative p-2 rounded-lg text-center cursor-pointer transition-all duration-200 ${
              item.current
                ? 'bg-secondary text-secondary-foreground shadow-lg scale-105'
                : 'hover:bg-white/10'
            }`}
          >
            <div className="text-sm font-medium mb-1">{item.date}</div>
            <div className="text-xs opacity-70">{item.day}</div>
            {item.events > 0 && (
              <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex gap-1">
                {[...Array(item.events)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 h-1 rounded-full ${
                      item.current ? 'bg-secondary-foreground' : 'bg-secondary'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Upcoming Events */}
      <div className="space-y-4 flex-1">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-foreground">Upcoming Events</h4>
          <button className="text-xs text-admin-primary hover:underline font-medium">
            View All →
          </button>
        </div>

        <div className="space-y-3">
          {upcomingEvents.slice(0, 4).map((event, index) => (
            <Card
              key={index}
              className="p-3 hover:shadow-sm transition-all duration-200 border-l-3 border-l-admin-primary/30 hover:border-l-admin-primary/50"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                backdropFilter: 'blur(20px)'
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-2 h-2 ${event.color} rounded-full`} />
                    <span className="text-xs font-medium text-muted-foreground flex items-center gap-1" style={{ opacity: 0.9 }}>
                      <Clock className="w-3 h-3" />
                      {event.time}
                    </span>
                  </div>
                  <h5 className="text-sm font-semibold text-foreground mb-1" style={{ opacity: 0.95 }}>{event.title}</h5>
                  <p className="text-xs text-muted-foreground" style={{ opacity: 0.9 }}>{event.description}</p>
                </div>
                <div className="flex -space-x-1">
                  {[...Array(event.participants)].map((_, i) => (
                    <div
                      key={i}
                      className="w-5 h-5 bg-primary rounded-full border border-background flex items-center justify-center text-xs text-primary-foreground"
                    >
                      {i + 1}
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-4 pt-3 border-t border-border/30">
        <div className="flex gap-2">
          <button className="flex-1 bg-admin-primary/10 hover:bg-admin-primary/20 text-admin-primary rounded-lg py-2 px-3 text-xs font-medium transition-all duration-200 flex items-center justify-center gap-1">
            <Plus className="w-3 h-3" />
            Add Event
          </button>
          <button className="flex-1 bg-muted/50 hover:bg-muted text-foreground rounded-lg py-2 px-3 text-xs font-medium transition-all duration-200 flex items-center justify-center gap-1">
            <Calendar className="w-3 h-3" />
            Schedule
          </button>
        </div>
      </div>
    </Card>
  );
};

export default CalendarCard;