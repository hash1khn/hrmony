"use client";

import { Card } from "@/components/ui/card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

const CalendarCard = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedRange, setSelectedRange] = useState<{start: Date | null, end: Date | null}>({start: null, end: null});

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ['S', 'T', 'W', 'T', 'F', 'S', 'S'];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Previous month days
    const prevMonth = new Date(year, month - 1, 0);
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: prevMonth.getDate() - i,
        isCurrentMonth: false,
        isToday: false,
        hasEvent: false
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const dayDate = new Date(year, month, i);
      const today = new Date();
      days.push({
        date: i,
        isCurrentMonth: true,
        isToday: dayDate.toDateString() === today.toDateString(),
        hasEvent: i === 1 || i === 7 || i === 14 || i === 25 || i === 29
      });
    }

    // Next month days
    const remainingDays = 42 - days.length; // 6 rows * 7 days
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: i,
        isCurrentMonth: false,
        isToday: false,
        hasEvent: false
      });
    }

    return days;
  };

  const handleDateClick = (day: any) => {
    if (!day.isCurrentMonth) return;
    
    const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day.date);
    setSelectedDate(clickedDate);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  const days = getDaysInMonth(currentMonth);

  return (
    <Card 
      className="bg-white/90 backdrop-blur-sm shadow-xl rounded-2xl p-6 h-full flex flex-col"
      style={{ 
        border: '2px solid hsl(var(--primary))'
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={() => navigateMonth('prev')}
          className="text-lg transition-colors"
          style={{ color: 'hsl(var(--primary))' }}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'hsl(var(--accent))'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'hsl(var(--primary))'; }}
        >
          (
        </button>
        
        <h2 className="text-lg font-bold" style={{ color: 'hsl(var(--primary))' }}>
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h2>
        
        <button 
          onClick={() => navigateMonth('next')}
          className="text-lg transition-colors"
          style={{ color: 'hsl(var(--primary))' }}
          onMouseEnter={(e) => { e.currentTarget.style.color = 'hsl(var(--accent))'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = 'hsl(var(--primary))'; }}
        >
          )
          </button>
      </div>

      {/* Days of Week */}
      <div className="grid grid-cols-7 gap-1 mb-4">
        {dayNames.map((day, index) => (
          <div
            key={index}
            className="text-center text-xs font-semibold py-1"
            style={{ color: 'hsl(var(--accent))' }}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 mb-6 flex-1">
        {days.map((day, index) => {
          const isSelected = selectedDate && 
            selectedDate.getDate() === day.date && 
            selectedDate.getMonth() === currentMonth.getMonth();
          
          const isInRange = selectedRange.start && selectedRange.end &&
            day.isCurrentMonth &&
            day.date >= selectedRange.start.getDate() &&
            day.date <= selectedRange.end.getDate();

          return (
            <div
              key={index}
              className={`
                relative aspect-square flex items-center justify-center cursor-pointer transition-all duration-200 rounded-full
                ${!day.isCurrentMonth ? 'text-gray-400' : ''}
                ${isSelected ? 'text-white' : ''}
              `}
              style={{
                color: !day.isCurrentMonth ? '#9CA3AF' : isSelected ? 'white' : 'hsl(var(--primary))',
                backgroundColor: isSelected
                  ? 'hsl(var(--accent))'
                  : isInRange && !isSelected
                  ? 'color-mix(in oklab, hsl(var(--accent)) 20%, transparent)'
                  : 'transparent'
              }}
              onMouseEnter={(e) => {
                if (day.isCurrentMonth && !isSelected) {
                  e.currentTarget.style.backgroundColor = 'color-mix(in oklab, hsl(var(--accent)) 12%, transparent)';
                }
              }}
              onMouseLeave={(e) => {
                if (day.isCurrentMonth && !isSelected) {
                  e.currentTarget.style.backgroundColor = isInRange ? 'color-mix(in oklab, hsl(var(--accent)) 20%, transparent)' : 'transparent';
                }
              }}
              onClick={() => handleDateClick(day)}
            >
              <span className="text-xs font-medium">{day.date}</span>
              {day.hasEvent && (
                <div
                  className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 rounded-full"
                  style={{ backgroundColor: 'hsl(var(--accent))' }}
                ></div>
              )}
                    </div>
          );
        })}
      </div>

      {/* Apply Button */}
      <button
        className="w-full text-white font-bold py-2 px-3 rounded-lg transition-colors text-sm"
        style={{ backgroundColor: 'hsl(var(--primary))' }}
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'hsl(var(--accent))'; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'hsl(var(--primary))'; }}
      >
        Apply
      </button>
    </Card>
  );
};

export default CalendarCard;