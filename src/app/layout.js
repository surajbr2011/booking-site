import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/900.css";
import "@fontsource/playfair-display/400-italic.css";
import "@fontsource/playfair-display/700-italic.css";
import "@fontsource/poppins/300.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource/poppins/900.css";
import ClientLayout from "@/components/layout/ClientLayout";
import "./globals.css";

// Fonts are self-hosted (no Google Fonts call). Headings: Playfair Display. Body: Poppins.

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
    <html lang="en" className="scroll-smooth">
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

