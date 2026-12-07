import { useFormContext } from "react-hook-form";
import { inr, fmtDate } from "@/lib/api";

export function StepReview({ quote, formData }) {
  const { register, formState: { errors } } = useFormContext();
  if (!quote) return null;
  const guests = `${quote.adults} adult${quote.adults > 1 ? "s" : ""}${quote.children ? `, ${quote.children} child${quote.children > 1 ? "ren" : ""}` : ""}`;
  const rows = [
    ["Room", quote.room_name],
    ["Check in", `${fmtDate(quote.check_in)} · from 12:00 pm`],
    ["Check out", `${fmtDate(quote.check_out)} · by 11:00 am`],
    ["Guests", guests],
    ["Name", `${formData.firstName} ${formData.lastName}`.trim()],
    ["Email", formData.email],
    ["Phone", formData.phone],
  ];

  return (
    <div className="space-y-6">
      <div className="bg-[#f8fafc] rounded-3xl p-6 md:p-8 border border-gray-100">
        <h3 className="text-xl font-black text-[#1e293b] mb-4">Review your booking</h3>
        <dl className="divide-y divide-gray-100">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-gray-500 font-medium">{label}</dt>
              <dd className="font-bold text-gray-700 text-right break-all">{value || "—"}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="rounded-3xl p-6 md:p-8 border border-[#1e81b0]/20 bg-blue-50/40">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-gray-600">{inr(quote.rate_per_night)} × {quote.nights} night{quote.nights > 1 ? "s" : ""}</span><span className="font-bold">{inr(quote.subtotal)}</span></div>
          {quote.tax > 0 && (
            <div className="flex justify-between"><span className="text-gray-600">Taxes ({quote.tax_percent}%)</span><span className="font-bold">{inr(quote.tax)}</span></div>
          )}
          <div className="flex justify-between pt-3 mt-2 border-t border-[#1e81b0]/20 text-base">
            <span className="font-black text-[#1e293b]">Total payable now</span>
            <span className="font-black text-[#1e81b0] text-xl">{inr(quote.total)}</span>
          </div>
        </div>
      </div>

      <label className="flex items-start gap-3 p-4 bg-yellow-50/60 rounded-2xl border border-yellow-100 cursor-pointer">
        <input type="checkbox" {...register("agree")} className="mt-1 w-5 h-5 rounded-md border-gray-300 text-[#1e81b0] focus:ring-[#1e81b0]" />
        <span className="text-sm text-gray-700 leading-relaxed">
          I confirm these details are correct and accept the resort’s booking and cancellation policy. Valid photo ID is required at check-in.
          {errors.agree && <span className="block text-red-600 font-semibold mt-1">{errors.agree.message}</span>}
        </span>
      </label>
    </div>
  );
}
