import Link from "next/link";
import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/Input";

export function StepInformation({ signedIn }) {
  const { register, formState: { errors } } = useFormContext();

  return (
    <div className="space-y-8">
      {!signedIn && (
        <p className="text-sm text-gray-600 bg-[#f8fafc] border border-gray-100 rounded-2xl px-4 py-3">
          Have an account?{" "}
          <Link href="/login/?next=/booking/" className="font-bold text-[#1e81b0] underline underline-offset-2">Sign in</Link>{" "}
          to see this booking under “My bookings”. You can also book as a guest.
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input label="First Name" autoComplete="given-name" {...register("firstName")} error={errors.firstName?.message} />
        <Input label="Last Name" autoComplete="family-name" {...register("lastName")} error={errors.lastName?.message} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input label="Email Address" type="email" autoComplete="email" {...register("email")} error={errors.email?.message} />
        <Input label="Phone Number" type="tel" autoComplete="tel" placeholder="+91 98765 43210" {...register("phone")} error={errors.phone?.message} />
      </div>
      <label className="flex flex-col gap-1">
        <span className="text-sm text-gray-500 font-semibold px-2">Special requests (optional)</span>
        <textarea
          rows={3}
          maxLength={1000}
          {...register("specialRequests")}
          placeholder="Arrival time, dietary needs, celebrations…"
          className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1e81b0]"
        />
      </label>
    </div>
  );
}
