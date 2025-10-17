"use client";

import React from 'react';
import { motion } from "framer-motion";
import { 
  Users,
  FileText,
  TrendingUp,
  Target,
  Award,
  Calendar,
  CheckCircle,
  Star,
  Zap,
  BarChart3,
  UserPlus,
  Briefcase,
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  Edit,
  ArrowRight,
  Sparkles,
  Brain,
  Bot,
  Lightbulb
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/auth.types';
import { useTheme } from '@/hooks/useTheme';

export default function HRManagerRecruitment() {
  const { user } = useAuth();
  const { theme, themeClasses, cssVariables } = useTheme();
  
  // Debug theme values
  console.log('Theme values:', { theme, themeClasses, cssVariables });
  
  // Ensure only HR Managers can access this page
  if (user?.role !== UserRole.HR_MANAGER) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </Card>
      </div>
    );
  }

  const upcomingFeatures = [
    {
      title: "AI-Powered Resume Ranking",
      description: "Intelligent resume screening with match percentage against job descriptions",
      icon: Brain,
      color: "blue",
      status: "In Development"
    },
    {
      title: "Job Posting Management",
      description: "Create, manage, and publish job openings across multiple platforms",
      icon: Briefcase,
      color: "green",
      status: "Planned"
    },
    {
      title: "Candidate Pipeline",
      description: "Track candidates through stages: Applied → Shortlisted → Interview → Hired",
      icon: TrendingUp,
      color: "purple",
      status: "In Development"
    },
    {
      title: "Interview Scheduling",
      description: "Automated interview scheduling with calendar integration",
      icon: Calendar,
      color: "orange",
      status: "Planned"
    },
    {
      title: "Talent Analytics",
      description: "Comprehensive recruitment metrics and performance insights",
      icon: BarChart3,
      color: "indigo",
      status: "Planned"
    },
    {
      title: "Collaborative Hiring",
      description: "Team-based candidate evaluation and feedback collection",
      icon: Users,
      color: "pink",
      status: "Planned"
    }
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: "from-blue-500 to-blue-600",
      green: "from-green-500 to-green-600",
      purple: "from-purple-500 to-purple-600",
      orange: "from-orange-500 to-orange-600",
      indigo: "from-indigo-500 to-indigo-600",
      pink: "from-pink-500 to-pink-600"
    };
    return colorMap[color as keyof typeof colorMap] || "from-gray-500 to-gray-600";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "In Development":
        return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100"><Zap className="w-3 h-3 mr-1" />In Development</Badge>;
      case "Planned":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100"><Target className="w-3 h-3 mr-1" />Planned</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8" style={cssVariables}>
      {/* Header */}
      <div className="text-center py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Users className="w-12 h-12 text-white" />
          </div>
          
          <div className="space-y-4">
            <h1 className={`text-4xl font-bold ${themeClasses.primaryText}`}>
              Recruitment Management
            </h1>
            <p className="text-xl text-foreground/70 max-w-2xl mx-auto">
              Advanced AI-powered recruitment tools coming soon to revolutionize your hiring process
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 mt-6">
            <Badge className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 text-sm">
              <Sparkles className="w-4 h-4 mr-2" />
              Coming Soon
            </Badge>
          </div>
        </motion.div>
      </div>

      {/* Feature Preview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {upcomingFeatures.map((feature, index) => {
          const IconComponent = feature.icon;
          const useThemeColors = index % 2 === 0; // Alternate between theme colors and white
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index, duration: 0.5 }}
            >
              <Card 
                className={`hover:shadow-lg transition-all duration-300 group ${
                  useThemeColors 
                    ? `frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-current ${themeClasses.primaryText}` 
                    : `text-white border-current shadow-lg`
                }`}
                style={!useThemeColors ? { backgroundColor: theme.primaryColor } : {}}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 ${
                      useThemeColors 
                        ? `${theme.primary} rounded-lg flex items-center justify-center` 
                        : 'bg-white/20 rounded-lg flex items-center justify-center'
                    }`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    {getStatusBadge(feature.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <CardTitle className={`text-lg ${useThemeColors ? themeClasses.primaryText : 'text-white'}`}>
                    {feature.title}
                  </CardTitle>
                  <CardDescription className={`text-sm ${useThemeColors ? 'text-foreground/80' : 'text-white/80'}`}>
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* AI-Powered Features Highlight */}
      <Card className={`frosted-glass ${themeClasses.gradientCard} border-l-4 border-l-current ${themeClasses.primaryText}`}>
        <CardContent className="p-8">
          <div className="text-center space-y-6">
            <div className={`w-16 h-16 ${theme.primary} rounded-full flex items-center justify-center mx-auto`}>
              <Bot className="w-8 h-8 text-white" />
            </div>
            
            <div className="space-y-3">
              <h2 className={`text-2xl font-bold ${themeClasses.primaryText}`}>
                AI-Powered Recruitment
              </h2>
              <p className="text-foreground/80 max-w-2xl mx-auto">
                Our upcoming recruitment system will leverage advanced AI to streamline your hiring process, 
                from intelligent resume screening to automated candidate matching.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto">
                  <Brain className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className={`font-semibold ${themeClasses.primaryText}`}>Smart Screening</h3>
                <p className="text-sm text-foreground/80">AI-powered resume analysis and ranking</p>
              </div>
              
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
                  <Target className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className={`font-semibold ${themeClasses.primaryText}`}>Perfect Matching</h3>
                <p className="text-sm text-foreground/80">Match percentage with job descriptions</p>
              </div>
              
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto">
                  <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className={`font-semibold ${themeClasses.primaryText}`}>Pipeline Management</h3>
                <p className="text-sm text-foreground/80">Track candidates through hiring stages</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Benefits Section */}
      <div className="grid grid-cols-1 gap-6">
        <Card 
          className="text-white border-current shadow-lg"
          style={{ backgroundColor: theme.primaryColor }}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Lightbulb className="w-5 h-5 text-yellow-400" />
              Key Benefits
            </CardTitle>
            <CardDescription className="text-white/80">What you can expect from our recruitment system</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-sm text-white/90">Reduce time-to-hire by 60%</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-sm text-white/90">Improve candidate quality with AI matching</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-sm text-white/90">Automated interview scheduling</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-sm text-white/90">Comprehensive recruitment analytics</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-sm text-white/90">Collaborative hiring workflows</span>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
