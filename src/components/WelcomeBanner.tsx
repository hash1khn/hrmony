"use client";

import { Calendar, Settings, BarChart3, Bell } from "lucide-react";
import { motion } from "framer-motion";

const WelcomeBanner = () => {
  return (
    <div className="space-y-4 sm:space-y-6 pt-4 sm:pt-8 pb-4">
      <motion.h2 
        className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-normal text-center lg:text-left"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        Welcome In, <span className="text-black font-bold">Khanzai !</span>
      </motion.h2>
      
      {/* Mobile Layout */}
      <div className="block lg:hidden space-y-4">
        {/* Today's Summary - Mobile */}
        <motion.div
          className="max-w-lg mx-auto text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
           <p className="text-base text-muted-foreground text-left">
             Today&#39;s agenda: <span className="text-blue-600 font-medium">3 meetings</span>, <span className="text-green-600 font-medium">5 deadlines</span>, <span className="text-purple-600 font-medium">2 high priorities</span>
             <br />
             and <span className="text-amber-600 font-medium">7 completed tasks</span>.
           </p>
        </motion.div>

        {/* Status Message - Mobile */}
        <motion.div
          className="max-w-lg mx-auto text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
           <p className="text-sm text-muted-foreground">
             Today&#39;s focus: <span className="text-blue-600 font-medium">3 meetings</span>, <span className="text-green-600 font-medium">5 deadlines</span>, and <span className="text-purple-600 font-medium">2 high priorities</span>.
           </p>
        </motion.div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:flex items-center justify-between">
        {/* Today's Summary - Desktop */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
           <p className="text-xl text-muted-foreground text-left">
             Today&#39;s agenda: <span className="text-blue-600 font-medium">3 meetings</span>, <span className="text-green-600 font-medium">5 deadlines</span>, <span className="text-purple-600 font-medium">2 high priorities</span>
             <br />
             and <span className="text-amber-600 font-medium">7 completed tasks</span>.
           </p>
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
