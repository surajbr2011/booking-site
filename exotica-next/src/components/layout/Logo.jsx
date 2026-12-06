import Image from "next/image";
import Link from "next/link";

// The Exotica Agonda logo (gold), on a white tile so it stays readable over photos.
export function Logo({ size = "md" }) {
  const box =
    size === "xs" ? "w-[52px] h-[52px] md:w-[60px] md:h-[60px]"
    : size === "sm" ? "w-[64px] h-[64px]"
    : "w-[76px] h-[76px] md:w-[92px] md:h-[92px]";
  return (
    <Link
      href="/"
      aria-label="The Exotica Agonda, home"
      className={`${box} bg-white rounded-[18px] shadow-lg transition-all duration-300 flex items-center justify-center shrink-0 p-1.5`}
    >
      <Image
        src="/images/brand/exotica-logo-gold.png"
        alt="The Exotica Agonda by Raghaleela Group"
        width={660}
        height={654}
        priority
        sizes="92px"
        className="w-full h-full object-contain"
      />
    </Link>
  );
}
