import { JsonLd, breadcrumbJsonLd } from "@/lib/site";
export const metadata = {
  title: "Photo Gallery — Day & Night",
  description: "Day and night photos of The Exotica Agonda: the pool, garden cottages, rooms, restaurant deck and palm gardens near Agonda Beach, Goa.",
  alternates: { canonical: "/gallery/" },
  openGraph: { title: "Photo Gallery — Day & Night | The Exotica Agonda", description: "Day and night photos of The Exotica Agonda: the pool, garden cottages, rooms, restaurant deck and palm gardens near Agonda Beach, Goa.", url: "/gallery/" },
};

export default function GalleryLayout({ children }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([["Home", "/"], ["Gallery", "/gallery/"]])} />
      {children}
    </>
  );
}
