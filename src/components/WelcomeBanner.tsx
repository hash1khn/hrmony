"use client";

import { Calendar, Settings, BarChart3, Bell } from "lucide-react";
import { motion } from "framer-motion";

const WelcomeBanner = () => {
  return (
    <div className="space-y-4 sm:space-y-6 pt-4 sm:pt-8 pb-4">
      
      {/* Mobile Layout */}
      <div className="block lg:hidden space-y-4">
        {/* Status Indicators - Mobile */}
        <div className="flex items-center justify-center gap-6">
          <motion.div 
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-light">12</div>
                <div className="text-xs text-muted-foreground">Pending Leaves</div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-light">8</div>
                <div className="text-xs text-muted-foreground">Open Tickets</div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-light">5</div>
                <div className="text-xs text-muted-foreground">Payroll Approvals</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:flex items-center justify-between">
        {/* Welcome Text - Desktop */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-normal">
            Welcome In, <span className="text-black font-bold">Khanzai !</span>
          </h2>
        </motion.div>

        {/* Status Indicators - Desktop */}
        <div className="flex items-center gap-8">
          <motion.div 
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-3xl font-light">12</div>
                <div className="text-sm text-muted-foreground">Pending Leaves</div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-3xl font-light">8</div>
                <div className="text-sm text-muted-foreground">Open Tickets</div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <div className="flex items-center gap-3">
              <BarChart3 className="h-5 w-5 text-muted-foreground" />
              <div>
                <div className="text-3xl font-light">5</div>
                <div className="text-sm text-muted-foreground">Payroll Approvals</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner;
