"use client";

// components/KPICard.tsx
import React, { useEffect, useRef, useState } from 'react';

interface KPICardProps {
  title: string;
  value: string | number;
  description?: string;
  trend?: string;
  showProgressBar?: boolean;
  progressValue?: number;
  showDonut?: boolean;
  showVerticalBar?: boolean;
  showSemiCircle?: boolean;
  showSegmentedCircle?: boolean;
  showModernBar?: boolean;
  showQualifiedCandidates?: boolean;
  qualifiedData?: {
    applied: number;
    qualified: number;
  };
  donutData?: {
    present: number;
    absent: number;
  };
  barLabel?: string;
  size?: 'default' | 'small';
  className?: string;
  animate?: boolean;
  animationDelay?: number;
}

const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  description,
  trend,
  showProgressBar = true,
  progressValue,
  showDonut = false,
  showVerticalBar = false,
  showSemiCircle = false,
  showSegmentedCircle = false,
  showModernBar = false,
  showQualifiedCandidates = false,
  qualifiedData,
  // donutData, // Removed as unused
  barLabel = "Satisfied",
  size = 'default',
  className = '',
  animate = true,
  animationDelay = 0,
}) => {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [animatedQualified, setAnimatedQualified] = useState({ applied: 0, qualified: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && animate) {
          setIsVisible(true);
          // Start progress animation after delay
          setTimeout(() => {
            const targetProgress = getProgressValue();
            let start = 0;
            const duration = 1500;
            const increment = targetProgress / (duration / 16);

            const timer = setInterval(() => {
              start += increment;
              if (start >= targetProgress) {
                setAnimatedProgress(targetProgress);
                clearInterval(timer);
              } else {
                setAnimatedProgress(Math.floor(start));
              }
            }, 16);
          }, animationDelay);

          // Animate qualified candidates data
          if (showQualifiedCandidates && qualifiedData) {
            setTimeout(() => {
              let appliedStart = 0;
              let qualifiedStart = 0;
              const appliedEnd = qualifiedData.applied;
              const qualifiedEnd = qualifiedData.qualified;
              const duration = 2000;
              const appliedIncrement = appliedEnd / (duration / 16);
              const qualifiedIncrement = qualifiedEnd / (duration / 16);

              const timer = setInterval(() => {
                appliedStart += appliedIncrement;
                qualifiedStart += qualifiedIncrement;
                
                if (appliedStart >= appliedEnd && qualifiedStart >= qualifiedEnd) {
                  setAnimatedQualified({ applied: appliedEnd, qualified: qualifiedEnd });
                  clearInterval(timer);
                } else {
                  setAnimatedQualified({
                    applied: Math.floor(appliedStart),
                    qualified: Math.floor(qualifiedStart)
                  });
                }
              }, 16);
            }, animationDelay);
          }
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, [animate, animationDelay, showQualifiedCandidates, qualifiedData]);

  const getTrendColor = (trend: string) => {
    if (trend?.startsWith('+') || trend === 'On track') return 'text-chart-1';
    if (trend?.startsWith('-')) return 'text-destructive';
    return 'text-muted-foreground';
  };

  const getValueSize = () => {
    return size === 'small' ? 'text-3xl' : 'text-4xl';
  };

  const getProgressValue = () => {
    if (progressValue !== undefined) return progressValue;
    if (typeof value === 'number') return value;
    if (typeof value === 'string' && value.includes('%')) {
      return parseInt(value.replace('%', ''));
    }
    return 75; // default progress
  };

  const getAnimatedValue = () => {
    if (showSegmentedCircle || showModernBar || showProgressBar || showSemiCircle) {
      return isVisible ? `${animatedProgress}%` : '0%';
    }
    return value;
  };

  // Animated progress bar
  const renderAnimatedProgressBar = () => (
    <div className="mt-4">
      <div className="w-full bg-black/10 rounded-full h-2 overflow-hidden backdrop-blur-sm">
        <div
          className="h-2 rounded-full bg-primary transition-all duration-1000 ease-out group-hover:shadow-lg group-hover:shadow-primary/20"
          style={{ 
            width: isVisible ? `${animatedProgress}%` : '0%',
            transition: 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        />
      </div>
    </div>
  );

  // Animated segmented circle
  const renderSegmentedCircle = () => {
    const totalSegments = 36;
    const filledSegments = Math.round((animatedProgress / 100) * totalSegments);

    return (
      <div className="flex flex-col items-center justify-center py-2">
        <div className="relative w-44 h-44">
          <svg width="176" height="176" viewBox="0 0 176 176" className="transform -rotate-90">
            {Array.from({ length: totalSegments }).map((_, i) => {
              let fillColor = "hsl(var(--muted))";
              if (i < filledSegments) {
                const t = filledSegments > 1 ? i / (filledSegments - 1) : 1;
                fillColor = `hsl(var(--primary) / ${0.3 + t * 0.7})`;
              }

              const angle = i * (360 / totalSegments) - 90;
              return (
                <rect
                  key={i}
                  x="83"
                  y="8"
                  width="10"
                  height="20"
                  rx="5"
                  fill={fillColor}
                  transform={`rotate(${angle} 88 88)`}
                  className="transition-all duration-500"
                  style={{
                    transitionDelay: `${i * 20}ms`,
                    opacity: isVisible ? 1 : 0
                  }}
                />
              );
            })}
          </svg>

          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background: "radial-gradient(closest-side, rgba(255,255,255,0.35), rgba(255,255,255,0) 60%)",
            }}
          />

          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl font-semibold text-foreground transition-all duration-1000">
              {getAnimatedValue()}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // Animated modern bar
  const renderModernBar = () => (
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <div className="mb-2">
          <h3 className="text-sm font-medium text-foreground/60">{title}</h3>
          {description && <div className="text-xs text-foreground/50 mt-1">{description}</div>}
        </div>
        <div className={`font-bold text-foreground ${getValueSize()} tracking-tight transition-all duration-1000`}>
          {getAnimatedValue()}
        </div>
      </div>

      <div className="relative w-16 md:w-20 h-44 md:h-52 ml-4">
        <div className="absolute inset-0 rounded-2xl border border-foreground/10 bg-foreground/[0.03] overflow-hidden">
          <div
            className="absolute top-0 left-0 right-0 transition-all duration-1000 ease-out"
            style={{
              height: isVisible ? `${Math.max(0, 100 - animatedProgress)}%` : '100%',
            }}
          />
          
          {/* Animated filled area */}
          <div
            className="absolute bottom-0 left-0 right-0 transition-all duration-1000 ease-out rounded-t-2xl"
            style={{
              height: isVisible ? `${animatedProgress}%` : '0%',
              background: "hsl(var(--primary))",
            }}
          />
          
          <div
            className="absolute left-0 right-0 pointer-events-none transition-all duration-1000 ease-out"
            style={{
              bottom: isVisible ? `calc(${animatedProgress}% - 2px)` : '-2px',
              height: "28px",
              background: "linear-gradient(180deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0.25) 60%, rgba(255,255,255,0) 100%)",
            }}
          />

          <div className="absolute bottom-2 left-0 right-0 text-center text-white/95 text-xs font-medium">
            {barLabel}
          </div>

          <div
            className="absolute left-1/2 -translate-x-1/2 transition-all duration-1000 ease-out"
            style={{ bottom: isVisible ? `calc(${animatedProgress}% - 16px)` : '-16px' }}
          >
            <div
              className="px-3 py-1 rounded-xl text-xs font-medium text-foreground transition-all duration-500"
              style={{
                background: "linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.9) 65%, rgba(255,255,255,0.82) 100%)",
                boxShadow: "0 10px 22px rgba(0,0,0,0.10)",
                backdropFilter: "blur(3px)",
                opacity: isVisible ? 1 : 0
              }}
            >
              {getAnimatedValue()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Animated qualified candidates
  const renderQualifiedCandidates = () => (
    <div className="text-center">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-semibold text-foreground/80">{title}</h3>
        <button
          aria-label="Open"
          className="w-9 h-9 rounded-full border border-foreground/10 flex items-center justify-center hover:bg-foreground/5 transition-colors"
        >
          <svg className="w-4 h-4 text-foreground/70" viewBox="0 0 24 24" fill="none">
            <path
              d="M7 17L17 7M17 7H9M17 7V15"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="relative w-44 h-44 mx-auto mb-6">
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: "linear-gradient(to bottom, rgba(255,255,255,0.35), transparent 45%, transparent 55%, rgba(0,0,0,0.03))",
          }}
        />
        <svg width="176" height="176" viewBox="0 0 176 176" className="transform -rotate-90">
          {Array.from({ length: 36 }).map((_, i) => {
            const totalSegments = 36;
            const total = (qualifiedData?.applied || 0) + (qualifiedData?.qualified || 0);
            const appliedSegments = total > 0 ? Math.round((qualifiedData!.applied / total) * totalSegments) : 18;
            const qualifiedSegments = total > 0 ? Math.round((qualifiedData!.qualified / total) * totalSegments) : 18;

            let fillColor = "hsl(var(--muted))";
            if (i < appliedSegments) {
              fillColor = "hsl(var(--destructive) / 0.3)";
            } else if (i < appliedSegments + qualifiedSegments) {
              const idx = i - appliedSegments;
              const t = qualifiedSegments > 1 ? idx / (qualifiedSegments - 1) : 1;
              fillColor = `hsl(var(--primary) / ${0.4 + t * 0.6})`;
            }

            const angle = i * (360 / totalSegments) - 90;
            return (
              <rect
                key={i}
                x="82"
                y="12"
                width="12"
                height="14"
                rx="6"
                fill={fillColor}
                transform={`rotate(${angle} 88 88)`}
                className="transition-all duration-1000"
                style={{
                  transitionDelay: `${i * 30}ms`,
                  opacity: isVisible ? 1 : 0
                }}
              />
            );
          })}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm font-medium text-foreground/70">Qualified</span>
          <span className="text-4xl font-semibold text-foreground transition-all duration-1000">
            {isVisible ? animatedQualified.qualified : 0}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full bg-destructive/30" />
          <span className="text-foreground/80">
            Applied: {isVisible ? animatedQualified.applied : 0}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full bg-primary" />
          <span className="text-foreground/80">
            Qualified: {isVisible ? animatedQualified.qualified : 0}
          </span>
        </div>
      </div>
    </div>
  );

  // Animated semi-circle
  const renderSemiCircle = () => (
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <div className={`font-light text-foreground ${getValueSize()} tracking-tight mb-2 transition-all duration-500 group-hover:scale-105`}>
          {getAnimatedValue()}
        </div>
        {description && <p className="text-sm text-foreground/70">{description}</p>}
      </div>

      <div className="relative w-20 h-20 ml-4">
        <svg width="80" height="40" viewBox="0 0 80 40" className="transform">
          <path
            d="M 10 30 A 30 30 0 0 1 70 30"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 10 30 A 30 30 0 0 1 70 30"
            fill="none"
            stroke="#f97316"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${animatedProgress * 1.88} 188`}
            className="transition-all duration-1000 ease-out"
            style={{
              strokeDasharray: isVisible ? `${animatedProgress * 1.88} 188` : '0 188'
            }}
          />
          <text x="40" y="25" textAnchor="middle" className="text-xs font-bold fill-gray-800">
            {getAnimatedValue()}
          </text>
        </svg>
      </div>
    </div>
  );

  // Animated donut chart
  const renderDonut = () => (
    <div className="flex items-center justify-between">
      <div className={`font-light text-foreground ${getValueSize()} tracking-tight transition-all duration-500 group-hover:scale-105`}>
        {value}
      </div>

      <div className="relative">
        <svg
          width={size === 'small' ? '60' : '80'}
          height={size === 'small' ? '60' : '80'}
          viewBox="0 0 100 100"
          className="transform -rotate-90"
        >
          <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="hsl(var(--secondary))"
            strokeWidth="8"
            strokeDasharray={`${animatedProgress * 2.51} ${251 - animatedProgress * 2.51}`}
            className="transition-all duration-1000 ease-out"
            strokeLinecap="round"
            style={{
              strokeDasharray: isVisible ? `${animatedProgress * 2.51} ${251 - animatedProgress * 2.51}` : '0 251'
            }}
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-medium text-foreground transform rotate-90">
            {isVisible ? `${animatedProgress}%` : '0%'}
          </span>
        </div>
      </div>
    </div>
  );

  // Animated vertical bar
  const renderVerticalBar = () => (
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <div className={`font-light text-foreground ${getValueSize()} tracking-tight mb-2 transition-all duration-500 group-hover:scale-105`}>
          {getAnimatedValue()}
        </div>
        {description && <p className="text-sm text-foreground/70">{description}</p>}
      </div>

      <div className="relative w-16 h-20 ml-4">
        <div className="absolute bottom-0 w-full bg-gray-200 rounded-t-lg h-full overflow-hidden">
          <div
            className="absolute bottom-0 w-full bg-yellow-400 rounded-t-lg transition-all duration-1000 ease-out"
            style={{ height: isVisible ? `${animatedProgress}%` : '0%' }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-bold text-gray-800">{getAnimatedValue()}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div 
      ref={cardRef}
      className={`
        frosted-glass rounded-2xl p-6 relative overflow-hidden 
        transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl
        group cursor-pointer
        ${className}
      `}
    >
      {/* Content */}
      <div className="relative z-10">
        {!showQualifiedCandidates && (
          <div className="flex justify-between items-start mb-4">
            <h3 className={`font-semibold text-foreground/80 ${size === 'small' ? 'text-sm' : 'text-base'} tracking-wide transition-all duration-300 group-hover:text-foreground`}>
              {title}
            </h3>
            {trend && (
              <span className={`text-xs px-3 py-1 rounded-full font-semibold border backdrop-blur-sm transition-all duration-300 hover:scale-110 ${getTrendColor(trend)}`}>
                {trend}
              </span>
            )}
          </div>
        )}

        {showQualifiedCandidates ? renderQualifiedCandidates() :
         showSegmentedCircle ? renderSegmentedCircle() :
         showModernBar ? renderModernBar() :
         showVerticalBar ? renderVerticalBar() :
         showSemiCircle ? renderSemiCircle() :
         showDonut ? renderDonut() :
         (
          <div>
            <div className={`font-light text-foreground ${getValueSize()} tracking-tight transition-all duration-500 group-hover:scale-105`}>
              {getAnimatedValue()}
            </div>
            {description && <p className="text-sm text-foreground/70 mt-2">{description}</p>}

            {showProgressBar && renderAnimatedProgressBar()}
          </div>
        )}

        <div className="flex gap-1 mt-6 h-8 items-end">
          {Array.from({ length: 8 }).map((_, i) => {
            // Use a seeded approach to ensure consistent values between server and client
            const seed = i * 0.1 + 0.5; // Create a pseudo-random but deterministic value
            const height = Math.sin(seed) * 30 + 50; // Generate height between 20-80%
            return (
              <div
                key={i}
                className="flex-1 bg-secondary/30 rounded-sm transition-all duration-500 hover:bg-secondary/60 hover:scale-110 group-hover:bg-secondary/50"
                style={{
                  height: `${height}%`,
                  animationDelay: `${i * 100}ms`,
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default KPICard;