"use client";

import { Users, UserPlus, Briefcase } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";

const WelcomeBanner = () => {
  const { user } = useAuth();
  console.log(user);
  const metrics = [
    { value: "15%", label: "Interviews", active: true },
    { value: "15%", label: "Hired", active: true },
    { value: "60%", label: "Project time", active: false },
    { value: "10%", label: "Output", active: false }
  ];

  const stats = [
    { icon: Users, value: "24", label: "Open Jobs" },
    { icon: UserPlus, value: "15", label: "New Hires" },
    { icon: Briefcase, value: "7", label: "On Leave" }
  ];

  return (
    <div className="py-6">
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
                    ? 'bg-primary text-white' 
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
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              className="flex items-center gap-5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
            >
              <stat.icon className="w-8 h-8 text-gray-400" />
              <div>
                <div className="text-5xl font-light text-gray-800">{stat.value}</div>
                <div className="text-lg text-gray-500">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner;
