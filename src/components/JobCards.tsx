"use client";

import React from 'react';
import { Briefcase, MapPin, Clock, Users, TrendingUp, Eye } from 'lucide-react';

interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract';
  applicants: number;
  postedDate: string;
  salary: string;
  status: 'Open' | 'Closed' | 'On Hold';
  priority: 'High' | 'Medium' | 'Low';
}

const JobCards: React.FC = () => {
  const jobs: Job[] = [
    {
      id: '1',
      title: 'Senior Software Engineer',
      department: 'Engineering',
      location: 'San Francisco, CA',
      type: 'Full-time',
      applicants: 24,
      postedDate: '2 days ago',
      salary: '$120k - $150k',
      status: 'Open',
      priority: 'High'
    },
    {
      id: '2',
      title: 'Marketing Manager',
      department: 'Marketing',
      location: 'New York, NY',
      type: 'Full-time',
      applicants: 18,
      postedDate: '1 week ago',
      salary: '$80k - $100k',
      status: 'Open',
      priority: 'Medium'
    },
    {
      id: '3',
      title: 'UX Designer',
      department: 'Design',
      location: 'Remote',
      type: 'Contract',
      applicants: 32,
      postedDate: '3 days ago',
      salary: '$70k - $90k',
      status: 'Open',
      priority: 'High'
    },
    {
      id: '4',
      title: 'Data Analyst',
      department: 'Analytics',
      location: 'Austin, TX',
      type: 'Full-time',
      applicants: 15,
      postedDate: '5 days ago',
      salary: '$65k - $85k',
      status: 'On Hold',
      priority: 'Low'
    },
    {
      id: '5',
      title: 'Sales Representative',
      department: 'Sales',
      location: 'Chicago, IL',
      type: 'Full-time',
      applicants: 28,
      postedDate: '1 day ago',
      salary: '$50k - $70k + Commission',
      status: 'Open',
      priority: 'High'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open': return 'bg-green-500/20 text-green-600 border-green-500/30';
      case 'Closed': return 'bg-red-500/20 text-red-600 border-red-500/30';
      case 'On Hold': return 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30';
      default: return 'bg-gray-500/20 text-gray-600 border-gray-500/30';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-500/20 text-red-600';
      case 'Medium': return 'bg-yellow-500/20 text-yellow-600';
      case 'Low': return 'bg-green-500/20 text-green-600';
      default: return 'bg-gray-500/20 text-gray-600';
    }
  };

  return (
    <div className="frosted-glass rounded-3xl p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground tracking-wide">Open Job Positions</h3>
          <p className="text-sm text-foreground/70 mt-1">Current job openings and applications</p>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium text-foreground">+12% this month</span>
        </div>
      </div>

      <div className="space-y-4">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="frosted-glass rounded-2xl p-4 hover:scale-[1.02] transition-all duration-300 cursor-pointer border border-white/20 hover:border-white/40 group"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Briefcase className="w-5 h-5 text-primary" />
                  <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {job.title}
                  </h4>
                </div>
                <div className="flex items-center gap-4 text-sm text-foreground/70 mb-2">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{job.postedDate}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{job.applicants} applicants</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-foreground/60">Department:</span>
                  <span className="font-medium text-foreground">{job.department}</span>
                  <span className="text-foreground/40">•</span>
                  <span className="text-foreground/60">Type:</span>
                  <span className="font-medium text-foreground">{job.type}</span>
                  <span className="text-foreground/40">•</span>
                  <span className="font-semibold text-primary">{job.salary}</span>
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(job.status)}`}>
                    {job.status}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(job.priority)}`}>
                    {job.priority}
                  </span>
                </div>
                <button className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors">
                  <Eye className="w-4 h-4" />
                  <span>View Details</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-white/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-foreground/70">
            <span>Total Open Positions: <span className="font-semibold text-foreground">5</span></span>
            <span>Total Applications: <span className="font-semibold text-foreground">117</span></span>
          </div>
          <button className="text-primary hover:text-primary/80 text-sm font-medium transition-colors">
            View All Jobs →
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobCards;
