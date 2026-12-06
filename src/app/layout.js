import { Playfair_Display, Poppins } from "next/font/google";
import ClientLayout from "@/components/layout/ClientLayout";
import "./globals.css";

// Headings: Playfair Display (elegant serif, matches the logo). Body: Poppins.
const heading = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-heading", display: "swap" });
const body = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-body",
  display: "swap",
});

export const metadata = {
  title: {
    default: "Exotica Agonda | Luxury Resort in Goa",
    template: "%s | Exotica Agonda"
  },
  description: "Experience the ultimate beach luxury at Exotica Agonda. Garden and pool view rooms, a short walk from Agonda Beach.",
  keywords: ["Agonda Beach", "Goa Hotel", "Luxury Resort Goa", "Beach Resort Agonda", "Exotica Agonda"],
  authors: [{ name: "Exotica Agonda" }],
  openGraph: {
    title: "Exotica Agonda - Luxury Beach Resort",
    description: "Relax in luxury at the finest beach resort in Agonda, Goa.",
    url: "https://exoticaagonda.com",
    siteName: "Exotica Agonda",
    locale: "en_US",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    "name": "The Exotica Agonda",
    "image": "https://exoticaagonda.com/hero-bg.jpg",
    "description": "Experience the ultimate beach luxury at Exotica Agonda. Exclusive cottages and fine dining near Agonda Beach, Goa.",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Agonda Beach Road",
      "addressLocality": "Agonda",
      "addressRegion": "Goa",
      "postalCode": "403702",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 15.045,
      "longitude": 73.988
    },
    "url": "https://exoticaagonda.com",
    "telephone": "+91-XXXXXXXXXX",
    "priceRange": "₹₹₹"
  };

  return (
    <html lang="en" className={`${heading.variable} ${body.variable} scroll-smooth`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="font-sans antialiased text-gray-900 bg-[#A0E0EF] flex flex-col min-h-screen">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}

