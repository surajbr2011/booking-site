import { whatsappLink } from "@/lib/contact";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

// Floating "Chat on WhatsApp" button shown on every page.
export function WhatsAppButton() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener"
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] hover:bg-[#1ebe5b] transition-colors pl-3.5 pr-3.5 sm:pr-5 py-3.5"
    >
      <WhatsAppIcon size={28} />
      <span className="hidden sm:inline font-bold text-[15px]">WhatsApp Enquiry</span>
    </a>
  );
}
