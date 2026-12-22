import { afterEach, describe, expect, it, vi } from "vitest";
import { apiClient } from "@/lib/api";
import { UserRole } from "@/types/auth.types";
import { fetchWelcomeBannerData } from "./dashboardSlice";

const page = { data: { items: [], pagination: { total: 2 } } };

function stubApi() {
  return {
    getJobs: vi.spyOn(apiClient, "getJobs").mockResolvedValue(page as never),
    searchEmployees: vi.spyOn(apiClient, "searchEmployees").mockResolvedValue(page as never),
    getAttendances: vi.spyOn(apiClient, "getAttendances").mockResolvedValue(page as never),
    getMyAttendance: vi.spyOn(apiClient, "getMyAttendance").mockResolvedValue({ data: { summary: {}, attendances: [] } } as never),
  };
}

async function run(role: UserRole, flags: { jobsOn: boolean; attendanceOn: boolean; leaveOn: boolean }) {
  const action = await fetchWelcomeBannerData({ role, ...flags })(vi.fn(), () => ({}), undefined);
  const payload = action.payload as { metrics: { label: string }[]; stats: { label: string }[] };
  return { metrics: payload.metrics.map((m) => m.label), stats: payload.stats.map((s) => s.label) };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("fetchWelcomeBannerData", () => {
  it("admin with every module on loads jobs and who is on leave", async () => {
    const api = stubApi();
    const banner = await run(UserRole.ADMIN, { jobsOn: true, attendanceOn: true, leaveOn: true });
    expect(api.getJobs).toHaveBeenCalledTimes(3);
    expect(api.getAttendances).toHaveBeenCalledTimes(1);
    expect(banner.metrics).toEqual(["Open Jobs", "Filled Jobs", "Applications", "Output"]);
    expect(banner.stats).toEqual(["Open Jobs", "New Hires", "On Leave"]);
  });

  it("admin with recruitment and leave off sends no job or leave request", async () => {
    const api = stubApi();
    const banner = await run(UserRole.ADMIN, { jobsOn: false, attendanceOn: true, leaveOn: false });
    expect(api.getJobs).not.toHaveBeenCalled();
    expect(api.getAttendances).not.toHaveBeenCalled();
    expect(api.searchEmployees).toHaveBeenCalledTimes(1);
    expect(banner.metrics).toEqual(["Output"]);
    expect(banner.stats).toEqual(["New Hires"]);
  });

  it("admin with leave on but attendance off skips the on-leave count", async () => {
    const api = stubApi();
    const banner = await run(UserRole.ADMIN, { jobsOn: false, attendanceOn: false, leaveOn: true });
    expect(api.getAttendances).not.toHaveBeenCalled();
    expect(banner.stats).toEqual(["New Hires"]);
  });

  it("HR manager with attendance off sends no attendance request", async () => {
    const api = stubApi();
    const banner = await run(UserRole.HR_MANAGER, { jobsOn: true, attendanceOn: false, leaveOn: true });
    expect(api.getAttendances).not.toHaveBeenCalled();
    expect(banner.metrics).toEqual(["New Hires"]);
    expect(banner.stats).toEqual(["Total Employees"]);
  });

  it("HR manager with attendance and leave on loads present, on leave and absent", async () => {
    const api = stubApi();
    const banner = await run(UserRole.HR_MANAGER, { jobsOn: false, attendanceOn: true, leaveOn: true });
    expect(api.getAttendances).toHaveBeenCalledTimes(3);
    expect(banner.metrics).toEqual(["Attendance", "On Leave", "Absent", "New Hires"]);
  });

  it("employee with attendance off sends no attendance request", async () => {
    const api = stubApi();
    const banner = await run(UserRole.EMPLOYEE, { jobsOn: false, attendanceOn: false, leaveOn: true });
    expect(api.getMyAttendance).not.toHaveBeenCalled();
    expect(banner.metrics).toEqual(["Tasks Done"]);
    expect(banner.stats).toEqual(["Tasks Today"]);
  });

  it("employee with attendance on loads the monthly attendance", async () => {
    const api = stubApi();
    await run(UserRole.EMPLOYEE, { jobsOn: false, attendanceOn: true, leaveOn: false });
    expect(api.getMyAttendance).toHaveBeenCalledTimes(1);
  });
});
