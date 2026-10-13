import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Reveal } from "./Reveal";

const faqs = [
  { q: "Can employees use it on their phones?", a: "Yes. HRMony installs as a mobile app and keeps working with a basic offline screen." },
  { q: "How does the resume screening work?", a: "Resumes are parsed and compared with the job description by an AI model, which returns a score and the reasons for it." },
  { q: "Who can see my data?", a: "Access is role based. Employees see their own records, and HR and admins see what their role allows." },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto flex max-w-[860px] scroll-mt-16 flex-col gap-8 px-6 pb-16 pt-24">
      <Reveal>
        <h2 className="text-[32px] font-extrabold tracking-[-0.03em] sm:text-[38px]">Questions, answered</h2>
      </Reveal>
      <Accordion type="single" collapsible className="border-t border-slate-300">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`item-${i}`} className="border-slate-300">
            <AccordionTrigger className="py-5 text-left text-[18px] font-extrabold hover:no-underline">{f.q}</AccordionTrigger>
            <AccordionContent className="text-[15px] leading-relaxed text-slate-600">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
