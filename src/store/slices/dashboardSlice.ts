import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiClient } from "@/lib/api";
import { AttendanceStatus, AttendanceViewType } from "@/types/attendance.types";
import { UserRole } from "@/types/auth.types";
import { JOB_STATUS } from "@/types/job.types";
import { localDateString } from "@/lib/dateUtils";

export interface BannerMetric {
  value: string;
  label: string;
  active: boolean;
}

export interface BannerStat {
  icon: "Users" | "UserPlus" | "Briefcase" | "Clock" | "CheckCircle" | "Calendar";
  value: string;
  label: string;
}

export interface DashboardState {
  bannerMetrics: BannerMetric[];
  bannerStats: BannerStat[];
  bannerLoading: boolean;
  error: string | null;
}

interface WelcomeBannerPayload {
  metrics: BannerMetric[];
  stats: BannerStat[];
}

const initialState: DashboardState = {
  bannerMetrics: [],
  bannerStats: [],
  bannerLoading: false,
  error: null,
};

const unavailable = "—";

const getItems = (response: any): any[] => {
  const data = response?.data ?? response;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data)) return data;
  return [];
};

const getTotal = (response: any): number => {
  const data = response?.data ?? response;
  return data?.pagination?.total ?? getItems(response).length;
};

const asText = (value: number | null | undefined): string =>
  typeof value === "number" && Number.isFinite(value) ? String(value) : unavailable;

const percent = (part: number | undefined, total: number): string =>
  part !== undefined && total > 0 ? `${Math.round((part / total) * 100)}%` : unavailable;

const monthRange = (date = new Date()) => {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return {
    from: localDateString(start),
    to: localDateString(end),
  };
};

const latestCheckIn = (attendances: any[]): string => {
  const today = localDateString();
  const record = attendances.find((a) => {
    const date = typeof a?.date === "string" ? a.date.split("T")[0] : "";
    return date === today && a?.check_in_time;
  });

  if (!record?.check_in_time) return unavailable;

  return new Date(record.check_in_time).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
};

const when = <T>(on: boolean, item: T): T[] => (on ? [item] : []);

const skipUnless = <T>(on: boolean, call: () => Promise<T>) => (on ? call() : Promise.resolve(null));

export const fetchWelcomeBannerData = createAsyncThunk<
  WelcomeBannerPayload,
  { role: UserRole | undefined; jobsOn: boolean; attendanceOn: boolean; leaveOn: boolean },
  { rejectValue: string }
>(
  "dashboard/fetchWelcomeBannerData",
  async ({ role, jobsOn, attendanceOn, leaveOn }, { rejectWithValue }) => {
    try {
      const leaveShown = leaveOn && attendanceOn;
      const today = localDateString();
      const currentMonth = monthRange();

      if (role === UserRole.ADMIN) {
        const [openJobsRes, filledJobsRes, jobsRes, newHiresRes, onLeaveRes] = await Promise.all([
          skipUnless(jobsOn, () => apiClient.getJobs({ page: 1, limit: 1, status: JOB_STATUS.OPEN })),
          skipUnless(jobsOn, () => apiClient.getJobs({ page: 1, limit: 1, status: JOB_STATUS.FILLED })),
          skipUnless(jobsOn, () => apiClient.getJobs({ page: 1, limit: 100 })),
          apiClient.searchEmployees({
            page: 1,
            limit: 1,
            hire_date_from: currentMonth.from,
            hire_date_to: currentMonth.to,
          }),
          skipUnless(leaveShown, () =>
            apiClient.getAttendances({
              from: today,
              to: today,
              status: AttendanceStatus.ON_LEAVE,
              limit: 1,
            }),
          ),
        ]);

        const jobs = getItems(jobsRes);
        const applications = jobsOn
          ? jobs.reduce((total, job) => total + (Number(job?._count?.job_applications) || 0), 0)
          : undefined;
        const openJobs = jobsOn ? getTotal(openJobsRes) : undefined;
        const filledJobs = jobsOn ? getTotal(filledJobsRes) : undefined;
        const newHires = getTotal(newHiresRes);
        const onLeave = leaveShown ? getTotal(onLeaveRes) : undefined;

        return {
          metrics: [
            ...when(jobsOn, { value: asText(openJobs), label: "Open Jobs", active: true }),
            ...when(jobsOn, { value: asText(filledJobs), label: "Filled Jobs", active: true }),
            ...when(jobsOn, { value: asText(applications), label: "Applications", active: false }),
            { value: unavailable, label: "Output", active: false },
          ],
          stats: [
            ...when(jobsOn, { icon: "Briefcase" as const, value: asText(openJobs), label: "Open Jobs" }),
            { icon: "UserPlus", value: asText(newHires), label: "New Hires" },
            ...when(leaveShown, { icon: "Calendar" as const, value: asText(onLeave), label: "On Leave" }),
          ],
        };
      }

      if (role === UserRole.HR_MANAGER) {
        const [employeesRes, presentRes, onLeaveRes, absentRes] = await Promise.all([
          apiClient.searchEmployees({ page: 1, limit: 1 }),
          skipUnless(attendanceOn, () =>
            apiClient.getAttendances({
              from: today,
              to: today,
              status: AttendanceStatus.PRESENT,
              limit: 1,
            }),
          ),
          skipUnless(leaveShown, () =>
            apiClient.getAttendances({
              from: today,
              to: today,
              status: AttendanceStatus.ON_LEAVE,
              limit: 1,
            }),
          ),
          skipUnless(attendanceOn, () =>
            apiClient.getAttendances({
              from: today,
              to: today,
              status: AttendanceStatus.ABSENT,
              limit: 1,
            }),
          ),
        ]);

        const totalEmployees = getTotal(employeesRes);
        const presentToday = attendanceOn ? getTotal(presentRes) : undefined;
        const onLeave = leaveShown ? getTotal(onLeaveRes) : undefined;
        const absent = attendanceOn ? getTotal(absentRes) : undefined;

        return {
          metrics: [
            ...when(attendanceOn, { value: percent(presentToday, totalEmployees), label: "Attendance", active: true }),
            ...when(leaveShown, { value: percent(onLeave, totalEmployees), label: "On Leave", active: true }),
            ...when(attendanceOn, { value: percent(absent, totalEmployees), label: "Absent", active: false }),
            { value: unavailable, label: "New Hires", active: false },
          ],
          stats: [
            { icon: "Users", value: asText(totalEmployees), label: "Total Employees" },
            ...when(attendanceOn, { icon: "CheckCircle" as const, value: asText(presentToday), label: "Present Today" }),
            ...when(leaveShown, { icon: "Calendar" as const, value: asText(onLeave), label: "On Leave" }),
          ],
        };
      }

      if (role === UserRole.EMPLOYEE) {
        const attendanceRes = attendanceOn
          ? await apiClient.getMyAttendance({
              view: AttendanceViewType.MONTHLY,
              date: today,
              limit: 100,
            })
          : undefined;
        const summary = attendanceRes?.data?.summary;
        const attendances = attendanceRes?.data?.attendances ?? [];
        const workedDays =
          (summary?.present ?? 0) +
          (summary?.late ?? 0) +
          (summary?.half_day ?? 0);
        const countedDays = workedDays + (summary?.absent ?? 0) + (summary?.on_leave ?? 0);

        return {
          metrics: [
            ...when(attendanceOn, { value: percent(workedDays, countedDays), label: "Attendance", active: true }),
            ...when(leaveShown, { value: asText(summary?.on_leave ?? 0), label: "Leave Days", active: true }),
            ...when(attendanceOn, { value: asText(summary?.late ?? 0), label: "Late Arrivals", active: false }),
            { value: unavailable, label: "Tasks Done", active: false },
          ],
          stats: [
            ...when(attendanceOn, { icon: "Clock" as const, value: latestCheckIn(attendances), label: "Check-in Time" }),
            { icon: "CheckCircle", value: unavailable, label: "Tasks Today" },
            ...when(leaveShown, { icon: "Calendar" as const, value: asText(summary?.on_leave ?? 0), label: "Leave Days" }),
          ],
        };
      }

      return {
        metrics: [
          { value: unavailable, label: "System Uptime", active: true },
          { value: unavailable, label: "Active Users", active: true },
          { value: unavailable, label: "Pending Issues", active: false },
          { value: unavailable, label: "Security", active: false },
        ],
        stats: [
          { icon: "Users", value: unavailable, label: "Organizations" },
          { icon: "CheckCircle", value: unavailable, label: "Total Users" },
          { icon: "Briefcase", value: unavailable, label: "Active Systems" },
        ],
      };
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to fetch dashboard banner data");
    }
  },
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    clearDashboardError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWelcomeBannerData.pending, (state) => {
        state.bannerLoading = true;
        state.error = null;
      })
      .addCase(fetchWelcomeBannerData.fulfilled, (state, action) => {
        state.bannerLoading = false;
        state.bannerMetrics = action.payload.metrics;
        state.bannerStats = action.payload.stats;
      })
      .addCase(fetchWelcomeBannerData.rejected, (state, action) => {
        state.bannerLoading = false;
        state.error = (action.payload as string) ?? "Failed to fetch dashboard banner data";
      });
  },
});

export const { clearDashboardError } = dashboardSlice.actions;
export default dashboardSlice.reducer;
