const fmt = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "---";

export function StepReview({ selectedRoom, nights, guests, checkIn, checkOut, formData }) {
  const rows = [
    ["Room", selectedRoom?.title],
    ["Check in", fmt(checkIn)],
    ["Check out", fmt(checkOut)],
    ["Stay", `${nights} ${nights === 1 ? "night" : "nights"}`],
    ["Guests", `${guests} ${Number(guests) === 1 ? "guest" : "guests"}`],
    ["Name", `${formData.firstName} ${formData.lastName}`.trim()],
    ["Email", formData.email],
    ["Phone", formData.phone],
  ];

  return (
    <div className="space-y-8">
      <div className="bg-[#f8fafc] rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
        <h3 className="text-xl font-black text-[#1e293b] mb-6">Review Your Request</h3>
        <dl className="divide-y divide-gray-100">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-gray-500 font-medium">{label}</dt>
              <dd className="font-bold text-gray-700 text-right break-all">{value || "---"}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 text-sm text-[#1e81b0] font-medium leading-relaxed">
        No payment is taken now. Our team will confirm availability and the rate for your stay before anything is booked.
      </div>

      <div className="flex items-start gap-3 p-4 bg-yellow-50/50 rounded-2xl border border-yellow-100">
        <div className="mt-1">
          <input type="checkbox" id="terms" className="w-5 h-5 rounded-md border-gray-300 text-[#1e81b0] focus:ring-[#1e81b0]" required />
        </div>
        <label htmlFor="terms" className="text-sm text-gray-600 leading-relaxed font-medium cursor-pointer">
          I agree to the <span className="text-[#1e81b0] font-bold underline cursor-pointer">Terms and Conditions</span> and understand the cancellation policy of The Exotica Agonda.
        </label>
      </div>
    </div>
  );
}
