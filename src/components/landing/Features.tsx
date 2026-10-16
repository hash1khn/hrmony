import { DrawLine } from "./DrawLine";
import { Reveal } from "./Reveal";

const features = [
  { title: "Attendance", body: "Employees check in and out. HR sees who is late, absent or on leave today, and can pull daily or monthly records without asking anyone.", note: "Daily and monthly records, late tracking" },
  { title: "Leave", body: "Requests go to the right approver, balances follow your leave policy, and every request keeps a clear history.", note: "Policies, balances, approvals" },
  { title: "Shifts", body: "Build rosters, let employees ask to swap with a teammate, and approve the swap in one click.", note: "Rosters and swap requests" },
  { title: "Tickets", body: "Payroll questions, equipment, access. Employees raise it once, HR replies and resolves in the same thread.", note: "Open, in progress, resolved" },
  { title: "Reports", body: "Attendance, leave and ticket trends side by side, ready for your monthly review.", note: "Charts and exportable summaries" },
  { title: "HR assistant", body: "A built-in chatbot answers policy questions and looks up an employee's own records, so HR gets fewer repeat questions.", note: "Available to every employee" },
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
            Six modules that share one employee record, so nothing has to be typed twice.
          </p>
        </Reveal>

        <ol className="border-b border-[#d9dcd4]">
          {features.map((f, i) => (
            <li key={f.title}>
              <DrawLine />
              <Reveal>
                <div className="grid gap-x-8 gap-y-3 py-9 sm:grid-cols-[56px_1fr]">
                  <span className="font-mono text-sm font-semibold text-[#5f7079]">0{i + 1}</span>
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
