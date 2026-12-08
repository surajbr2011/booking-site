import Link from "next/link";
import { Waves, Car, Phone, Check } from "lucide-react";
import { PHONE_TEL, whatsappLink } from "@/lib/contact";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

const PHONE = PHONE_TEL;

const SERVICES = [
  {
    id: "water-sports",
    icon: Waves,
    title: "Water Sports",
    tag: "Paid activity",
    intro: "Make the most of the Arabian Sea. We arrange water sports with trusted local operators near Agonda and the nearby beaches.",
    items: ["Surfboard classes", "Kayaking", "Dolphin-spotting boat trips", "Snorkelling trips to nearby islands"],
    note: "Activities depend on the season, sea conditions and operator availability. Charges are paid directly for each activity.",
    cta: "Enquire about water sports",
  },
  {
    id: "taxi",
    icon: Car,
    title: "Taxi Services",
    tag: "Paid service",
    intro: "Travel stress-free with our paid taxi service, booked through the front desk with local drivers who know Goa well.",
    items: ["Airport pickup & drop (Dabolim / Mopa)", "Railway station transfers (Madgaon / Canacona)", "Local sightseeing & beach hopping", "Day trips across North & South Goa"],
    note: "Fares depend on the distance and vehicle. Please book at least 24 hours ahead for airport and station transfers.",
    cta: "Book a taxi",
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="py-20 px-6 bg-[#F8F6F0]">
      <div className="max-w-[1100px] mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-[32px] md:text-[40px] font-bold text-[#0b5f86] tracking-tight">Activities &amp; Travel</h2>
          <p className="mt-3 text-[16px] text-[#334155]">Water sports and taxis arranged for you by our front desk.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {SERVICES.map(({ id, icon: Icon, title, tag, intro, items, note, cta }) => (
            <article key={id} className="bg-white rounded-[36px] p-7 sm:p-9 shadow-[0_10px_40px_rgba(0,0,0,0.06)] flex flex-col">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-[#1e81b0]/10 text-[#1e81b0] flex items-center justify-center shrink-0">
                  <Icon size={28} />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider bg-[#fef3c7] text-[#92400e] px-3 py-1 rounded-full">{tag}</span>
              </div>
              <h3 className="text-[24px] md:text-[26px] font-bold text-[#1e293b] mb-3">{title}</h3>
              <p className="text-[15px] text-[#475569] leading-relaxed mb-5">{intro}</p>
              <ul className="space-y-2.5 mb-5">
                {items.map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-[15px] text-[#1e293b]">
                    <Check size={18} className="text-[#1e81b0] shrink-0 mt-0.5" /> {it}
                  </li>
                ))}
              </ul>
              <p className="text-[13px] text-[#64748b] leading-relaxed mb-7">{note}</p>
              <div className="mt-auto flex flex-col sm:flex-row flex-wrap gap-3">
                <Link
                  href={`/contact/?service=${id}`}
                  className="flex-1 text-center bg-[#1e81b0] hover:bg-[#15648a] text-white font-bold text-[14px] px-5 py-3 rounded-full transition-colors"
                >
                  {cta}
                </Link>
                <a
                  href={whatsappLink(`Hi, I'd like to book ${id === "taxi" ? "a taxi" : "water sports"} through The Exotica Agonda.`)}
                  target="_blank"
                  rel="noopener"
                  aria-label={`WhatsApp about ${title.toLowerCase()}`}
                  className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-white font-bold text-[14px] px-5 py-3 rounded-full transition-colors"
                >
                  <WhatsAppIcon size={18} /> WhatsApp
                </a>
                <a
                  href={`tel:${PHONE}`}
                  aria-label="Call us"
                  className="flex items-center justify-center gap-2 border-2 border-[#1e81b0] text-[#1e81b0] hover:bg-[#1e81b0]/5 font-bold text-[14px] px-4 py-3 rounded-full transition-colors"
                >
                  <Phone size={16} /> <span className="sm:hidden lg:inline">Call</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
