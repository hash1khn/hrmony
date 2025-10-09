"use client";

import { Users, UserPlus, Briefcase } from "lucide-react";

const WelcomeBanner = () => {
  return (
    <div className="space-y-4 sm:space-y-6 pt-4 sm:pt-8 pb-4">
      <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-normal animate-fade-in-up text-center lg:text-left">Welcome in, Khanzai</h2>
      
      {/* Mobile Layout */}
      <div className="block lg:hidden space-y-4">
        {/* Progress Indicators - Mobile */}
        <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
          <div className="flex items-center justify-center gap-2 group cursor-pointer">
            <div className="bg-primary text-primary-foreground px-3 py-2 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-primary/20">
              <span className="text-xs">15%</span>
            </div>
            <span className="text-xs text-foreground/70 transition-all duration-300 group-hover:text-foreground">Interviews</span>
          </div>

          <div className="flex items-center justify-center gap-2 group cursor-pointer">
            <div className="bg-accent text-accent-foreground px-3 py-2 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-accent/20">
              <span className="text-xs">15%</span>
            </div>
            <span className="text-xs text-foreground/70 transition-all duration-300 group-hover:text-foreground">Hired</span>
          </div>

          <div className="flex items-center justify-center gap-2 group cursor-pointer">
            <div className="bg-muted px-3 py-2 rounded-full relative overflow-hidden transition-all duration-300 hover:scale-110 hover:shadow-lg">
              <div 
                className="absolute inset-0 bg-primary opacity-20 transition-all duration-500" 
                style={{
                  background: 'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.1) 5px, rgba(0,0,0,0.1) 10px)',
                  width: '60%'
                }}
              />
              <span className="text-xs relative z-10">60%</span>
            </div>
            <span className="text-xs text-foreground/70 transition-all duration-300 group-hover:text-foreground">Project time</span>
          </div>

          <div className="flex items-center justify-center gap-2">
            <div className="bg-background border border-border px-3 py-2 rounded-full">
              <span className="text-xs">10%</span>
            </div>
            <span className="text-xs text-foreground/70">Output</span>
          </div>
        </div>

        {/* Stats - Mobile */}
        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
          <div className="flex flex-col items-center gap-2">
            <Users className="h-5 w-5 text-muted-foreground" />
            <div className="text-center">
              <div className="text-2xl font-light">78</div>
              <div className="text-xs text-muted-foreground">Employees</div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <UserPlus className="h-5 w-5 text-muted-foreground" />
            <div className="text-center">
              <div className="text-2xl font-light">56</div>
              <div className="text-xs text-muted-foreground">Hirings</div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <Briefcase className="h-5 w-5 text-muted-foreground" />
            <div className="text-center">
              <div className="text-2xl font-light">203</div>
              <div className="text-xs text-muted-foreground">Projects</div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:flex items-center gap-4">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="bg-primary text-primary-foreground px-6 py-3 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-primary/20">
            <span className="text-sm">15%</span>
          </div>
          <span className="text-foreground/70 transition-all duration-300 group-hover:text-foreground">Interviews</span>
        </div>

        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="bg-accent text-accent-foreground px-6 py-3 rounded-full transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-accent/20">
            <span className="text-sm">15%</span>
          </div>
          <span className="text-foreground/70 transition-all duration-300 group-hover:text-foreground">Hired</span>
        </div>

        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="bg-muted px-6 py-3 rounded-full relative overflow-hidden transition-all duration-300 hover:scale-110 hover:shadow-lg">
            <div 
              className="absolute inset-0 bg-primary opacity-20 transition-all duration-500" 
              style={{
                background: 'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.1) 5px, rgba(0,0,0,0.1) 10px)',
                width: '60%'
              }}
            />
            <span className="text-sm relative z-10">60%</span>
          </div>
          <span className="text-foreground/70 transition-all duration-300 group-hover:text-foreground">Project time</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-background border border-border px-6 py-3 rounded-full">
            <span className="text-sm">10%</span>
          </div>
          <span className="text-foreground/70">Output</span>
        </div>

        <div className="ml-auto flex items-center gap-12">
          <div className="flex items-center gap-3">
            <Users className="h-6 w-6 text-muted-foreground" />
            <div>
              <div className="text-4xl font-light">78</div>
              <div className="text-sm text-muted-foreground">Employees</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <UserPlus className="h-6 w-6 text-muted-foreground" />
            <div>
              <div className="text-4xl font-light">56</div>
              <div className="text-sm text-muted-foreground">Hirings</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Briefcase className="h-6 w-6 text-muted-foreground" />
            <div>
              <div className="text-4xl font-light">203</div>
              <div className="text-sm text-muted-foreground">Projects</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner;
