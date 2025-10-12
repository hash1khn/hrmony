"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Info } from "lucide-react";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

interface KPICardProps {
  title: string;
  value: string;
  description: string;
  trend?: string;
  progressValue?: number;
  interactiveElement?: "sparkline" | "donut" | "modal";
  onSegmentClick?: (status: string) => void;
  onClick?: () => void;
  animate?: boolean;
  animationDelay?: number;
}

const COLORS = ["hsl(var(--admin-primary))", "hsl(var(--admin-accent))"];

const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  description,
  trend,
  progressValue = 0,
  interactiveElement,
  onSegmentClick,
  onClick,
  animate = true,
  animationDelay = 0,
}) => {
  const [showModal, setShowModal] = useState(false);

  // Dummy data for sparkline and donut
  const sparklineData = [
    { name: "Jan", value: 30 },
    { name: "Feb", value: 50 },
    { name: "Mar", value: 70 },
    { name: "Apr", value: 80 },
    { name: "May", value: 90 },
    { name: "Jun", value: 100 },
  ];

  const donutData = [
    { name: "Active", value: 80 },
    { name: "Inactive", value: 20 },
  ];

  const renderInteractiveElement = () => {
    switch (interactiveElement) {
      case "sparkline":
        return (
          <div className="w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparklineData}>
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--admin-primary))"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        );

      case "donut":
        return (
          <div className="w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  innerRadius={20}
                  outerRadius={35}
                  dataKey="value"
                  onClick={(data) => {
                    if (onSegmentClick) onSegmentClick(data.name);
                  }}
                >
                  {donutData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      className="cursor-pointer transition-transform hover:scale-105"
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        );

      case "modal":
        return (
          <>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 text-sm bg-admin-primary text-admin-primary-foreground rounded-xl hover:bg-admin-primary/90 transition"
            >
              View Details
            </button>

            {showModal && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-2xl shadow-xl w-80 text-center">
                  <h3 className="text-lg font-semibold mb-2">Payroll Cycle Q4</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    65% of payments processed. 3 pending verifications.
                  </p>
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-3 py-1 text-sm bg-gray-800 text-white rounded-xl hover:bg-gray-900"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </>
        );

      default:
        return null;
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
      <Card className="h-full p-5 hover:shadow-lg transition rounded-2xl bg-white/40 backdrop-blur-sm border border-gray-200 cursor-default flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold text-gray-800">{title}</h3>
          <Info className="w-4 h-4 text-gray-400" />
        </div>
        
        {/* Main Value */}
        <div className="text-3xl font-bold text-gray-900 mb-2">{value}</div>
        
        {/* Description */}
        <p className="text-sm text-gray-500 mb-2 flex-grow">{description}</p>
        
        {/* Trend */}
        {trend && <p className="text-sm mb-3 text-admin-primary">{trend}</p>}

        {/* Interactive Element - Fixed Height Container */}
        <div className="h-24 flex items-center justify-center">
          {renderInteractiveElement()}
        </div>
      </Card>
    </motion.div>
  );
};

export default KPICard;
