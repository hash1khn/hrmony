"use client";

import React, { useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, UserCheck, Briefcase, TrendingUp, Star } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchJobs } from "@/store/slices/jobsSlice";
import { JOB_STATUS } from "@/types/job.types";

const RecruitmentOverview = () => {
  const dispatch = useAppDispatch();
  const { jobs, isLoading } = useAppSelector((s) => s.jobs);

  useEffect(() => {
    dispatch(fetchJobs({ limit: 100 }));
  }, [dispatch]);

  // Derive pipeline counts from jobs data
  const pipelineData = useMemo(() => {
    const norm = (j: (typeof jobs)[0]) => String(j.status ?? "").trim().toLowerCase();
    const openJobs = jobs.filter((j) => norm(j) === JOB_STATUS.OPEN).length;
    const closedJobs = jobs.filter((j) => norm(j) === JOB_STATUS.CLOSED).length;
    const filledJobs = jobs.filter((j) => norm(j) === JOB_STATUS.FILLED).length;
    const totalApplications = jobs.reduce((sum, j) => sum + (j._count?.job_applications ?? 0), 0);

    return [
      { stage: "Open Jobs", count: openJobs, color: "bg-[hsl(var(--theme-primary))]" },
      { stage: "Filled", count: filledJobs, color: "bg-[hsl(var(--theme-accent))]" },
      { stage: "Closed", count: closedJobs, color: "bg-[hsl(var(--theme-secondary))]" },
      { stage: "Applications", count: totalApplications, color: "bg-[hsl(var(--theme-primary))]" },
    ];
  }, [jobs]);

  // Top jobs by application count (used as "candidates" proxy since candidates per job require individual fetches)
  const topJobs = useMemo(() => {
    return jobs
      .filter((j) => String(j.status ?? "").trim().toLowerCase() === JOB_STATUS.OPEN)
      .sort((a, b) => (b._count?.job_applications ?? 0) - (a._count?.job_applications ?? 0))
      .slice(0, 3);
  }, [jobs]);

  const getStatusBadge = (status: JOB_STATUS | string) => {
    const s = String(status ?? "").trim().toLowerCase() as JOB_STATUS;
    switch (s) {
      case JOB_STATUS.OPEN:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-green-800 shadow-none hover:bg-transparent">Open</Badge>;
      case JOB_STATUS.FILLED:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-blue-800 shadow-none hover:bg-transparent">Filled</Badge>;
      case JOB_STATUS.CLOSED:
        return <Badge variant="outline" className="border-transparent bg-transparent font-bold text-red-800 shadow-none hover:bg-transparent">Closed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Pipeline Overview - Compact */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-4 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
                <div className="text-center">
                  <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse mx-auto mb-2" />
                  <div className="h-6 bg-gray-200 rounded animate-pulse mb-1 mx-4" />
                  <div className="h-3 bg-gray-100 rounded animate-pulse mx-6" />
                </div>
              </Card>
            ))
          : pipelineData.map((stage, index) => (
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

      {/* Top Jobs by Applications */}
      <Card className="frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Star className="w-4 h-4" />
            Top Open Positions
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {isLoading ? (
            <div className="py-8 text-center text-gray-400">Loading…</div>
          ) : topJobs.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-sm">No open positions</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topJobs.map((job) => (
                <div key={job.id} className="p-3 bg-gradient-to-r from-[hsl(var(--theme-primary))]/5 to-[hsl(var(--theme-accent))]/5 rounded-lg border-l-4 border-l-[hsl(var(--theme-primary))]">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900 text-sm">{job.title}</h4>
                      <p className="text-xs text-gray-600">{job.departments?.name || "No department"}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 mb-1">
                        <UserCheck className="w-3 h-3 text-gray-500" />
                        <span className="font-bold text-gray-900 text-sm">
                          {job._count?.job_applications ?? 0}
                        </span>
                      </div>
                      {getStatusBadge(job.status)}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    Posted {job.created_at.slice(0, 10)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[hsl(var(--theme-primary))]/10 rounded-lg">
              <Briefcase className="w-5 h-5 text-[hsl(var(--theme-primary))]" />
            </div>
            <div>
              <p className="text-sm text-gray-600">All Job Postings</p>
              <p className="text-lg font-bold text-gray-900">
                {isLoading ? "—" : `${jobs.length} (open, filled and closed)`}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4 frosted-glass hover:shadow-xl transition-all duration-300 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[hsl(var(--theme-primary))]/10 rounded-lg">
              <TrendingUp className="w-5 h-5 text-[hsl(var(--theme-primary))]" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Open Positions</p>
              <p className="text-lg font-bold text-gray-900">
                {isLoading ? "—" : jobs.filter((j) => String(j.status ?? "").trim().toLowerCase() === JOB_STATUS.OPEN).length}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RecruitmentOverview;
