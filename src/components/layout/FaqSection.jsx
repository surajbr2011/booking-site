import { Plus } from "lucide-react";
import { FAQS, JsonLd, faqJsonLd } from "@/lib/site";

// Plain HTML answers (always in the page source) so search and AI answer engines can read them.
export function FaqSection() {
  return (
    <section id="faq" className="py-20 px-6 bg-[#F8F6F0]" aria-labelledby="faq-title">
      <JsonLd data={faqJsonLd()} />
      <div className="max-w-[860px] mx-auto">
        <h2 id="faq-title" className="text-[32px] md:text-[40px] font-bold text-[#0b5f86] text-center tracking-tight mb-3">
          Frequently Asked Questions
        </h2>
        <p className="text-center text-[16px] text-[#334155] mb-10">Quick answers about staying at The Exotica Agonda.</p>
        <div className="space-y-3">
          {FAQS.map(({ q, a }, i) => (
            <details key={q} className="group bg-white rounded-2xl shadow-sm open:shadow-md transition-shadow" open={i === 0}>
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-5 font-bold text-[16px] text-[#1e293b] [&::-webkit-details-marker]:hidden">
                <h3 className="text-[16px] font-bold">{q}</h3>
                <Plus size={20} className="shrink-0 text-[#1e81b0] transition-transform group-open:rotate-45" />
              </summary>
              <p className="px-6 pb-5 -mt-1 text-[15px] text-[#475569] leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
