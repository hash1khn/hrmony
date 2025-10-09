import { ArrowUpRight } from "lucide-react";

const ProgressTracker = () => {
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const heights = [40, 60, 50, 55, 85, 45, 40];

  return (
    <div className="bg-card rounded-3xl p-6 h-80">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h3 className="text-xl font-medium mb-1">Progress</h3>
          <p className="text-sm text-muted-foreground">Work Time</p>
          <p className="text-sm text-muted-foreground">this week</p>
        </div>
        <ArrowUpRight className="h-5 w-5 text-muted-foreground" />
      </div>

      <div className="text-5xl font-light mb-2">6.1 h</div>

      <div className="flex items-end justify-between h-32 mt-8 gap-4">
        {days.map((day, idx) => (
          <div key={idx} className="flex-1 flex flex-col items-center gap-2">
            <div className="w-full bg-muted rounded-full relative" style={{ height: `${heights[idx]}%` }}>
              {idx === 4 && (
                <>
                  <div className="absolute inset-0 bg-accent rounded-full" />
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground px-3 py-1 rounded-full text-xs whitespace-nowrap">
                    5h 23m
                  </div>
                </>
              )}
            </div>
            <span className="text-xs text-muted-foreground">{day}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProgressTracker;
