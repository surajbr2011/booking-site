import { JsonLd, breadcrumbJsonLd } from "@/lib/site";
export const metadata = {
  title: "About Us",
  description: "The story of The Exotica Agonda: a boutique resort of garden cottages around a pool, a 1-minute walk from Agonda Beach in South Goa.",
  alternates: { canonical: "/about/" },
  openGraph: { title: "About Us | The Exotica Agonda", description: "The story of The Exotica Agonda: a boutique resort of garden cottages around a pool, a 1-minute walk from Agonda Beach in South Goa.", url: "/about/" },
};

export default function AboutLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "mainEntity": {
      "@type": "Hotel",
      "name": "The Exotica Agonda"
    }
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <JsonLd data={breadcrumbJsonLd([["Home", "/"], ["About", "/about/"]])} />
      {children}
    </>
  );
}
