"use client";

import { Card } from "@/components/ui/card";
import { Calendar, MapPin } from "lucide-react";

const UpcomingEventsCard = () => {
  const upcomingEvents = [
    {
      name: "Nada Gama",
      date: "Sep 10, Mon",
      bookingStatus: "100%",
      isBooked: true
    },
    {
      name: "Secrete Files",
      date: "Sep 10, Mon", 
      bookingStatus: "50%",
      isBooked: true
    },
    {
      name: "Wayo Live in Concerts",
      date: "Oct 10, Tue",
      bookingStatus: "10%",
      isBooked: true
    },
    {
      name: "Nada Gama - Nuwara",
      date: "Nov 21, Fri",
      bookingStatus: "70%",
      isBooked: true
    },
    {
      name: "Nada Gama",
      date: "Sep 10, Mon",
      bookingStatus: "100%",
      isBooked: true
    }
  ];

  return (
    <Card className="frosted-glass p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              Upcoming Events
            </h2>
          </div>
        </div>
        <button className="text-sm text-red-500 hover:underline font-medium">
          See All
        </button>
      </div>

      {/* Events List */}
      <div className="space-y-3 flex-1">
        {upcomingEvents.map((event, index) => (
          <Card
            key={index}
            className="p-4 bg-gray-100 hover:bg-gray-200 transition-all duration-200 rounded-lg border-0"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900 mb-1">
                  {event.name}
                </h3>
                <p className="text-xs text-gray-600">
                  {event.date}
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  {event.bookingStatus}
                </div>
                <div className="text-xs text-gray-600">
                  Booked
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </Card>
  );
};

export default UpcomingEventsCard;
