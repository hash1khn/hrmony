import React from "react";
import CalendarCard from "@/components/CalendarCard";

export default function SlotCalendarRow({ slot }: { slot?: React.ReactNode }) {
  return (
    <div className={`grid grid-cols-1 ${slot ? "lg:grid-cols-2 " : ""}gap-6 items-stretch`}>
      {slot && <div className="min-w-0">{slot}</div>}
      <div className="min-w-0 w-full">
        <CalendarCard />
      </div>
    </div>
  );
}
