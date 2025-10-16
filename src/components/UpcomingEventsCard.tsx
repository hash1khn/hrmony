"use client";

import { ArrowRight } from "lucide-react";

const UpcomingEventsCard = () => {
  const upcomingEvents = [
    {
      name: "Nada Gama",
      date: "Sep 10, Mon",
      bookingStatus: "100%",
      isBooked: true,
      color: "theme-primary",
      iconColor: "text-icon-primary",
      hoverColor: "hover-theme-primary"
    },
    {
      name: "Secrete Files",
      date: "Sep 10, Mon", 
      bookingStatus: "50%",
      isBooked: true,
      color: "theme-secondary",
      iconColor: "text-icon-secondary",
      hoverColor: "hover-theme-secondary"
    },
    {
      name: "Wayo Live in Concerts",
      date: "Oct 10, Tue",
      bookingStatus: "10%",
      isBooked: true,
      color: "theme-primary-dark",
      iconColor: "text-icon-primary",
      hoverColor: "hover-theme-primary"
    },
    {
      name: "Nada Gama - Nuwara",
      date: "Nov 21, Fri",
      bookingStatus: "70%",
      isBooked: true,
      color: "theme-primary",
      iconColor: "text-icon-primary",
      hoverColor: "hover-theme-primary"
    },
    {
      name: "Nada Gama",
      date: "Sep 10, Mon",
      bookingStatus: "100%",
      isBooked: true,
      color: "theme-secondary",
      iconColor: "text-icon-secondary",
      hoverColor: "hover-theme-secondary"
    }
  ];

  return (
    <div className="frosted-glass rounded-3xl p-4 h-full flex flex-col">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground tracking-wide mb-2">Upcoming Events</h3>
        <p className="text-sm text-foreground/70">Scheduled events and bookings</p>
      </div>

      <div className="space-y-3 flex-1">
        {upcomingEvents.map((event, index) => (
          <div 
            key={index}
            className="group block flex-1"
          >
            <div 
              className={`frosted-glass rounded-xl p-4 h-full transition-all duration-300 hover:scale-105 hover:shadow-lg cursor-pointer flex flex-col justify-center group ${event.hoverColor}`}
              style={{
                backgroundColor: `rgba(255, 255, 255, 0.3)`,
                backdropFilter: 'blur(20px)',
                boxShadow: `
                  0 4px 6px -1px rgba(0, 0, 0, 0.1),
                  0 2px 4px -1px rgba(0, 0, 0, 0.06),
                  0 0 0 1px rgba(59, 130, 246, 0.05)
                `
              }}
            >
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <h4 className="text-base font-semibold text-foreground transition-colors duration-200" style={{ opacity: 0.95 }}>
                    {event.name}
                  </h4>
                  <p className="text-sm text-foreground/70 mt-1" style={{ opacity: 0.9 }}>
                    {event.date}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-sm font-semibold text-foreground transition-colors duration-200" style={{ opacity: 0.95 }}>
                    {event.bookingStatus}
                  </div>
                  <div className="text-xs text-foreground/70" style={{ opacity: 0.9 }}>
                    Booked
                  </div>
                </div>

                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ArrowRight className={`w-5 h-5 ${event.iconColor} transition-colors duration-200`} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UpcomingEventsCard;
