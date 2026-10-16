import { DrawLine } from "./DrawLine";
import { Reveal } from "./Reveal";

const features = [
  { title: "Attendance", body: "Employees check in and out against their shift. HR sees today's present, late and absent counts, filters the records and exports them to CSV.", note: "Daily, weekly and monthly views" },
  { title: "Leave", body: "Employees apply for leave, line managers and HR approve it, and balances follow your leave types and policies, including carry-forward.", note: "Types, policies, balances, approvals" },
  { title: "Shifts", body: "Create shifts with start, end, break and grace time. Assign them to employees one by one or in bulk, with date-specific schedules.", note: "Shifts, bulk assignment, schedules" },
  { title: "Payroll", body: "Run payroll from calculation to review, release and paid. It covers absence and late deductions, penalties, allowances, loans, bonuses and tax slabs.", note: "Printable payslips in PKR" },
  { title: "Hiring", body: "Post jobs, upload up to 20 resumes at once, and get every candidate scored and ranked by an AI model, with the reasons shown.", note: "AI resume screening" },
  { title: "Tickets", body: "Employees raise a ticket with a category and priority. HR assigns it, moves it along and closes it with a resolution note.", note: "Open, in progress, closed" },
  { title: "Employees and organization", body: "Keep the employee directory, import staff from a CSV file, and set up departments, holidays and company calendar events.", note: "Directory, bulk CSV import, departments" },
  { title: "Announcements", body: "Publish company announcements with an expiry date and notify employees in the app, with a shared calendar for holidays and events.", note: "In-app notifications" },
  { title: "Reports", body: "Admins get workforce, department, attendance and ticket summaries. HR managers get attendance and leave reports.", note: "Built on live data" },
  { title: "HR assistant", body: "A built-in chatbot answers questions about your own leave balance, attendance, shift and tickets, so HR gets fewer repeat questions.", note: "Available to every employee" },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-24 border-t border-[#d9dcd4]">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-6 py-24 lg:grid-cols-[1fr_2fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1f5f7a]">01 / What it covers</p>
          <h2 className="mt-5 text-[38px] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#0e1a20] sm:text-[52px]">
            The day-to-day work of HR.
          </h2>
          <p className="mt-5 max-w-[360px] text-[17px] leading-relaxed text-[#2c3d46]">
            Ten modules that share one employee record, so nothing has to be typed twice.
          </p>
        </Reveal>

        <ol className="border-b border-[#d9dcd4]">
          {features.map((f, i) => (
            <li key={f.title}>
              <DrawLine />
              <Reveal>
                <div className="grid gap-x-8 gap-y-3 py-9 sm:grid-cols-[56px_1fr]">
                  <span className="font-mono text-sm font-semibold text-[#5f7079]">{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex flex-col gap-3">
                    <h3 className="text-[28px] font-extrabold tracking-[-0.025em] text-[#0e1a20]">{f.title}</h3>
                    <p className="max-w-[560px] text-[17px] leading-relaxed text-[#2c3d46]">{f.body}</p>
                    <p className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#4a5b64]">{f.note}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
