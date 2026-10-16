import { Reveal } from "./Reveal";

const items = [
  { title: "Role-based access", body: "Four roles decide who sees what. Employees see their own records. HR and admins see what their role allows." },
  { title: "Secure sign-in", body: "Token-based authentication backed by Supabase, with protected routes on every dashboard." },
  { title: "Works on any device", body: "Installable as a mobile app, with an offline screen when the connection drops." },
];

export function Security() {
  return (
    <section id="security" className="scroll-mt-24 border-y border-[#d9dcd4] bg-white">
      <div className="mx-auto max-w-[1240px] px-6 py-24">
        <Reveal className="max-w-[720px]">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1f5f7a]">04 / Security</p>
          <h2 className="mt-5 text-[38px] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#0e1a20] sm:text-[52px]">
            Employee data stays with the right people.
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-y-10 md:grid-cols-3">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 0.05}>
              <div className="h-full border-[#d9dcd4] md:border-l md:pl-8 md:pr-6 md:first:border-l-0 md:first:pl-0">
                <h3 className="text-[22px] font-extrabold tracking-[-0.02em] text-[#0e1a20]">{it.title}</h3>
                <p className="mt-3 text-[16px] leading-relaxed text-[#2c3d46]">{it.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
