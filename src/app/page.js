"use client";

import { HeroBanner } from "@/components/layout/HeroBanner";
import { BookingWidget } from "@/components/layout/BookingWidget";
import { TourSection } from "@/components/layout/TourSection";
import { DestinationsSection } from "@/components/layout/DestinationsSection";
import { ServicesSection } from "@/components/layout/ServicesSection";
import { FaqSection } from "@/components/layout/FaqSection";
import { TestimonialCarousel } from "@/components/layout/TestimonialCarousel";
import { useRouter } from "next/navigation";
import { openBooking } from "@/lib/booking-link";
import { rooms } from "@/lib/rooms";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { RoomSkeleton } from "@/components/ui/Skeleton";

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleBook = () => openBooking();

  return (
    <>
      <HeroBanner
        srTitle="The Exotica Agonda – Resort near Agonda Beach, South Goa"
        slides={[
          {
            src: "/images/hero/slide-pool-cottages.webp",
            alt: "Pool in front of the garden cottages at The Exotica Agonda",
            title: ["Escape to", "Paradise"],
            text: "Experience the perfect blend of comfort, nature, and coastal beauty at",
            highlight: "Exotica Agonda.",
          },
          {
            src: "/images/hero/slide-garden-path.webp",
            alt: "Garden pathway between the cottages under the palms",
            title: ["Where Serenity", "Meets the Sea"],
            text: "Discover peaceful moments and unforgettable experiences near the beautiful",
            highlight: "Agonda Beach.",
          },
          {
            src: "/images/hero/slide-verandah-swing.webp",
            alt: "Cane swing on a cottage verandah",
            title: ["Your Perfect", "Coastal Getaway"],
            text: "Relax, unwind, and embrace the tropical charm of",
            highlight: "South Goa.",
            position: "65% 50%",
          },
          {
            src: "/images/hero/slide-cottage-front.webp",
            alt: "Cottage front with palms and a cane swing",
            title: ["Stay Close to", "Nature"],
            text: "Surrounded by natural beauty, every moment becomes a",
            highlight: "beautiful memory.",
            position: "60% 50%",
          },
          {
            src: "/images/hero/slide-bedroom.webp",
            alt: "Four-poster bed in a room at The Exotica Agonda",
            title: ["Make Memories.", "Experience Goa."],
            text: "Your dream holiday begins at",
            highlight: "Exotica Agonda.",
            after: "Come for the beauty, stay for the experience.",
            position: "60% 50%",
          },
        ]}
      />
      <div className="bg-[#F8F6F0] pt-1">
        <BookingWidget overlap={false} />
      </div>
      
      <div className="bg-[#F8F6F0] pt-1">

        {/* Discover Our Rooms Section */}
        <section className="pb-24 px-6 pt-2">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-16">
            <h2 className="text-[32px] md:text-[40px] font-bold text-[#2a303c] tracking-tight">Our Rooms</h2>
            <p className="mt-3 text-[16px] text-[#334155]">Two room categories, both looking out over our pool.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 max-w-[900px] mx-auto">
            {isLoading ? (
              [...Array(2)].map((_, i) => <RoomSkeleton key={i} />)
            ) : (
              rooms.map((room) => (
                <div key={room.id} className="bg-white rounded-[40px] p-[22px] flex flex-col shadow-[0_10px_40px_rgba(0,0,0,0.06)] border border-gray-50 transition-transform duration-300 hover:-translate-y-1">
                  
                  {/* Title */}
                  <h3 className="text-[17px] sm:text-[18px] font-bold text-[#334155] text-center mb-4 mt-2 tracking-tight">{room.title}</h3>
                  
                  {/* Image */}
                  <div className="w-full aspect-[4/3] rounded-[32px] overflow-hidden mb-5 relative drop-shadow-sm">
                    <Image 
                      src={room.img} 
                      alt={room.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 450px"
                      className="object-cover transition-transform duration-700 hover:scale-105" 
                    />
                  </div>

                  {/* Badges */}
                  <div className="flex items-center gap-[14px] px-2 mb-4">
                    <span className={`${room.id % 2 === 0 ? 'bg-[#fce7f3] text-[#db2777]' : 'bg-[#d1fae5] text-[#059669]'} text-[10px] font-bold px-[12px] py-[4px] rounded-full uppercase tracking-wider`}>
                      {room.view}
                    </span>
                    <span className="text-[#94a3b8] text-[11px] font-medium tracking-wide">
                      {room.guests}
                    </span>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between px-2 pb-2 mt-auto">
                    <Link href={`/room/${room.id}`} className="text-[14px] font-bold text-[#1e81b0] hover:underline">
                      View details
                    </Link>
                    <button 
                      onClick={() => handleBook(room.id)}
                      aria-label={`Book ${room.title}`}
                      className="bg-[#147fb3] hover:bg-[#106794] text-white text-[11px] sm:text-[12px] font-bold px-5 py-[8px] rounded-full shadow-sm transition-colors tracking-wide"
                    >
                      Book Now
                    </button>
                  </div>

                </div>
              ))
            )}
          </div>

        </div>
      </section>
      </div>

      {/* The Exotica Agonda Description */}
      <section className="py-20 px-6 bg-[#F8F6F0] overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          <div className="rounded-[40px] overflow-hidden shadow-lg border-4 border-[#1e81b0] w-[90%] mx-auto lg:w-full relative drop-shadow-sm aspect-[4/3]">
            <Image 
              src="/images/resort/pool-cottages-hero.webp" 
              alt="The Exotica Agonda Resort View" 
              fill
              sizes="(max-width: 1024px) 90vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col items-start gap-6 pt-2">
            <h2 className="text-[32px] md:text-[38px] font-bold text-[#0b5f86] leading-tight mb-2">The Exotica Agonda</h2>
            <p className="text-[#374151] leading-[1.8] text-[15px] md:text-[16px] font-medium">
              Nestled in the heart of the serene village of Agonda, Goa, The Exotica Agonda stands as a testament to the exquisite beauty and tranquility of this coastal paradise. This boutique resort offers a sublime retreat for travelers seeking a harmonious blend of modern luxury and natural splendor. Its prime location places it in close proximity to Agonda Beach.
            </p>
            <Link href="/about">
              <button className="bg-[#1e81b0] hover:bg-[#15648a] text-white px-8 py-[12px] mt-2 rounded-full font-bold shadow-sm transition-colors text-[15px]">
                View More
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Water sports & taxi services */}
      <ServicesSection />

      {/* Destinations You Shouldn't Miss */}
      <DestinationsSection />

      {/* Read Before You Book */}
      <section className="py-24 px-6 bg-[#F8F6F0]">
        <h2 className="text-[32px] md:text-[40px] font-bold text-[#0b5f86] text-center mb-16 tracking-tight">Read Before You Book</h2>
        
        <div className="max-w-[1000px] mx-auto flex flex-col gap-24">
          
          {/* Row 1 */}
          <div className="flex flex-col md:flex-row gap-10 md:gap-14 items-center">
            <div className="w-full md:w-[55%] rounded-[40px] overflow-hidden shadow-lg aspect-[1.4/1] relative flex-shrink-0">
              <Image 
                src="/images/resort/cottage-room-1.webp" 
                alt="Deluxe Garden & Pool View Room" 
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover" 
              />
            </div>
            <div className="w-full md:w-[45%] flex flex-col gap-5 max-w-[420px]">
              <h3 className="text-[28px] md:text-[32px] font-bold text-[#0a0a0a] leading-tight">Deluxe Garden &amp; Pool View Room</h3>
              <p className="text-[17px] text-[#4a5568] leading-[1.6]">
                A bright garden cottage with a four-poster bed and a private sit-out with a cane swing, looking out over the gardens and the pool.
              </p>
              <div className="mt-1">
                <Link href="/room/1" className="flex items-center w-fit text-[15px] font-bold text-[#2a303c] hover:text-[#1e81b0] transition-colors group">
                    <svg className="w-[18px] h-[18px] mr-2 text-[#2a303c] group-hover:text-[#1e81b0] transition-colors" viewBox="0 0 24 24" fill="currentColor">
                      <rect width="24" height="24" rx="4" />
                      <path d="M10 17l5-5-5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                    Read More
                </Link>
              </div>
            </div>
          </div>
          
          {/* Row 2 */}
          <div className="flex flex-col-reverse md:flex-row gap-10 md:gap-14 items-center">
            <div className="w-full md:w-[45%] flex flex-col gap-5 max-w-[420px] md:ml-auto">
              <h3 className="text-[28px] md:text-[32px] font-bold text-[#0a0a0a] leading-tight">Pool View</h3>
              <p className="text-[17px] text-[#4a5568] leading-[1.6]">
                Our pool sits at the heart of the resort, surrounded by palms and garden cottages. Take a swim or unwind on the sun deck. Our Superior King Room looks straight out over it.
              </p>
              <div className="mt-1">
                <Link href="/room/2" className="flex items-center w-fit text-[15px] font-bold text-[#2a303c] hover:text-[#1e81b0] transition-colors group">
                    <svg className="w-[18px] h-[18px] mr-2 text-[#2a303c] group-hover:text-[#1e81b0] transition-colors" viewBox="0 0 24 24" fill="currentColor">
                      <rect width="24" height="24" rx="4" />
                      <path d="M10 17l5-5-5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                    Read More
                </Link>
              </div>
            </div>
            <div className="w-full md:w-[55%] rounded-[40px] overflow-hidden shadow-lg aspect-square md:aspect-[1.2/1] relative flex-shrink-0 bg-[#0f172a]">
              <video
                className="absolute inset-0 w-full h-full object-cover"
                src="/videos/pool-view.mp4"
                poster="/videos/pool-view-poster.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="Aerial view of the pool and garden cottages at The Exotica Agonda"
              />
            </div>
          </div>
          
        </div>
      </section>

      <TestimonialCarousel />

      <FaqSection />

      <TourSection />
    </>
  );
}
