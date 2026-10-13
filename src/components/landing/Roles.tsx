import { Reveal } from "./Reveal";

const roles = [
  { title: "Employees", body: "Check in, apply for leave, swap shifts, raise tickets and ask the assistant." },
  { title: "HR managers", body: "Approve requests, manage hiring and keep the whole team on track." },
  { title: "Admins", body: "Configure policies, shifts and departments, and review reports." },
  { title: "Super admins", body: "Oversee accounts, access and the whole organization." },
];

export function Roles() {
  return (
    <section id="roles" className="scroll-mt-16 bg-[#e9f0f3]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-11 px-6 py-24">
        <Reveal className="flex max-w-[640px] flex-col gap-3.5">
          <span className="text-[13px] font-extrabold tracking-[0.08em] text-[#3f6a7e]">BUILT FOR EVERY ROLE</span>
          <h2 className="text-[34px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[42px]">
            The right tools for the right people.
          </h2>
        </Reveal>
        <div className="flex flex-wrap gap-5">
          {roles.map((r, i) => (
            <Reveal key={r.title} delay={i * 0.05} className="min-w-0 flex-[1_1_240px]">
              <div className="flex h-full flex-col gap-2.5 rounded-[20px] bg-white p-6">
                <h3 className="text-[19px] font-extrabold">{r.title}</h3>
                <p className="text-[15px] leading-relaxed text-slate-600">{r.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
