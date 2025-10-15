"use client";

import { Users, UserPlus, Briefcase, Clock, CheckCircle, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";

const WelcomeBanner = () => {
  const { user } = useAuth();
  const { theme, roleData, cssVariables } = useTheme();
  
  const { metrics, stats } = roleData;

  return (
    <div className="py-6" style={cssVariables}>
      <div className="flex items-center justify-between">
        {/* Left Section - Welcome Text and Metrics */}
        <div>
          <motion.h1 
            className="text-5xl font-extralight text-gray-800 mb-6"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Welcome in, <span className="font-bold">{user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : user?.first_name || user?.email || 'User'}</span>
          </motion.h1>
          
          {/* Pill Metrics */}
          <div className="flex items-center gap-3">
            {metrics.map((metric, index) => (
              <motion.div
                key={index}
                className={`px-5 py-2.5 rounded-full text-sm ${
                  metric.active 
                    ? `${theme.primary} text-white` 
                    : 'bg-gray-100 text-gray-600'
                }`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <span className="font-semibold">{metric.value}</span>
                <span className="ml-2 font-normal">{metric.label}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Section - Stats */}
        <div className="flex items-center gap-16">
          {stats.map((stat, index) => {
            // Map string icon names to actual components
            const getIconComponent = (iconName: string) => {
              switch (iconName) {
                case 'Users': return Users;
                case 'UserPlus': return UserPlus;
                case 'Briefcase': return Briefcase;
                case 'Clock': return Clock;
                case 'CheckCircle': return CheckCircle;
                case 'Calendar': return Calendar;
                default: return Users;
              }
            };

            const IconComponent = getIconComponent(stat.icon);

            return (
              <motion.div
                key={index}
                className="flex items-center gap-5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              >
                <IconComponent className={`w-8 h-8 ${theme.primaryText}`} />
                <div>
                  <div className="text-5xl font-light text-gray-800">{stat.value}</div>
                  <div className="text-lg text-gray-500">{stat.label}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner;
