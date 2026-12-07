"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, User, CreditCard, ChevronRight, ChevronLeft, Check, Loader2, Lock, AlertCircle } from "lucide-react";
import Image from "next/image";
import { rooms } from "@/lib/rooms";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { api, inr, fmtDate, loadRazorpay } from "@/lib/api";
import { useGuestAuth } from "@/lib/guest-auth-context";
import { StepSelection } from "./wizard/StepSelection";
import { StepInformation } from "./wizard/StepInformation";
import { StepReview } from "./wizard/StepReview";
import { BookingSuccess } from "./wizard/BookingSuccess";

const todayISO = () => new Date().toISOString().slice(0, 10);

const step1Schema = yup.object({
  checkIn: yup.string().required("Check-in date is required").test("future", "Check-in must be today or later", (v) => !v || v >= todayISO()),
  checkOut: yup.string().required("Check-out date is required").test("after", "Check-out must be after check-in", function (v) {
    return !v || !this.parent.checkIn || v > this.parent.checkIn;
  }),
  roomId: yup.number().typeError("Please select a room").required("Please select a room"),
  adults: yup.number().min(1).max(6).required(),
  children: yup.number().min(0).max(6).required(),
});
const step2Schema = yup.object({
  firstName: yup.string().trim().required("First name is required").max(60),
  lastName: yup.string().trim().required("Last name is required").max(60),
  email: yup.string().trim().email("Invalid email").required("Email is required"),
  phone: yup.string().trim().required("Phone number is required").matches(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
  specialRequests: yup.string().max(1000),
});
const step3Schema = yup.object({
  agree: yup.boolean().oneOf([true], "Please accept the booking terms"),
});

export function BookingWizard() {
  const [step, setStep] = useState(1);
  const [quote, setQuote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const pending = useRef(null); // { booking, razorpay, expiresAt }
  const { user } = useGuestAuth();

  const searchParams = useSearchParams();
  const urlRoomId = Number(searchParams.get("roomId"));

  const methods = useForm({
    resolver: yupResolver(step === 1 ? step1Schema : step === 2 ? step2Schema : step3Schema),
    defaultValues: {
      checkIn: searchParams.get("checkIn") || "",
      checkOut: searchParams.get("checkOut") || "",
      roomId: rooms.some((r) => r.id === urlRoomId) ? urlRoomId : rooms[0].id,
      adults: 2,
      children: 0,
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      specialRequests: "",
      agree: false,
    },
  });
  const { handleSubmit, watch, trigger, getValues, setValue } = methods;

  // Prefill guest details for signed-in guests
  useEffect(() => {
    if (!user) return;
    const [first, ...rest] = (user.name || "").split(" ");
    if (!getValues("firstName")) setValue("firstName", first || "");
    if (!getValues("lastName")) setValue("lastName", rest.join(" "));
    if (!getValues("email")) setValue("email", user.email || "");
    if (!getValues("phone") && user.phone) setValue("phone", user.phone);
  }, [user, getValues, setValue]);

  const selectedRoomId = watch("roomId");
  const selectedRoom = useMemo(() => rooms.find((r) => r.id === Number(selectedRoomId)), [selectedRoomId]);
  const checkIn = watch("checkIn");
  const checkOut = watch("checkOut");
  const adults = Number(watch("adults"));
  const children = Number(watch("children"));

  // Any change to the stay invalidates the price and any held room
  useEffect(() => {
    setQuote(null);
    releaseHold();
  }, [checkIn, checkOut, selectedRoomId, adults, children]); // eslint-disable-line react-hooks/exhaustive-deps

  function releaseHold() {
    const p = pending.current;
    pending.current = null;
    if (p) api("bookings/release.php", { body: { order_id: p.razorpay.order_id } }).catch(() => {});
  }

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    return Math.max(0, Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000));
  }, [checkIn, checkOut]);

  const scrollTop = () => typeof window !== "undefined" && window.scrollTo({ top: 0, behavior: "smooth" });

  const handleNext = async () => {
    setError("");
    if (!(await trigger())) return;
    if (step === 1) {
      setBusy(true);
      try {
        const v = getValues();
        const res = await api("quote.php", {
          body: { room_id: Number(v.roomId), check_in: v.checkIn, check_out: v.checkOut, adults: Number(v.adults), children: Number(v.children) },
        });
        if (!res.available) {
          setError("Sorry, this room is already booked for some of those dates. Please try different dates or the other room.");
          return;
        }
        setQuote(res.quote);
      } catch (e) {
        setError(e.message);
        return;
      } finally {
        setBusy(false);
      }
    }
    setStep((s) => s + 1);
    scrollTop();
  };

  const handleBack = () => {
    setError("");
    setStep((s) => s - 1);
  };

  async function startPayment() {
    const v = getValues();
    let p = pending.current;
    if (!p || Date.now() > p.expiresAt) {
      const res = await api("bookings/create.php", {
        body: {
          room_id: Number(v.roomId),
          check_in: v.checkIn,
          check_out: v.checkOut,
          adults: Number(v.adults),
          children: Number(v.children),
          name: `${v.firstName} ${v.lastName}`.trim(),
          email: v.email.trim(),
          phone: v.phone.trim(),
          special_requests: v.specialRequests?.trim() || "",
        },
      });
      p = { ...res, expiresAt: Date.now() + (res.hold_minutes - 1) * 60000 };
      pending.current = p;
    }
    const Razorpay = await loadRazorpay();
    return new Promise((resolve, reject) => {
      const rzp = new Razorpay({
        key: p.razorpay.key,
        order_id: p.razorpay.order_id,
        amount: p.razorpay.amount,
        currency: p.razorpay.currency,
        name: p.razorpay.name,
        description: p.razorpay.description,
        image: "/images/brand/exotica-logo-gold.png",
        prefill: p.razorpay.prefill,
        notes: { booking_reference: p.booking.reference },
        theme: { color: "#1e81b0" },
        handler: async (resp) => {
          try {
            const { booking } = await api("bookings/verify.php", { body: resp });
            pending.current = null;
            resolve(booking);
          } catch (e) {
            reject(new Error(`Payment received but we could not confirm it automatically (${e.message}). Please note reference ${p.booking.reference} and contact the resort — you will not be charged twice.`));
          }
        },
        modal: {
          ondismiss: () => reject(new Error("Payment was not completed. Your room is held for a few minutes — press Pay again to retry.")),
        },
      });
      rzp.on("payment.failed", (r) => {
        // Razorpay keeps the window open so the guest can retry another method.
        setError(r?.error?.description || "Payment failed. Please try another payment method.");
      });
      rzp.open();
    });
  }

  const onSubmit = async () => {
    if (step < 3) return handleNext();
    setBusy(true);
    setError("");
    try {
      const booking = await startPayment();
      setResult(booking);
      scrollTop();
    } catch (e) {
      setError(e.message);
      if (e.status === 409) pending.current = null;
    } finally {
      setBusy(false);
    }
  };

  if (result) return <BookingSuccess booking={result} room={selectedRoom} />;

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start">
      <div className="flex-1 w-full bg-white rounded-[32px] md:rounded-[40px] shadow-2xl border border-gray-50 overflow-hidden order-2 lg:order-1">
        <div className="bg-[#f8fafc] px-6 md:px-8 py-5 border-b border-gray-100 flex items-center justify-between gap-3">
          {[
            { id: 1, label: "Dates", icon: Calendar },
            { id: 2, label: "Details", icon: User },
            { id: 3, label: "Payment", icon: CreditCard },
          ].map((s) => (
            <div key={s.id} className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300",
                  step === s.id ? "bg-[#1e81b0] text-white shadow-lg" : step > s.id ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
                )}
              >
                {step > s.id ? <Check size={20} strokeWidth={3} /> : <s.icon size={20} />}
              </div>
              <span className={cn("text-sm font-bold tracking-wide", step !== s.id && "hidden sm:inline", step === s.id ? "text-[#1e81b0]" : step > s.id ? "text-green-600" : "text-gray-500")}>
                {s.label}
              </span>
              {s.id < 3 && <div className="hidden xl:block w-6 h-[2px] bg-gray-200 ml-1" />}
            </div>
          ))}
        </div>

        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 sm:p-8 md:p-12" noValidate>
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <StepSelection selectedRoomId={selectedRoomId} checkIn={checkIn} />
                </motion.div>
              )}
              {step === 2 && (
                <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <StepInformation signedIn={!!user} />
                </motion.div>
              )}
              {step === 3 && (
                <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <StepReview quote={quote} formData={getValues()} />
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <div role="alert" className="mt-8 flex gap-3 items-start p-4 rounded-2xl bg-red-50 border border-red-100 text-red-700 text-sm font-medium">
                <AlertCircle size={18} className="shrink-0 mt-0.5" /> <span>{error}</span>
              </div>
            )}

            <div className="mt-10 flex gap-4">
              {step > 1 && (
                <Button key="back" type="button" onClick={handleBack} disabled={busy} className="flex-1 bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50 py-4 font-bold">
                  <ChevronLeft className="mr-2" size={20} /> Back
                </Button>
              )}
              {step < 3 ? (
                <Button key="next" type="button" onClick={handleNext} disabled={busy} className="flex-1 bg-[#1e81b0] py-4 text-white font-bold group">
                  {busy ? <Loader2 className="animate-spin" size={20} /> : <>Continue <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" size={20} /></>}
                </Button>
              ) : (
                <Button key="pay" type="submit" disabled={busy || !quote} className="flex-[2] bg-[#1e81b0] py-4 text-white font-black text-base sm:text-lg shadow-xl shadow-blue-500/20">
                  {busy ? (
                    <><Loader2 className="mr-2 animate-spin" size={20} /> Processing…</>
                  ) : (
                    <><Lock className="mr-2" size={18} /> Pay {quote ? inr(quote.total) : ""} &amp; Confirm</>
                  )}
                </Button>
              )}
            </div>
            {step === 3 && (
              <p className="mt-4 text-center text-xs text-gray-500">Secure payment by Razorpay — UPI, cards, net banking and wallets.</p>
            )}
          </form>
        </FormProvider>
      </div>

      <aside className="w-full lg:w-80 shrink-0 lg:sticky lg:top-32 order-1 lg:order-2">
        <div className="bg-white rounded-[32px] md:rounded-[40px] shadow-2xl border border-gray-50 overflow-hidden">
          <div className="relative h-44">
            {selectedRoom?.img && <Image src={selectedRoom.img} alt={selectedRoom.title} fill sizes="(max-width: 1024px) 100vw, 320px" className="object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6">
              <h3 className="text-white font-black text-lg leading-tight">{selectedRoom?.title}</h3>
              <p className="text-white/85 text-sm font-medium">{selectedRoom?.view}</p>
            </div>
          </div>
          <div className="p-6 md:p-8 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Check In</p>
                <p className="font-bold text-[#1e293b]">{checkIn ? fmtDate(checkIn) : "—"}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Check Out</p>
                <p className="font-bold text-[#1e293b]">{checkOut ? fmtDate(checkOut) : "—"}</p>
              </div>
            </div>
            <div className="pt-5 border-t border-gray-100 flex justify-between">
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Stay</p>
                <p className="font-bold text-[#1e293b]">{nights} {nights === 1 ? "Night" : "Nights"}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Guests</p>
                <p className="font-bold text-[#1e293b]">{adults + children}</p>
              </div>
            </div>
            {quote && (
              <div className="pt-5 border-t border-gray-100 flex justify-between items-end">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Total</p>
                <p className="text-2xl font-black text-[#1e81b0]">{inr(quote.total)}</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
