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
import { SITE, SITE_URL, hotelJsonLd, JsonLd } from "@/lib/site";
import "./globals.css";

// Fonts are self-hosted (no Google Fonts call). Headings: Playfair Display. Body: Poppins.

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "The Exotica Agonda | Boutique Resort near Agonda Beach, South Goa",
    template: "%s | The Exotica Agonda",
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "Exotica Agonda", "The Exotica Agonda", "Agonda resort", "resort in Agonda", "Agonda Beach hotel",
    "South Goa resort", "Canacona hotel", "Goa resort with pool", "pool view room Goa", "cottages in Agonda",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: SITE.name,
    title: "The Exotica Agonda — Boutique Resort near Agonda Beach, South Goa",
    description: SITE.description,
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Pool and garden cottages at The Exotica Agonda" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Exotica Agonda — Boutique Resort near Agonda Beach",
    description: SITE.description,
    images: [SITE.ogImage],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: true },
  other: { "geo.region": "IN-GA", "geo.placename": "Agonda, Goa" },
};

export const viewport = { themeColor: "#A0E0EF" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className="scroll-smooth">
      <head>
        <JsonLd data={hotelJsonLd()} />
      </head>
      <body className="font-sans antialiased text-gray-900 bg-[#A0E0EF] flex flex-col min-h-screen">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}

