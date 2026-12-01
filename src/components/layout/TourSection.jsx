import Image from "next/image";

export function TourSection() {
  return (
    <section className="relative py-20 md:py-28 flex flex-col items-center justify-center text-center px-4 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image 
          src="/images/resort/pool-garden-1.webp" 
          alt="Exotica Agonda Resort Tour Background"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>
      
      {/* Dark overlay so the heading stays readable on the photo */}
      <div className="absolute inset-0 bg-black/45 z-10" />
      
      {/* Content */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center gap-6 mt-8">
        <h2 className="text-[28px] sm:text-[32px] md:text-[40px] font-bold text-white tracking-tight drop-shadow-lg px-2">
          Take a Tour of The Exotica Agonda!
        </h2>
        <button className="bg-[#1e81b0] hover:bg-[#155a7a] text-white px-10 py-3 rounded-full text-[15px] font-medium transition-all shadow-md">
          Watch Now
        </button>
      </div>
    </section>
  );
}
