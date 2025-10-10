"use client";

// components/KPICard.tsx
import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useAnimation } from 'framer-motion';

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
  const isInView = useInView(cardRef, { once: true, margin: "-100px" });
  const controls = useAnimation();

  useEffect(() => {
    if (isInView && animate) {
      setIsVisible(true);
      
      // Animate card entrance
      controls.start({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          duration: 0.6,
          delay: animationDelay / 1000,
          ease: [0.25, 0.46, 0.45, 0.94] // easeOut
        }
      });

      // Animate progress values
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

          const qualifiedTimer = setInterval(() => {
            appliedStart += appliedIncrement;
            qualifiedStart += qualifiedIncrement;
            
            if (appliedStart >= appliedEnd && qualifiedStart >= qualifiedEnd) {
              setAnimatedQualified({ applied: appliedEnd, qualified: qualifiedEnd });
              clearInterval(qualifiedTimer);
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
  }, [isInView, animate, animationDelay, showQualifiedCandidates, qualifiedData, controls]);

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

  // Animated modern bar - User Survey Results style
  const renderModernBar = () => (
    <div className="flex items-start justify-between">
      {/* Left side content */}
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
        {description && <div className="text-sm text-foreground/60 mb-4">{description}</div>}
        <div className="text-4xl font-bold text-foreground">{getAnimatedValue()}</div>
      </div>

      {/* Right side progress bar */}
      <div className="flex flex-col items-center ml-6">
        {/* Progress bar container */}
        <div className="relative w-20 h-48 bg-white/20 rounded-2xl border-2 border-white/40 overflow-hidden">
          {/* Filled section */}
          <div 
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-primary via-primary/90 to-primary/80 rounded-b-2xl transition-all duration-1000 ease-out"
            style={{ height: isVisible ? `${animatedProgress}%` : '0%' }}
          >
            {/* Label at bottom of filled section */}
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-white text-xs font-medium text-center">
              {barLabel}
            </div>
          </div>

          {/* Unfilled section with diagonal pattern */}
          <div 
            className="absolute top-0 left-0 right-0 bg-white/40 rounded-t-2xl"
            style={{ height: isVisible ? `${Math.max(0, 100 - animatedProgress)}%` : '100%' }}
          >
            {/* Diagonal lines pattern */}
            <div className="w-full h-full opacity-60" 
              style={{
                backgroundImage: `repeating-linear-gradient(
                  45deg,
                  transparent,
                  transparent 1px,
                  rgba(0,0,0,0.2) 1px,
                  rgba(0,0,0,0.2) 3px
                )`
              }}
            />
          </div>

          {/* Percentage overlay */}
          <div 
            className="absolute left-1/2 transform -translate-x-1/2 transition-all duration-1000 ease-out"
            style={{ 
              bottom: isVisible ? `calc(${animatedProgress}% - 16px)` : '-16px',
              opacity: isVisible ? 1 : 0
            }}
          >
            <div className="bg-white/40 backdrop-blur-lg rounded-full px-6 py-2 shadow-xl border border-white/20 min-w-[90px] flex items-center justify-center">
              <span className="text-sm font-semibold text-foreground/90 text-center">{getAnimatedValue()}</span>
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
    <motion.div 
      ref={cardRef}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={controls}
      className={`
        frosted-glass rounded-2xl p-6 relative overflow-hidden 
        transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl
        group cursor-pointer
        ${className}
      `}
      whileHover={{ 
        scale: 1.02,
        transition: { duration: 0.2, ease: "easeOut" }
      }}
      whileTap={{ scale: 0.98 }}
    >
      {/* Content */}
      <div className="relative z-10">
        {!showQualifiedCandidates && !showModernBar && (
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
            <motion.div 
              className={`font-light text-foreground ${getValueSize()} tracking-tight transition-all duration-500 group-hover:scale-105`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={isInView ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
              transition={{ 
                duration: 0.6, 
                delay: (animationDelay / 1000) + 0.3,
                ease: "easeOut"
              }}
            >
              {getAnimatedValue()}
            </motion.div>
            {description && (
              <motion.p 
                className="text-sm text-foreground/70 mt-2"
                initial={{ opacity: 0, y: 10 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ 
                  duration: 0.5, 
                  delay: (animationDelay / 1000) + 0.5,
                  ease: "easeOut"
                }}
              >
                {description}
              </motion.p>
            )}

            {showProgressBar && renderAnimatedProgressBar()}
          </div>
        )}

        <motion.div 
          className="flex gap-1 mt-6 h-8 items-end"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ 
            duration: 0.6, 
            delay: (animationDelay / 1000) + 0.7,
            ease: "easeOut"
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => {
            // Use a seeded approach to ensure consistent values between server and client
            const seed = i * 0.1 + 0.5; // Create a pseudo-random but deterministic value
            const height = Math.sin(seed) * 30 + 50; // Generate height between 20-80%
            return (
              <motion.div
                key={i}
                className="flex-1 bg-secondary/30 rounded-sm transition-all duration-500 hover:bg-secondary/60 hover:scale-110 group-hover:bg-secondary/50"
                style={{
                  height: `${height}%`,
                }}
                initial={{ scaleY: 0, opacity: 0 }}
                animate={isInView ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
                transition={{ 
                  duration: 0.4, 
                  delay: (animationDelay / 1000) + 0.8 + (i * 0.1),
                  ease: "easeOut"
                }}
                whileHover={{ 
                  scaleY: 1.1,
                  transition: { duration: 0.2 }
                }}
              />
            );
          })}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default KPICard;