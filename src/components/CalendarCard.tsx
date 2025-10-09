"use client";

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
    }
  ];

  return (
    <div className="frosted-glass rounded-2xl p-6 relative overflow-hidden transition-all duration-300 hover:scale-[1.02]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground/80 tracking-wide">September 2024</h3>
          <p className="text-sm text-foreground/70">Today, September 24</p>
        </div>
        <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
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
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-foreground/80 tracking-wide">Upcoming Events</h4>
          <button className="text-xs text-secondary hover:text-secondary/80 transition-colors">
            View All →
          </button>
        </div>

        <div className="space-y-3">
          {upcomingEvents.map((event, index) => (
            <div
              key={index}
              className="group frosted-glass rounded-xl p-4 cursor-pointer hover:scale-[1.02] transition-all duration-300 border-l-4 border-l-secondary"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-3 h-3 ${event.color} rounded-full`} />
                    <span className="text-xs font-medium text-muted-foreground">{event.time}</span>
                  </div>
                  <h5 className="text-sm font-semibold text-foreground mb-1">{event.title}</h5>
                  <p className="text-xs text-muted-foreground">{event.description}</p>
                </div>
                <div className="flex -space-x-2">
                  {[...Array(event.participants)].map((_, i) => (
                    <div
                      key={i}
                      className="w-6 h-6 bg-primary rounded-full border-2 border-background flex items-center justify-center text-xs text-primary-foreground"
                    >
                      {i + 1}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 pt-4 border-t border-white/20">
        <div className="flex gap-2">
          <button className="flex-1 frosted-glass rounded-lg py-2 px-3 text-xs font-medium text-foreground hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Event
          </button>
          <button className="flex-1 frosted-glass rounded-lg py-2 px-3 text-xs font-medium text-foreground hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Schedule
          </button>
        </div>
      </div>
    </div>
  );
};

export default CalendarCard;