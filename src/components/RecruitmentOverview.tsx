"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, UserCheck, Brain, TrendingUp, Star, Award, Target, Zap } from "lucide-react";

const RecruitmentOverview = () => {
  // Sample pipeline data
  const pipelineData = [
    { stage: "Applied", count: 45, color: "bg-blue-500" },
    { stage: "Shortlisted", count: 18, color: "bg-yellow-500" },
    { stage: "Interview", count: 8, color: "bg-orange-500" },
    { stage: "Hired", count: 3, color: "bg-green-500" }
  ];

  // Sample top candidates
  const topCandidates = [
    {
      name: "Sarah Johnson",
      position: "Senior Developer",
      score: 95,
      skills: ["React", "Node.js", "TypeScript"],
      experience: "5 years",
      status: "Interview Scheduled"
    },
    {
      name: "Michael Chen",
      position: "Product Manager",
      score: 92,
      skills: ["Product Strategy", "Agile", "Analytics"],
      experience: "7 years",
      status: "Shortlisted"
    },
    {
      name: "Emily Rodriguez",
      position: "UX Designer",
      score: 89,
      skills: ["Figma", "User Research", "Prototyping"],
      experience: "4 years",
      status: "Applied"
    }
  ];

  // Sample skill analytics
  const skillAnalytics = [
    { skill: "JavaScript", match: 85, demand: "High" },
    { skill: "React", match: 78, demand: "High" },
    { skill: "Python", match: 65, demand: "Medium" },
    { skill: "AWS", match: 72, demand: "High" },
    { skill: "Docker", match: 58, demand: "Medium" }
  ];

  const getDemandBadge = (demand: string) => {
    switch (demand) {
      case "High":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">High</Badge>;
      case "Medium":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Medium</Badge>;
      case "Low":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Low</Badge>;
      default:
        return <Badge variant="secondary">{demand}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Interview Scheduled":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">Interview</Badge>;
      case "Shortlisted":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Shortlisted</Badge>;
      case "Applied":
        return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">Applied</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Pipeline Overview - Compact */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {pipelineData.map((stage, index) => (
          <Card key={index} className="p-4 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
            <div className="text-center">
              <div className={`w-10 h-10 ${stage.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                <Users className="w-5 h-5 text-white" />
              </div>
              <div className="text-xl font-bold text-gray-900 mb-1">{stage.count}</div>
              <div className="text-xs text-gray-600">{stage.stage}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Top Candidates - Compact */}
      <Card className="frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Star className="w-4 h-4" />
            Top Candidates
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topCandidates.slice(0, 3).map((candidate, index) => (
              <div key={index} className="p-3 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-lg border-l-4 border-l-blue-500">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-medium text-gray-900 text-sm">{candidate.name}</h4>
                    <p className="text-xs text-gray-600">{candidate.position}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-yellow-500" />
                      <span className="font-bold text-gray-900 text-sm">{candidate.score}</span>
                    </div>
                    {getStatusBadge(candidate.status)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {candidate.skills.slice(0, 2).map((skill, skillIndex) => (
                    <Badge key={skillIndex} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Brain className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">AI Insights</p>
              <p className="text-lg font-bold text-gray-900">JavaScript & React in high demand</p>
            </div>
          </div>
        </Card>
        <Card className="p-4 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Recommendation</p>
              <p className="text-lg font-bold text-gray-900">Focus on full-stack developers</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RecruitmentOverview;
