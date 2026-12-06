import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/BookingWizard";

export const dynamic = 'force-dynamic';

export default function BookingPage() {
  return (
    <main className="min-h-screen bg-[#A0E0EF] pt-32 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-black text-[#1e293b] mb-4">Book Your Stay</h1>
          <p className="text-gray-700 font-medium">Complete the steps below to confirm your reservation at The Exotica Agonda.</p>
        </div>
        
        <Suspense fallback={<div className="p-20 text-center font-bold text-gray-400">Loading booking wizard...</div>}>
          <BookingWizard />
        </Suspense>
      </div>
    </main>
  );
}
