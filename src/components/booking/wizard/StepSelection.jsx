import { useFormContext } from "react-hook-form";
import { DatePicker } from "@/components/ui/DatePicker";
import { rooms } from "@/lib/rooms";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

const nextDay = (d) => {
  if (!d) return undefined;
  const x = new Date(`${d}T00:00:00`);
  x.setDate(x.getDate() + 1);
  return x.toISOString().slice(0, 10);
};

export function StepSelection({ selectedRoomId, checkIn }) {
  const { register, setValue, formState: { errors } } = useFormContext();
  const selectCls = "h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 font-bold text-[#1e293b] focus:ring-2 focus:ring-[#1e81b0] outline-none";

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DatePicker label="Check In" {...register("checkIn")} error={errors.checkIn?.message} />
        <DatePicker label="Check Out" min={nextDay(checkIn)} {...register("checkOut")} error={errors.checkOut?.message} />
      </div>

      <div>
        <p className="text-sm text-gray-600 font-semibold px-2 mb-4">Select your room</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rooms.map((room) => (
            <button
              type="button"
              key={room.id}
              onClick={() => setValue("roomId", room.id, { shouldValidate: true })}
              aria-pressed={selectedRoomId == room.id}
              className={cn(
                "relative text-left p-4 rounded-3xl border-2 transition-all duration-300 group overflow-hidden",
                selectedRoomId == room.id ? "border-[#1e81b0] bg-blue-50/40" : "border-gray-100 hover:border-[#1e81b0]/40"
              )}
            >
              <div className="flex gap-4">
                <div className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 shadow-sm">
                  <Image src={room.img} alt="" fill sizes="80px" className="object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <div className="flex flex-col justify-center pr-6">
                  <h4 className="font-bold text-gray-800 text-[15px] leading-snug">{room.title}</h4>
                  <p className="text-[#1e81b0] font-bold text-xs uppercase tracking-wider mt-1">{room.view}</p>
                </div>
              </div>
              {selectedRoomId == room.id && (
                <span className="absolute top-2 right-2 w-6 h-6 bg-[#1e81b0] rounded-full flex items-center justify-center text-white shadow-sm">
                  <Check size={14} strokeWidth={4} />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-sm">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-600 font-semibold px-2">Adults</span>
          <select {...register("adults")} className={selectCls}>
            {[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-600 font-semibold px-2">Children</span>
          <select {...register("children")} className={selectCls}>
            {[0, 1, 2].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
      </div>
    </div>
  );
}
