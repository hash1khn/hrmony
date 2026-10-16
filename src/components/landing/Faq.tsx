import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Reveal } from "./Reveal";

const faqs = [
  { q: "Can employees use it on their phones?", a: "Yes. HRMony installs as a mobile app and shows a basic offline screen when there is no connection." },
  { q: "How does the resume screening work?", a: "Upload up to 20 resumes at a time. An AI model compares each one with the job description and returns a score with the matched and missing skills. You make the final call." },
  { q: "How are interviews scheduled?", a: "When you shortlist a candidate, an interview invite goes out by email with a Google Calendar event. HR connects their Google Calendar once in settings." },
  { q: "Who can see my data?", a: "Access is role based. Employees see their own records. HR and admins see what their role allows." },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto grid max-w-[1240px] scroll-mt-24 gap-10 px-6 py-24 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
      <Reveal>
        <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1f5f7a]">05 / FAQ</p>
        <h2 className="mt-5 text-[38px] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#0e1a20] sm:text-[52px]">
          Common questions.
        </h2>
      </Reveal>
      <Accordion type="single" collapsible className="border-t border-[#0e1a20]">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`item-${i}`} className="border-b border-[#d9dcd4]">
            <AccordionTrigger className="py-6 text-left text-[19px] font-extrabold text-[#0e1a20] hover:text-[#1f5f7a] hover:no-underline">{f.q}</AccordionTrigger>
            <AccordionContent className="max-w-[560px] text-[16px] leading-relaxed text-[#2c3d46]">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
