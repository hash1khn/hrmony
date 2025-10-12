

"use client";
import { ArrowUpRight, Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

const TimeTracker = () => {
  return (
    <div className="bg-card rounded-3xl p-6 h-80 flex flex-col">
      <div className="flex items-start justify-between mb-8">
        <h3 className="text-xl font-medium text-foreground">Time tracker</h3>
        <ArrowUpRight className="h-5 w-5 text-icon-muted hover:text-icon-accent transition-colors duration-200 cursor-pointer" />
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="80"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-theme-muted"
            />
            <circle
              cx="96"
              cy="96"
              r="80"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 80 * 0.35} ${2 * Math.PI * 80}`}
              className="text-theme-accent"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-light text-foreground">02:35</div>
            <div className="text-sm text-muted-foreground">Work Time</div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <Button variant="ghost" size="icon" className="rounded-full hover-theme-primary">
          <Play className="h-5 w-5 text-icon-primary hover:text-icon-accent transition-colors duration-200" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full hover-theme-secondary">
          <Pause className="h-5 w-5 text-icon-secondary hover:text-icon-accent transition-colors duration-200" />
        </Button>
        <Button variant="default" size="icon" className="rounded-full bg-theme-primary hover:bg-theme-secondary transition-colors duration-200">
          <RotateCcw className="h-5 w-5 text-white" />
        </Button>
      </div>
    </div>
  );
};

export default TimeTracker;
