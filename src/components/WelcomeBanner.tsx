"use client";

import { useEffect } from "react";
import { Users, UserPlus, Briefcase, Clock, CheckCircle, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { useFeature } from "@/lib/features";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchWelcomeBannerData } from "@/store/slices/dashboardSlice";

const WelcomeBanner = () => {
  const { user } = useAuth();
  const { theme, cssVariables } = useTheme();
  const dispatch = useAppDispatch();
  const { bannerMetrics, bannerStats, bannerLoading } = useAppSelector((s) => s.dashboard);

  const jobsOn = useFeature("recruitment");
  const attendanceOn = useFeature("attendance");
  const leaveOn = useFeature("leave");

  useEffect(() => {
    dispatch(fetchWelcomeBannerData({ role: user?.role, jobsOn, attendanceOn, leaveOn }));
  }, [dispatch, user?.role, jobsOn, attendanceOn, leaveOn]);

  const metrics = bannerMetrics.length > 0
    ? bannerMetrics
    : Array.from({ length: 4 }, (_, index) => ({
        value: bannerLoading ? "—" : "—",
        label: index === 0 ? "Loading" : "Unavailable",
        active: index < 2,
      }));

  const stats = bannerStats.length > 0
    ? bannerStats
    : [
        { icon: "Users" as const, value: "—", label: bannerLoading ? "Loading" : "Unavailable" },
        { icon: "CheckCircle" as const, value: "—", label: bannerLoading ? "Loading" : "Unavailable" },
        { icon: "Briefcase" as const, value: "—", label: bannerLoading ? "Loading" : "Unavailable" },
      ];

  return (
    <div className="py-6" style={cssVariables}>
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
        {/* Left Section - Welcome Text and Metrics */}
        <div className="min-w-0">
          <motion.h1 
            className="text-2xl sm:text-3xl lg:text-5xl font-extralight text-gray-800 mb-4 sm:mb-6 break-words"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Welcome in, <span className="font-bold">{user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : user?.first_name || user?.email || 'User'}</span>
          </motion.h1>
          
          {/* Pill Metrics */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {metrics.map((metric, index) => (
              <motion.div
                key={index}
                className={`px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm ${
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
        <div className="flex flex-row flex-wrap items-center gap-6 sm:gap-8 lg:gap-10 w-full xl:w-auto xl:flex-nowrap xl:shrink-0">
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
                className="flex items-center gap-3 sm:gap-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              >
                <IconComponent className={`w-6 h-6 sm:w-7 sm:h-7 ${theme.primaryText}`} />
                <div>
                  <div className="text-2xl sm:text-3xl lg:text-5xl font-light text-gray-800 leading-none">{stat.value}</div>
                  <div className="text-sm sm:text-base lg:text-lg text-gray-500">{stat.label}</div>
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
