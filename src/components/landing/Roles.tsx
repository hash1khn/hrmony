"use client";

import Image from "next/image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const roles = [
  {
    id: "employee",
    image: "/images/landing/role-employee.jpg",
    alt: "A smiling employee working at a laptop at her desk",
    label: "Employees",
    headline: "Your own attendance, leave and payslips.",
    points: ["Check in and out, and see your own attendance", "Apply for leave and follow the request", "View and print your payslips", "Raise a ticket or ask the HR assistant"],
  },
  {
    id: "hr",
    image: "/images/landing/role-hr.jpg",
    alt: "HR team members talking through a decision around a table",
    label: "HR managers",
    headline: "Every request and decision in one place.",
    points: ["Approve leave and review attendance", "Post jobs, screen resumes and shortlist candidates", "Assign and close employee tickets", "Import staff and manage the directory"],
  },
  {
    id: "admin",
    image: "/images/landing/role-admin.jpg",
    alt: "A manager presenting a plan on a whiteboard to the team",
    label: "Admins",
    headline: "Set the rules once. They apply everywhere.",
    points: ["Configure leave types, policies, shifts and holidays", "Set up departments, tax slabs and penalties", "Run payroll from calculation to payment", "Review workforce, attendance and ticket reports"],
  },
];

export function Roles() {
  return (
    <section id="roles" className="scroll-mt-24 border-t border-[#d9dcd4]">
      <div className="mx-auto max-w-[1240px] px-6 py-24">
        <div className="max-w-[720px]">
          <h2 className="text-[38px] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#0e1a20] sm:text-[52px]">
            Everyone sees their own side of HR.
          </h2>
        </div>

        <Tabs defaultValue="employee" orientation="vertical" className="mt-14 grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <TabsList className="h-auto flex-col items-stretch justify-start gap-0 rounded-none bg-transparent p-0">
            {roles.map((r) => (
              <TabsTrigger
                key={r.id}
                value={r.id}
                className="justify-start rounded-none border-t border-[#d9dcd4] bg-transparent px-0 py-5 text-left text-[26px] font-extrabold tracking-[-0.02em] text-[#5f7079] shadow-none transition-colors last:border-b hover:text-[#0e1a20] data-[state=active]:bg-transparent data-[state=active]:text-[#0e1a20] data-[state=active]:shadow-none data-[state=active]:underline data-[state=active]:decoration-[#e2552d] data-[state=active]:decoration-4 data-[state=active]:underline-offset-8 sm:text-[32px]"
              >
                {r.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {roles.map((r) => (
            <TabsContent key={r.id} value={r.id} className="mt-0 data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-3 data-[state=active]:duration-500 motion-reduce:animate-none">
              <div className="overflow-hidden rounded-xl border border-[#d9dcd4] bg-white">
                <div className="relative aspect-[16/8]">
                  <Image src={r.image} alt={r.alt} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
                </div>
                <div className="p-8 sm:p-10">
                <h3 className="text-[26px] font-extrabold leading-tight tracking-[-0.025em] text-[#0e1a20] sm:text-[32px]">{r.headline}</h3>
                <ul className="mt-6 divide-y divide-[#eef0ea]">
                  {r.points.map((p) => (
                    <li key={p} className="py-4 text-[17px] text-[#2c3d46]">
                      {p}
                    </li>
                  ))}
                </ul>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
