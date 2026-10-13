import { BarChart3, CalendarDays, Clock, MessageCircle, Repeat, Ticket, type LucideIcon } from "lucide-react";
import { Reveal } from "./Reveal";

const features: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Clock, title: "Attendance", body: "Check in and out, track late arrivals and review daily or monthly records without chasing anyone." },
  { icon: CalendarDays, title: "Leave management", body: "Apply, approve and track balances against your leave policy, with a clear history for every request." },
  { icon: Repeat, title: "Shifts and swaps", body: "Plan rosters, let employees request swaps and keep every shift covered." },
  { icon: Ticket, title: "Support tickets", body: "Employees raise issues, HR responds and resolves, and nothing gets lost in a chat thread." },
  { icon: BarChart3, title: "Reports and insight", body: "Attendance, leave and ticket trends in one view, ready for your next review meeting." },
  { icon: MessageCircle, title: "Virtual HR assistant", body: "Employees get instant answers about policies and their own records, any time of day." },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-16 border-y border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-6 py-24">
        <Reveal className="flex max-w-[640px] flex-col gap-3.5">
          <span className="text-[13px] font-extrabold tracking-[0.08em] text-[#3f6a7e]">EVERYDAY HR</span>
          <h2 className="text-[34px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[42px]">
            Everything your team asks HR for, handled.
          </h2>
          <p className="text-[17px] leading-relaxed text-slate-600">
            One system replaces the spreadsheets, chat threads and email chains.
          </p>
        </Reveal>
        <div className="flex flex-wrap gap-5">
          {features.map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} delay={(i % 3) * 0.06} className="min-w-0 flex-[1_1_320px]">
              <div className="flex h-full flex-col gap-3.5 rounded-[20px] border border-slate-200 bg-white p-7 transition-colors hover:border-[#9fbac6]">
                <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#e1ecf0] text-[#2f5568]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="text-xl font-extrabold">{title}</h3>
                <p className="text-[15px] leading-relaxed text-slate-600">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
