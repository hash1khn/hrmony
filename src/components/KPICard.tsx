"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Users, UserCheck, Calendar, FileText, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import CountUp from "react-countup";

interface KPICardProps {
  title: string;
  value: string | number;
  description: string;
  trend?: string;
  interactiveImage?: "users" | "managers" | "calendar" | "requests" | "payroll" | "custom" | "departments" | "leave-requests";
  customImage?: React.ReactNode;
  onClick?: () => void;
  animate?: boolean;
  animationDelay?: number;
}

const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  description,
  trend,
  interactiveImage,
  customImage,
  onClick,
  animate = true,
  animationDelay = 0,
}) => {
  const numericValue = Number(value);
  const canAnimateNumber =
    typeof value === "number" || (typeof value === "string" && value.trim() !== "" && !Number.isNaN(numericValue));

  const renderInteractiveImage = () => {
    if (customImage) {
      return customImage;
    }

    const iconProps = {
      className: "w-10 h-10 text-white",
    };

    switch (interactiveImage) {
      case "users":
        return (
          <motion.div 
            className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
            style={{
              background: `linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-accent)))`
            }}
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Users {...iconProps} />
            <motion.div 
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full border-2 border-white"
              style={{ backgroundColor: 'hsl(var(--theme-accent))' }}
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.div 
              className="absolute -bottom-1 -left-1 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm"
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: 'hsl(var(--theme-primary))' }}
              ></div>
            </motion.div>
          </motion.div>
        );
      case "managers":
        return (
          <motion.div 
            className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
            style={{
              background: `linear-gradient(135deg, hsl(var(--theme-accent)), hsl(var(--theme-primary)))`
            }}
            whileHover={{ scale: 1.1, rotate: -5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <UserCheck {...iconProps} />
            <motion.div 
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
              style={{ backgroundColor: 'hsl(var(--theme-accent))' }}
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </motion.div>
        );
      case "calendar":
        return (
          <motion.div 
            className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
            style={{
              background: `linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-secondary)))`
            }}
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Calendar {...iconProps} />
            <motion.div 
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
              style={{ backgroundColor: 'hsl(var(--theme-accent))' }}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.div>
        );
      case "requests":
        return (
          <motion.div 
            className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
            style={{
              background: `linear-gradient(135deg, hsl(var(--theme-accent)), hsl(var(--theme-primary)))`
            }}
            whileHover={{ scale: 1.1, rotate: -5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <FileText {...iconProps} />
            <motion.div 
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
              style={{ backgroundColor: 'hsl(var(--admin-primary))' }}
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 180, 360]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            />
          </motion.div>
        );
      case "payroll":
        return (
          <motion.div 
            className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
            style={{
              background: `linear-gradient(135deg, hsl(var(--theme-primary)), hsl(var(--theme-secondary)))`
            }}
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <DollarSign {...iconProps} />
            <motion.div 
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white"
              style={{ backgroundColor: 'hsl(var(--theme-accent))' }}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.div>
        );
      default:
        return (
          <motion.div 
            className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg cursor-pointer"
            style={{
              background: `linear-gradient(135deg, hsl(var(--theme-secondary)), hsl(var(--theme-primary)))`
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Users {...iconProps} />
          </motion.div>
        );
    }
  };


  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 20 } : {}}
      animate={animate ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: animationDelay / 1000, duration: 0.5 }}
      onClick={onClick}
      className="h-full"
    >
      <Card className="h-full p-3 sm:p-5 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 rounded-2xl frosted-glass cursor-default flex flex-col relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-50 to-green-50 rounded-full -translate-y-16 translate-x-16 opacity-30"></div>
        
        {/* Main Content */}
        <div className="flex flex-col sm:flex-row items-start mb-2 sm:mb-4 relative z-10 gap-2 sm:gap-0">
          {/* Interactive Image - Top on mobile, Left on sm+ */}
          {interactiveImage && (
            <div className="mr-0 sm:mr-4 flex-shrink-0 scale-75 sm:scale-100 origin-top-left">
              {renderInteractiveImage()}
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            {/* Title */}
            <h3 className="text-xs sm:text-lg font-semibold text-gray-700 mb-1 sm:mb-3 truncate">{title}</h3>
            
            {/* Value */}
            <div className="text-3xl sm:text-5xl font-bold text-gray-900 mb-1 sm:mb-3">
              {canAnimateNumber ? (
                <CountUp end={numericValue} duration={1.5} separator="," />
              ) : (
                value
              )}
            </div>
            
            {/* Description */}
            <p className="text-xs sm:text-base text-gray-600 mb-2 sm:mb-4 font-medium leading-tight">{description}</p>
            
            {/* Trend */}
            {trend && (
              <div className="flex items-center gap-1 sm:gap-2">
                {trend.includes('+') ? (
                  <TrendingUp className="w-3 h-3 sm:w-5 sm:h-5 text-green-500 flex-shrink-0" />
                ) : trend.includes('-') ? (
                  <TrendingDown className="w-3 h-3 sm:w-5 sm:h-5 text-red-500 flex-shrink-0" />
                ) : null}
                <span className={`text-xs sm:text-base font-semibold ${
                  trend.includes('+') ? "text-green-600" : 
                  trend.includes('-') ? "text-red-600" : 
                  "text-gray-600"
                }`}>
                  {trend}
                </span>
              </div>
            )}
          </div>
        </div>

      </Card>
    </motion.div>
  );
};

export default KPICard;
