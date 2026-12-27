"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Search,
  Plus,
  Upload,
  Users,
  Edit,
  Trash2,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Star,
  Zap,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/data-states";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTheme } from "@/hooks/useTheme";
import { useToast } from "@/components/ui/use-toast";
import { useConfirm } from "@/components/ui/confirm-provider";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useSubmitLock } from "@/hooks/useSubmitLock";
import {
  fetchJobs,
  createJob,
  updateJob,
  deleteJob,
  setSelectedJob,
  fetchCandidates,
  uploadResumes,
  updateCandidateStatus,
  clearCandidates,
  retryScreening,
} from "@/store/slices/jobsSlice";
import {
  Job,
  CreateJobDto,
  UpdateJobDto,
  JOB_STATUS,
  JOB_STATUS_LABELS,
  APPLICATION_STATUS,
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_ACTION_LABELS,
  Candidate,
} from "@/types/job.types";
import ApplicationStageHistory from "@/components/recruitment/ApplicationStageHistory";
import ApplicationNotes from "@/components/recruitment/ApplicationNotes";
import JobDetailsFields from "@/components/recruitment/JobDetailsFields";
import {
  EMPTY_JOB_DETAILS,
  JobDetailsForm,
  formatJobMeta,
  jobDetailsForCreate,
  jobDetailsForUpdate,
  jobDetailsFromJob,
  validateJobDetails,
} from "@/components/recruitment/jobDetails";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { getCandidateDisplayName } from "@/lib/candidate-display";
import type { ApiResponse } from "@/types/auth.types";

type UploadItem = {
  file_name?: string;
  status: string;
  failure_reason?: string;
};

const getUploadItems = (payload: ApiResponse | undefined): UploadItem[] => {
  const items = payload?.data?.items;
  return Array.isArray(items)
    ? items.filter((i) => i && typeof i === "object")
    : [];
};

export default function HRManagerRecruitment() {
  const dispatch = useAppDispatch();
  const { themeClasses } = useTheme();
  const confirm = useConfirm();
  const { toast } = useToast();

  // Redux state
  const jobs = useAppSelector((s) => s.jobs.jobs ?? []);
  const pagination = useAppSelector((s) => s.jobs.pagination);
  const candidates = useAppSelector((s) => s.jobs.candidates ?? []);
  const candidatePagination = useAppSelector((s) => s.jobs.candidatePagination);
  const isLoading = useAppSelector((s) => s.jobs.isLoading);
  const isUploadingResumes = useAppSelector((s) => s.jobs.isUploadingResumes);
  const selectedJob = useAppSelector((s) => s.jobs.selectedJob);

  // UI state
  const submitLock = useSubmitLock();
  const [activeTab, setActiveTab] = useState<"jobs" | "candidates">("jobs");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [candidatePage, setCandidatePage] = useState(1);
  const [candidateDetail, setCandidateDetail] = useState<Candidate | null>(null);
  const [hireTarget, setHireTarget] = useState<{ jobId: number; applicationId: number } | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const [jobToEdit, setJobToEdit] = useState<Job | null>(null);
  const [uploadJobId, setUploadJobId] = useState<number | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [candidateActionLoading, setCandidateActionLoading] = useState<Record<string, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [createForm, setCreateForm] = useState<CreateJobDto>({
    title: "",
    description: "",
    status: JOB_STATUS.OPEN,
  });
  const [editForm, setEditForm] = useState<UpdateJobDto>({});
  const [createDetails, setCreateDetails] = useState<JobDetailsForm>(EMPTY_JOB_DETAILS);
  const [editDetails, setEditDetails] = useState<JobDetailsForm>(EMPTY_JOB_DETAILS);

  // Initial load
  useEffect(() => {
    dispatch(
      fetchJobs({
        page,
        limit: 10,
        search: searchTerm || undefined,
        status:
          statusFilter !== "all" ? (statusFilter as JOB_STATUS) : undefined,
      }),
    );
  }, [dispatch, page, searchTerm, statusFilter]);

  // Load candidates when tab switches or selected job changes
  useEffect(() => {
    if (activeTab === "candidates" && selectedJob) {
      dispatch(
        fetchCandidates({
          jobId: selectedJob.id,
          query: { page: candidatePage, limit: 10 },
        }),
      );
    }
  }, [dispatch, activeTab, selectedJob, candidatePage]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleCreate = async () => {
    if (!createForm.title.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    const detailsError = validateJobDetails(createDetails);
    if (detailsError) {
      toast({ title: detailsError, variant: "destructive" });
      return;
    }
    const result = await dispatch(
      createJob({ ...createForm, ...jobDetailsForCreate(createDetails) }),
    );
    if (createJob.fulfilled.match(result)) {
      toast({ title: "Job created successfully" });
      setShowCreateModal(false);
      setCreateForm({ title: "", description: "", status: JOB_STATUS.OPEN });
      setCreateDetails(EMPTY_JOB_DETAILS);
      dispatch(fetchJobs({ page, limit: 10 }));
    } else {
      toast({
        title: String(result.payload ?? "Failed to create job"),
        variant: "destructive",
      });
    }
  };

  const handleEdit = async () => {
    if (!jobToEdit) return;
    const detailsError = validateJobDetails(editDetails);
    if (detailsError) {
      toast({ title: detailsError, variant: "destructive" });
      return;
    }
    const result = await dispatch(
      updateJob({
        id: jobToEdit.id,
        data: { ...editForm, ...jobDetailsForUpdate(editDetails, jobToEdit) },
      }),
    );
    if (updateJob.fulfilled.match(result)) {
      toast({ title: "Job updated successfully" });
      setShowEditModal(false);
      setJobToEdit(null);
    } else {
      toast({
        title: String(result.payload ?? "Failed to update job"),
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!jobToDelete) return;
    const result = await dispatch(deleteJob(jobToDelete.id));
    if (deleteJob.fulfilled.match(result)) {
      toast({ title: "Job deleted" });
      setShowDeleteModal(false);
      setJobToDelete(null);
    } else {
      toast({
        title: String(result.payload ?? "Failed to delete job"),
        variant: "destructive",
      });
    }
  };

  const openEditModal = (job: Job) => {
    setJobToEdit(job);
    setEditForm({
      title: job.title,
      description: job.description,
      department_id: job.department_id,
      status: job.status,
    });
    setEditDetails(jobDetailsFromJob(job));
    setShowEditModal(true);
  };

  const openCandidates = (job: Job) => {
    dispatch(setSelectedJob(job));
    dispatch(clearCandidates());
    setActiveTab("candidates");
    setCandidatePage(1);
  };

  const openUploadModal = (job: Job) => {
    setUploadJobId(job.id);
    setSelectedFiles([]);
    setShowUploadModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const allowed = files.filter(
      (f) => f.type === "application/pdf" || f.name.endsWith(".docx"),
    );
    if (allowed.length !== files.length) {
      toast({
        title: "Only PDF and DOCX files are supported",
        variant: "destructive",
      });
    }
    setSelectedFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.name));
      const newFiles = allowed.filter((f) => !existingNames.has(f.name));
      return [...prev, ...newFiles];
    });
    // Reset input so the same file can be re-added if removed
    e.target.value = "";
  };

  const handleUploadResumes = async () => {
    if (!uploadJobId || selectedFiles.length === 0) return;
    const result = await dispatch(
      uploadResumes({ jobId: uploadJobId, files: selectedFiles }),
    );
    if (uploadResumes.fulfilled.match(result)) {
      const items = getUploadItems(result.payload);
      const failed = items.filter((i) => i.status === "failed");
      if (failed.length > 0) {
        const lines = failed
          .slice(0, 3)
          .map(
            (i) =>
              `${i.file_name ?? "A file"}: ${i.failure_reason ?? "Screening failed"}`,
          );
        if (failed.length > 3) lines.push(`and ${failed.length - 3} more`);
        toast({
          title: String(
            result.payload?.message ?? "Some resumes could not be screened",
          ),
          description: lines.join("\n"),
          variant: failed.length === items.length ? "destructive" : "default",
        });
      } else {
        toast({
          title: `${selectedFiles.length} resume(s) uploaded — AI screening in progress`,
        });
      }
      setShowUploadModal(false);
      setSelectedFiles([]);
      const uploadedJob = jobs.find((j) => j.id === uploadJobId);
      if (uploadedJob) {
        dispatch(setSelectedJob(uploadedJob));
        dispatch(clearCandidates());
        setActiveTab("candidates");
        setCandidatePage(1);
      }
      dispatch(
        fetchCandidates({ jobId: uploadJobId, query: { page: 1, limit: 10 } }),
      );
      dispatch(fetchJobs({ page, limit: 10 }));
    } else {
      toast({
        title: String(result.payload ?? "Upload failed"),
        variant: "destructive",
      });
    }
  };

  const confirmReject = () =>
    confirm({
      title: "Reject this candidate?",
      description: "The candidate is moved to Rejected for this job.",
      confirmLabel: "Reject candidate",
    });

  const handleStatusChange = async (
    jobId: number,
    applicationId: number,
    status: APPLICATION_STATUS,
  ): Promise<void> => {
    const loadingKey = `${applicationId}:${status}`;

    if (candidateActionLoading[loadingKey]) return;

    setCandidateActionLoading((prev) => ({ ...prev, [loadingKey]: true }));

    try {
      const result = await dispatch(
        updateCandidateStatus({ jobId, applicationId, status }),
      );
      await dispatch(
        fetchCandidates({ jobId, query: { page: candidatePage, limit: 10 } }),
      );

      if (updateCandidateStatus.fulfilled.match(result)) {
        const schedulingWarning = result.payload?.scheduling_warning;

        if (status === APPLICATION_STATUS.SHORTLISTED && schedulingWarning) {
          toast({
            title: "Candidate shortlisted.",
            description: schedulingWarning,
            duration: 15000,
          });
          return;
        }

        const statusLabel = APPLICATION_STATUS_LABELS[status] ?? status;
        const successMessage =
          status === APPLICATION_STATUS.SHORTLISTED
            ? "Candidate shortlisted successfully."
            : status === APPLICATION_STATUS.REJECTED
              ? "Candidate rejected successfully."
              : `Candidate marked as ${statusLabel}.`;

        toast({ title: successMessage });
        return;
      }

      toast({
        title: String(result.payload ?? "Failed to update candidate status."),
        variant: "destructive",
      });
    } finally {
      setCandidateActionLoading((prev) => {
        const next = { ...prev };
        delete next[loadingKey];
        return next;
      });
    }
  };

  const isCandidateActionLoading = (
    applicationId: number,
    status: APPLICATION_STATUS,
  ) => !!candidateActionLoading[`${applicationId}:${status}`];

  const isCandidateBusy = (applicationId: number) =>
    Object.keys(candidateActionLoading).some((k) => k.startsWith(`${applicationId}:`));

  const handleRetryScreening = async (applicationId: number) => {
    if (!selectedJob) return;
    const result = await dispatch(
      retryScreening({
        jobId: selectedJob.id,
        applicationIds: [applicationId],
      }),
    );
    if (retryScreening.fulfilled.match(result)) {
      toast({ title: "Retry queued — AI is re-screening the resume" });
      dispatch(
        fetchCandidates({
          jobId: selectedJob.id,
          query: { page: candidatePage, limit: 10 },
        }),
      );
    } else {
      toast({
        title: String(result.payload ?? "Retry failed"),
        variant: "destructive",
      });
    }
  };

  // ── Helpers ──────────────────────────────────────────────────────────────────

  const getJobStatusBadge = (status: JOB_STATUS) => {
    const map: Record<JOB_STATUS, string> = {
      [JOB_STATUS.OPEN]: "text-green-800",
      [JOB_STATUS.CLOSED]: "text-red-800",
      [JOB_STATUS.FILLED]: "text-blue-800",
    };
    return (
      <Badge
        variant="outline"
        className={`border-transparent bg-transparent px-0 py-0 text-base font-bold shadow-none hover:bg-transparent ${map[status] ?? "text-muted-foreground"}`}
      >
        {JOB_STATUS_LABELS[status]}
      </Badge>
    );
  };

  const getApplicationStatusBadge = (status: APPLICATION_STATUS) => {
    const map: Record<APPLICATION_STATUS, string> = {
      [APPLICATION_STATUS.PENDING]: "text-yellow-800",
      [APPLICATION_STATUS.SHORTLISTED]: "text-green-800",
      [APPLICATION_STATUS.REJECTED]: "text-red-800",
      [APPLICATION_STATUS.HIRED]: "text-blue-800",
      [APPLICATION_STATUS.QUEUED]: "text-gray-700",
      [APPLICATION_STATUS.PROCESSING]: "text-purple-800",
      [APPLICATION_STATUS.SCREENED]: "text-teal-800",
      [APPLICATION_STATUS.FAILED]: "text-red-700",
      [APPLICATION_STATUS.DUPLICATE_REJECTED]: "text-orange-700",
      [APPLICATION_STATUS.CONFIRMED_INTERVIEW]: "text-indigo-800",
      [APPLICATION_STATUS.OFFERED]: "text-sky-800",
    };
    return (
      <Badge
        variant="outline"
        className={`border-transparent bg-transparent font-bold shadow-none hover:bg-transparent ${map[status] ?? "text-gray-700"}`}
      >
        {APPLICATION_STATUS_LABELS[status] ?? status}
      </Badge>
    );
  };

  const scoreColor = (score?: string | number | null) => {
    const n = score != null ? Number(score) : NaN;
    if (isNaN(n)) return "text-gray-500";
    if (n >= 75) return "text-green-600 font-semibold";
    if (n >= 50) return "text-yellow-600 font-semibold";
    return "text-red-600 font-semibold";
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${themeClasses.primaryText}`}>
            Recruitment
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage job postings and screen candidates with AI
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} className="gap-2">
          <Plus className="w-4 h-4" /> New Job
        </Button>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "jobs" | "candidates")}
      >
        <TabsList>
          <TabsTrigger value="jobs">
            <Briefcase className="w-4 h-4 mr-2" /> Job Postings
          </TabsTrigger>
          <TabsTrigger value="candidates">
            <Users className="w-4 h-4 mr-2" />
            {selectedJob ? `Candidates — ${selectedJob.title}` : "Candidates"}
          </TabsTrigger>
        </TabsList>

        {/* ── Jobs Tab ── */}
        <TabsContent value="jobs" className="space-y-4 mt-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {Object.values(JOB_STATUS).map((s) => (
                  <SelectItem key={s} value={s}>
                    {JOB_STATUS_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              onClick={() => dispatch(fetchJobs({ page, limit: 10 }))}
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </Button>
          </div>

          {/* Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Applicants</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading && jobs.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center text-muted-foreground py-10"
                      >
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : jobs.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center text-muted-foreground py-10"
                      >
                        No jobs found. Create your first job posting.
                      </TableCell>
                    </TableRow>
                  ) : (
                    jobs.map((job) => {
                      const meta = formatJobMeta(job);
                      return (
                        <TableRow key={job.id}>
                          <TableCell className="font-medium">
                            {job.title}
                            {meta && (
                              <p
                                className="text-xs font-normal text-muted-foreground"
                                data-testid="job-meta"
                              >
                                {meta}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>{job.departments?.name || "No department"}</TableCell>
                          <TableCell>{getJobStatusBadge(job.status)}</TableCell>
                          <TableCell>
                            {job._count?.job_applications ?? 0}
                          </TableCell>
                          <TableCell>
                            {new Date(job.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                title="View candidates"
                                onClick={() => openCandidates(job)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Upload resumes"
                                onClick={() => openUploadModal(job)}
                              >
                                <Upload className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Edit"
                                onClick={() => openEditModal(job)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Delete"
                                onClick={() => {
                                  setJobToDelete(job);
                                  setShowDeleteModal(true);
                                }}
                              >
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} total)
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        {/* ── Candidates Tab ── */}
        <TabsContent value="candidates" className="space-y-4 mt-4">
          {selectedJob && (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  AI screening results for
                </p>
                <p className="font-semibold">{selectedJob.title}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  dispatch(
                    fetchCandidates({
                      jobId: selectedJob.id,
                      query: { page: candidatePage, limit: 10 },
                    }),
                  )
                }
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
                />{" "}
                Refresh
              </Button>
            </div>
          )}

          {!selectedJob ? (
            <Card>
              <CardContent>
                <EmptyState
                  icon={Users}
                  title="Choose a job to see its candidates"
                  description="Open Job Postings and use the eye button on a job."
                />
              </CardContent>
            </Card>
          ) : (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>
                      Match Score
                      <span className="block text-xs font-normal text-muted-foreground">
                        AI-estimated, indicative
                      </span>
                    </TableHead>
                    <TableHead>Matched Skills</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading && candidates.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center text-muted-foreground py-10"
                      >
                        Loading candidates...
                      </TableCell>
                    </TableRow>
                  ) : candidates.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center text-muted-foreground py-10"
                      >
                        No candidates yet. Upload resumes to start screening.
                      </TableCell>
                    </TableRow>
                  ) : (
                    candidates.map((c) => {
                      const screening = c.application_screenings;
                      const score = screening?.match_score_percent;
                      const matchedSkills = screening?.matched_skills ?? [];
                      const displayName = getCandidateDisplayName(c);
                      const isShortlisting = isCandidateActionLoading(
                        c.id,
                        APPLICATION_STATUS.SHORTLISTED,
                      );
                      const isRejecting = isCandidateActionLoading(
                        c.id,
                        APPLICATION_STATUS.REJECTED,
                      );
                      const isUpdatingCandidate = isCandidateBusy(c.id);
                      return (
                        <TableRow key={c.id}>
                          <TableCell className="font-medium">
                            <div>
                              <p>{displayName}</p>
                              {c.original_file_name && (
                                <p className="text-xs text-muted-foreground truncate max-w-[180px]">
                                  {c.original_file_name}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{c.candidate_email ?? "—"}</TableCell>
                          <TableCell>
                            <span className={scoreColor(score)}>
                              {score != null ? `${Number(score)}%` : "—"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {matchedSkills.slice(0, 3).map((skill) => (
                                <Badge
                                  key={skill}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  {skill}
                                </Badge>
                              ))}
                              {matchedSkills.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{matchedSkills.length - 3}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {getApplicationStatusBadge(c.status)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                title="View AI analysis"
                                disabled={isUpdatingCandidate}
                                onClick={() => setCandidateDetail(c)}
                              >
                                <Eye className="w-4 h-4 text-muted-foreground" />
                              </Button>
                              {(c.status === APPLICATION_STATUS.FAILED ||
                                c.status ===
                                  APPLICATION_STATUS.DUPLICATE_REJECTED) && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Retry AI screening"
                                  disabled={isUploadingResumes}
                                  onClick={() => handleRetryScreening(c.id)}
                                >
                                  <RefreshCw
                                    className={`w-4 h-4 text-amber-600 ${isUploadingResumes ? "animate-spin" : ""}`}
                                  />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Shortlist"
                                disabled={
                                  isUpdatingCandidate ||
                                  !c.next_statuses?.includes(APPLICATION_STATUS.SHORTLISTED)
                                }
                                onClick={() =>
                                  handleStatusChange(
                                    selectedJob!.id,
                                    c.id,
                                    APPLICATION_STATUS.SHORTLISTED,
                                  )
                                }
                              >
                                {isShortlisting ? (
                                  <RefreshCw className="w-4 h-4 animate-spin text-green-600" />
                                ) : (
                                  <CheckCircle className="w-4 h-4 text-green-600" />
                                )}
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Reject"
                                disabled={
                                  isUpdatingCandidate ||
                                  !c.next_statuses?.includes(APPLICATION_STATUS.REJECTED)
                                }
                                onClick={async () => {
                                  if (!(await confirmReject())) return;
                                  await handleStatusChange(
                                    selectedJob!.id,
                                    c.id,
                                    APPLICATION_STATUS.REJECTED,
                                  );
                                }}
                              >
                                {isRejecting ? (
                                  <RefreshCw className="w-4 h-4 animate-spin text-destructive" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-destructive" />
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          )}

          {selectedJob && candidatePagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {candidatePagination.page} of{" "}
                {candidatePagination.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={candidatePage <= 1}
                  onClick={() => setCandidatePage((p) => p - 1)}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={candidatePage >= candidatePagination.totalPages}
                  onClick={() => setCandidatePage((p) => p + 1)}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ── Create Job Modal ── */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Job Posting</DialogTitle>
            <DialogDescription>
              Add a new position to start screening candidates.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Job Title *</Label>
              <Input
                placeholder="e.g. Senior Backend Engineer"
                value={createForm.title}
                onChange={(e) =>
                  setCreateForm((f) => ({ ...f, title: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea
                placeholder="Job requirements, responsibilities..."
                value={createForm.description ?? ""}
                onChange={(e) =>
                  setCreateForm((f) => ({ ...f, description: e.target.value }))
                }
                rows={4}
              />
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <Select
                value={createForm.status}
                onValueChange={(v) =>
                  setCreateForm((f) => ({ ...f, status: v as JOB_STATUS }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(JOB_STATUS).map((s) => (
                    <SelectItem key={s} value={s}>
                      {JOB_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <JobDetailsFields
              idPrefix="create-job"
              value={createDetails}
              onChange={setCreateDetails}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button onClick={() => submitLock.run(handleCreate)} disabled={submitLock.pending || isLoading}>
              {isLoading ? "Creating..." : "Create Job"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Job Modal ── */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Job Posting</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Job Title</Label>
              <Input
                value={editForm.title ?? ""}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, title: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea
                value={editForm.description ?? ""}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, description: e.target.value }))
                }
                rows={4}
              />
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <Select
                value={editForm.status ?? JOB_STATUS.OPEN}
                onValueChange={(v) =>
                  setEditForm((f) => ({ ...f, status: v as JOB_STATUS }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(JOB_STATUS).map((s) => (
                    <SelectItem key={s} value={s}>
                      {JOB_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <JobDetailsFields
              idPrefix="edit-job"
              value={editDetails}
              onChange={setEditDetails}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button onClick={() => submitLock.run(handleEdit)} disabled={submitLock.pending || isLoading}>
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirm Modal ── */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Job Posting</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <strong>{jobToDelete?.title}</strong>? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isLoading}
            >
              {isLoading ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Upload Resumes Modal ── */}
      <Dialog
        open={showUploadModal}
        onOpenChange={(open) => {
          if (!isUploadingResumes) setShowUploadModal(open);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Resumes</DialogTitle>
            <DialogDescription>
              Upload PDF or DOCX resumes. Each will be screened by AI and ranked
              against the job description.
            </DialogDescription>
          </DialogHeader>
          {isUploadingResumes ? (
            <div className="flex flex-col gap-3 py-4">
              {/* Header */}
              <div className="flex items-center gap-3 mb-1">
                <div className="relative w-9 h-9 flex-shrink-0">
                  <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                  <Zap className="absolute inset-0 m-auto w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    AI Screening in Progress
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Analyzing {selectedFiles.length} resume
                    {selectedFiles.length > 1 ? "s" : ""} against the job
                    description…
                  </p>
                </div>
              </div>

              {/* Per-file animated cards */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {selectedFiles.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.12 }}
                    className="relative flex items-center gap-3 rounded-lg border bg-muted/50 px-3 py-2 overflow-hidden"
                  >
                    {/* Shimmer scan line */}
                    <motion.div
                      className="absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-primary/20 to-transparent pointer-events-none"
                      initial={{ left: "-4rem" }}
                      animate={{ left: ["calc(-4rem)", "calc(100% + 4rem)"] }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.4 + i * 0.3,
                        ease: "linear",
                        delay: i * 0.2,
                      }}
                    />
                    <div className="w-7 h-7 rounded flex items-center justify-center bg-primary/10 flex-shrink-0 z-10">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          repeat: Infinity,
                          duration: 2,
                          ease: "linear",
                        }}
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-primary" />
                      </motion.div>
                    </div>
                    <div className="flex-1 min-w-0 z-10">
                      <p className="text-xs font-medium truncate">{f.name}</p>
                      <p className="text-[12px] text-muted-foreground">
                        {(f.size / 1024).toFixed(0)} KB · Scanning…
                      </p>
                    </div>
                    <motion.div
                      className="flex gap-0.5 items-end z-10"
                      initial={false}
                    >
                      {[0, 1, 2].map((bar) => (
                        <motion.div
                          key={bar}
                          className="w-0.5 bg-primary rounded-full"
                          animate={{ height: ["4px", "14px", "4px"] }}
                          transition={{
                            repeat: Infinity,
                            duration: 0.8,
                            delay: bar * 0.15 + i * 0.1,
                            ease: "easeInOut",
                          }}
                        />
                      ))}
                    </motion.div>
                  </motion.div>
                ))}
              </div>

              <p className="text-xs text-muted-foreground text-center mt-1">
                ≈ 15–30 seconds per file · Please keep this window open
              </p>
            </div>
          ) : (
            <div className="space-y-3 py-2">
              {/* Drop zone — compact when files already selected */}
              <div
                className={`border-2 border-dashed rounded-lg text-center cursor-pointer hover:border-primary transition-colors ${selectedFiles.length > 0 ? "p-3" : "p-8"}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload
                  className={`mx-auto mb-1 text-muted-foreground ${selectedFiles.length > 0 ? "w-5 h-5" : "w-8 h-8 mb-2"}`}
                />
                <p className="text-sm text-muted-foreground">
                  {selectedFiles.length > 0
                    ? "Click to add more files"
                    : "Click to select files or drag and drop"}
                </p>
                <p className="text-xs text-muted-foreground">
                  PDF, DOCX · up to 20 files
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              {/* Selected files list */}
              {selectedFiles.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1.5">
                    {selectedFiles.length} file
                    {selectedFiles.length > 1 ? "s" : ""} selected
                  </p>
                  <div className="space-y-1 max-h-52 overflow-y-auto pr-0.5">
                    {selectedFiles.map((f, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 text-sm bg-muted rounded px-3 py-2"
                      >
                        <div className="h-8 min-w-[2.5rem] px-1 rounded flex items-center justify-center bg-primary/10 flex-shrink-0">
                          <span className="text-[12px] font-bold text-primary uppercase">
                            {f.name.split(".").pop()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-xs font-medium">
                            {f.name}
                          </p>
                          <p className="text-[12px] text-muted-foreground">
                            {(f.size / 1024).toFixed(0)} KB
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFiles((prev) =>
                              prev.filter((_, j) => j !== i),
                            );
                          }}
                          className="flex-shrink-0"
                        >
                          <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowUploadModal(false)}
              disabled={isUploadingResumes}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUploadResumes}
              disabled={isUploadingResumes || selectedFiles.length === 0}
            >
              {isUploadingResumes
                ? "Uploading..."
                : `Upload ${selectedFiles.length > 0 ? `(${selectedFiles.length})` : ""}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Candidate AI Detail Modal ── */}
      <Dialog
        open={!!candidateDetail}
        onOpenChange={(open) => {
          if (!open) setCandidateDetail(null);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {candidateDetail &&
            (() => {
              const s = candidateDetail.application_screenings;
              const score =
                s?.match_score_percent != null
                  ? Number(s.match_score_percent)
                  : null;
              const displayName = getCandidateDisplayName(candidateDetail);
              const isUpdatingCandidate = isCandidateBusy(candidateDetail.id);
              return (
                <>
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-lg leading-tight">
                          {displayName}
                        </p>
                        {candidateDetail.original_file_name && (
                          <p className="text-sm text-muted-foreground font-normal">
                            {candidateDetail.original_file_name}
                          </p>
                        )}
                      </div>
                    </DialogTitle>
                  </DialogHeader>

                  <div className="space-y-6 pt-2">
                    {/* Score + Status row */}
                    <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/40">
                      <div className="text-center">
                        <p
                          className="text-3xl font-bold leading-none"
                          style={{
                            color:
                              score == null
                                ? undefined
                                : score >= 75
                                  ? "#16a34a"
                                  : score >= 50
                                    ? "#d97706"
                                    : "#dc2626",
                          }}
                        >
                          {score != null ? `${score}%` : "—"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Match Score
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Indicative only: AI-estimated, not an exact measure
                        </p>
                      </div>
                      <div className="h-10 w-px bg-border" />
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">
                          Status
                        </p>
                        {getApplicationStatusBadge(candidateDetail.status)}
                      </div>
                      {candidateDetail.candidate_email && (
                        <>
                          <div className="h-10 w-px bg-border" />
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">
                              Email
                            </p>
                            <p className="text-sm font-medium">
                              {candidateDetail.candidate_email}
                            </p>
                          </div>
                        </>
                      )}
                      {candidateDetail.screened_at && (
                        <>
                          <div className="h-10 w-px bg-border ml-auto" />
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground mb-1">
                              Screened
                            </p>
                            <p className="text-xs">
                              {new Date(
                                candidateDetail.screened_at,
                              ).toLocaleString()}
                            </p>
                          </div>
                        </>
                      )}
                    </div>

                    {candidateDetail.status ===
                      APPLICATION_STATUS.CONFIRMED_INTERVIEW &&
                      candidateDetail.interview_at && (
                        <p className="text-sm text-gray-600">
                          Interview scheduled:{" "}
                          {new Date(
                            candidateDetail.interview_at,
                          ).toLocaleString()}
                        </p>
                      )}

                    {s ? (
                      <>
                        {/* Matched Skills */}
                        {(s.matched_skills ?? []).length > 0 && (
                          <div>
                            <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-green-600" />{" "}
                              Matched Skills
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {s.matched_skills.map((sk) => (
                                <Badge
                                  key={sk}
                                  className="bg-green-100 text-green-800 hover:bg-green-100"
                                >
                                  {sk}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Missing Skills */}
                        {(s.missing_skills ?? []).length > 0 && (
                          <div>
                            <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                              <XCircle className="w-4 h-4 text-red-500" />{" "}
                              Missing Skills
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {s.missing_skills.map((sk) => (
                                <Badge
                                  key={sk}
                                  variant="outline"
                                  className="border-red-200 text-red-700"
                                >
                                  {sk}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Transferable Skills */}
                        {(s.transferable_skills ?? []).length > 0 && (
                          <div>
                            <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                              <Zap className="w-4 h-4 text-yellow-500" />{" "}
                              Transferable Skills
                            </p>
                            <div className="space-y-2">
                              {s.transferable_skills.map((sk, i) => (
                                <div
                                  key={i}
                                  className="flex items-start gap-2 p-2 rounded-md bg-yellow-50 border border-yellow-100"
                                >
                                  <ArrowRight className="w-3.5 h-3.5 mt-0.5 text-yellow-600 flex-shrink-0" />
                                  <p className="text-sm text-yellow-900">
                                    {sk}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Ramp-up */}
                        {s.ramp_up_verdict && (
                          <div className="p-4 rounded-lg border border-primary/20 bg-primary/5">
                            <p className="text-sm font-semibold mb-1 flex items-center gap-2 text-primary">
                              <Clock className="w-4 h-4" /> Ramp-up Assessment
                            </p>
                            <p className="text-sm text-primary/80">
                              {s.ramp_up_verdict}
                            </p>
                          </div>
                        )}

                        {/* AI Summary */}
                        {s.summary_verdict && (
                          <div className="p-4 rounded-lg border bg-muted/30">
                            <p className="text-sm font-semibold mb-2 flex items-center gap-2">
                              <Star className="w-4 h-4 text-primary" /> AI
                              Summary
                            </p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {s.summary_verdict}
                            </p>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-6">
                        No screening data available for this candidate.
                      </p>
                    )}

                    <ApplicationStageHistory
                      jobId={candidateDetail.job_id}
                      applicationId={candidateDetail.id}
                    />

                    <ApplicationNotes
                      jobId={candidateDetail.job_id}
                      applicationId={candidateDetail.id}
                    />

                    {/* Actions */}
                    <div className="flex justify-end gap-2 pt-2 border-t">
                      {[...(candidateDetail.next_statuses ?? [])]
                        .sort(
                          (a, b) =>
                            Number(b === APPLICATION_STATUS.REJECTED) -
                            Number(a === APPLICATION_STATUS.REJECTED),
                        )
                        .map((next) => {
                          const isReject = next === APPLICATION_STATUS.REJECTED;
                          const isActing = isCandidateActionLoading(
                            candidateDetail.id,
                            next,
                          );
                          const Icon = isActing
                            ? RefreshCw
                            : isReject
                              ? XCircle
                              : CheckCircle;
                          return (
                            <Button
                              key={next}
                              variant={isReject ? "outline" : "default"}
                              className="gap-2"
                              disabled={isUpdatingCandidate}
                              onClick={async () => {
                                if (next === APPLICATION_STATUS.HIRED) {
                                  setHireTarget({
                                    jobId: candidateDetail.job_id,
                                    applicationId: candidateDetail.id,
                                  });
                                  return;
                                }
                                if (isReject && !(await confirmReject())) return;
                                await handleStatusChange(
                                  candidateDetail.job_id,
                                  candidateDetail.id,
                                  next,
                                );
                                setCandidateDetail(null);
                              }}
                            >
                              <Icon
                                className={`w-4 h-4 ${isActing ? "animate-spin" : ""} ${isReject ? "text-destructive" : ""}`}
                              />
                              {APPLICATION_STATUS_ACTION_LABELS[next] ??
                                APPLICATION_STATUS_LABELS[next]}
                            </Button>
                          );
                        })}
                    </div>
                  </div>
                </>
              );
            })()}
          <ConfirmDialog
            open={hireTarget !== null}
            onOpenChange={(o) => !o && setHireTarget(null)}
            title="Mark this candidate as hired?"
            description="This is the final stage and cannot be undone."
            confirmLabel="Mark hired"
            cancelLabel="Cancel"
            onConfirm={async () => {
              const t = hireTarget;
              setHireTarget(null);
              if (!t) return;
              await handleStatusChange(t.jobId, t.applicationId, APPLICATION_STATUS.HIRED);
              setCandidateDetail(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
