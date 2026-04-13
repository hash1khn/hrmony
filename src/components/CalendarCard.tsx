"use client";

import React from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Gift,
  Palmtree,
  Clock,
  PartyPopper,
  Cake,
  Users,
} from "lucide-react";

const CalendarCard = () => {
  // Month simulation
  const monthDays = Array.from({ length: 30 }, (_, i) => i + 1);

  const events = [
    {
      date: 5,
      type: "birthday",
      title: "Ali Raza's Birthday",
      image: "https://avatar.iran.liara.run/public",
      person: "Ali Raza",
    },
    {
      date: 12,
      type: "holiday",
      title: "Eid Milad-un-Nabi",
    },
    {
      date: 18,
      type: "meeting",
      title: "HR Monthly Review",
    },
    {
      date: 25,
      type: "birthday",
      title: "Ayesha Khan's Birthday",
      image: "https://avatar.iran.liara.run/public/girl",
      person: "Ayesha Khan",
    },
    // Add overlapping events for demonstration
    {
      date: 5,
      type: "holiday",
      title: "Company Anniversary",
    },
    {
      date: 12,
      type: "meeting",
      title: "Team Standup",
    },
  ];

  const eventTypeStyles: Record<string, string> = {
    birthday: "bg-gradient-to-br from-pink-50 to-pink-100 border-pink-200 shadow-pink-100/50",
    holiday: "bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-green-100/50",
    meeting: "bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-blue-100/50",
  };

  const eventIcons: Record<string, React.ReactElement> = {
    birthday: <Cake className="w-4 h-4 text-pink-600" />,
    holiday: <Palmtree className="w-4 h-4 text-green-600" />,
    meeting: <Users className="w-4 h-4 text-blue-600" />,
  };

  const upcomingBirthdays = [
    { name: "Ayesha Khan", date: "Oct 25", image: "https://avatar.iran.liara.run/public/girl" },
    { name: "Ali Raza", date: "Oct 5", image: "https://avatar.iran.liara.run/public" },
  ];

  const upcomingEvents = [
    {
      time: "10:00 AM",
      title: "Weekly Standup",
      description: "Team progress discussion",
      type: "meeting",
    },
    {
      time: "1:00 PM",
      title: "Onboarding Session",
      description: "New employee introduction",
      type: "hr",
    },
  ];

  return (
    <Card className="p-4 sm:p-6 h-full flex flex-col bg-card shadow-sm w-full max-w-4xl mx-auto min-w-0">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-admin-primary/10 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-admin-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">HR Calendar</h2>
            <p className="text-sm text-muted-foreground">
              October 2025 • Today, Oct 17
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between lg:justify-end gap-4">
          {/* Legend */}
          <div className="hidden md:flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 bg-pink-50 px-2 py-1 rounded-md border border-pink-200">
              <div className="w-3 h-3 bg-pink-400 rounded-full flex items-center justify-center text-white">
                <Cake className="w-1.5 h-1.5" />
              </div>
              <span className="text-pink-700 font-medium text-xs">Birthday</span>
            </div>
            <div className="flex items-center gap-1.5 bg-green-50 px-2 py-1 rounded-md border border-green-200">
              <div className="w-3 h-3 bg-green-400 rounded-full flex items-center justify-center text-white">
                <Palmtree className="w-1.5 h-1.5" />
              </div>
              <span className="text-green-700 font-medium text-xs">Holiday</span>
            </div>
            <div className="flex items-center gap-1.5 bg-blue-50 px-2 py-1 rounded-md border border-blue-200">
              <div className="w-3 h-3 bg-blue-400 rounded-full flex items-center justify-center text-white">
                <Users className="w-1.5 h-1.5" />
              </div>
              <span className="text-blue-700 font-medium text-xs">Meeting</span>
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
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto mb-6">
      <div className="grid grid-cols-7 gap-3 text-center p-4 bg-gradient-to-br from-slate-50/50 to-slate-100/30 rounded-2xl border border-slate-200/60 shadow-sm min-w-[620px]">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div
            key={i}
            className="text-xs font-semibold text-[hsl(var(--admin-primary))] py-2 uppercase tracking-wider bg-gradient-to-br from-[hsl(var(--admin-primary))]/10 to-[hsl(var(--admin-primary))]/5 rounded-lg backdrop-blur-sm border border-[hsl(var(--admin-primary))]/20 shadow-sm"
          >
            {d}
          </div>
        ))}

        {monthDays.map((day) => {
          const dayEvents = events.filter((e) => e.date === day);
          const hasEvents = dayEvents.length > 0;
          const primaryEvent = dayEvents[0];
          const hasMultipleEvents = dayEvents.length > 1;
          const isToday = day === 17; // Simulating today

          return (
            <TooltipProvider key={day}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className={`relative rounded-xl py-4 text-sm cursor-pointer border-2 transition-all duration-300 hover:shadow-lg hover:scale-105 min-h-[70px] flex flex-col backdrop-blur-sm ${
                      isToday
                        ? "bg-gradient-to-br from-blue-100 to-blue-200 border-blue-300 shadow-blue-200/50 ring-2 ring-blue-200/50"
                        : hasEvents
                        ? primaryEvent
                          ? eventTypeStyles[primaryEvent.type] + " shadow-lg"
                          : "bg-gradient-to-br from-slate-100/80 to-slate-200/60 border-slate-300/60 shadow-slate-200/50"
                        : "border-slate-200/40 hover:bg-gradient-to-br hover:from-slate-50/80 hover:to-slate-100/60 hover:border-slate-300/60 hover:shadow-slate-200/30"
                    }`}
                  >
                    <div className={`font-semibold transition-colors mb-1 ${
                      isToday 
                        ? "text-blue-800" 
                        : hasEvents 
                          ? "text-slate-800" 
                          : "text-slate-700"
                    }`}>
                      {day}
                    </div>
                    
                    {/* Event indicators */}
                    <div className="flex-1 flex items-center justify-center relative">
                      {hasEvents && (
                        <>
                          {/* Primary event display */}
                          {primaryEvent?.image ? (
                            <div className="flex items-center justify-center">
                              <Image
                                src={primaryEvent.image}
                                alt={primaryEvent.title}
                                width={24}
                                height={24}
                                className="rounded-full border-2 border-white shadow-md"
                              />
                            </div>
                          ) : (
                            <div className="flex items-center justify-center">
                              {eventIcons[primaryEvent?.type || ""]}
                            </div>
                          )}
                          
                          {/* Multiple events indicator */}
                          {hasMultipleEvents && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-orange-400 to-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg ring-1 ring-white/50">
                              +{dayEvents.length - 1}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-xs bg-white/95 backdrop-blur-sm border border-slate-200/60 shadow-xl">
                  {hasEvents ? (
                    <div className="space-y-2">
                      <div className="font-semibold text-sm text-slate-800">Events on {day}</div>
                      {dayEvents.map((event, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs">
                          <div className="flex items-center">{eventIcons[event.type]}</div>
                          <span className="text-slate-700">{event.title}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-600">No events scheduled</div>
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })}
      </div>
      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
        {/* Upcoming Birthdays */}
        <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-5 flex flex-col border border-pink-200 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center">
              <Gift className="w-4 h-4 text-white" />
            </div>
            <p className="font-semibold text-sm text-pink-800">Upcoming Birthdays</p>
          </div>
          <div className="space-y-3">
            {upcomingBirthdays.map((b, i) => (
              <div key={i} className="flex items-center gap-3 bg-white/60 rounded-lg p-3 border border-pink-200/50 hover:bg-white/80 transition-colors">
                <div className="relative">
                  <Image
                    src={b.image}
                    alt={b.name}
                    width={36}
                    height={36}
                    className="rounded-full border-2 border-pink-200 shadow-sm"
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-pink-500 rounded-full flex items-center justify-center">
                    <Cake className="w-2.5 h-2.5 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-pink-900">{b.name}</p>
                  <p className="text-xs text-pink-600 font-medium">{b.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="flex flex-col bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <PartyPopper className="w-4 h-4 text-white" />
              </div>
              <h4 className="text-sm font-semibold text-blue-800">Upcoming Events</h4>
            </div>
            <button className="text-xs text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors">
              View All →
            </button>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {upcomingEvents.map((event, index) => (
              <Card
                key={index}
                className="p-4 bg-white/70 border border-blue-200/50 hover:bg-white/90 transition-all hover:shadow-md rounded-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-xs text-blue-600 mb-2">
                      <Clock className="w-3 h-3" />
                      <span className="font-medium">{event.time}</span>
                    </div>
                    <h5 className="text-sm font-semibold text-blue-900 mb-1">
                      {event.title}
                    </h5>
                    <p className="text-xs text-blue-700">
                      {event.description}
                    </p>
                  </div>
                  <div className="ml-2">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <Users className="w-3 h-3 text-white" />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

    </Card>
  );
};

export default CalendarCard;
