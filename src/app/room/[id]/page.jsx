import { rooms } from "@/lib/rooms";
import RoomDetail from "@/components/room/RoomDetail";
import { SITE, JsonLd, breadcrumbJsonLd, absolute } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return rooms.map((r) => ({ id: String(r.id) }));
}

export function generateMetadata({ params }) {
  const room = rooms.find((r) => String(r.id) === params.id);
  if (!room) return {};
  const title = `${room.title} | The Exotica Agonda, Agonda Beach Goa`;
  return {
    title: { absolute: title },
    description: `${room.desc} ${room.guests}. A 1-minute walk from Agonda Beach, South Goa. Book online.`,
    alternates: { canonical: `/room/${room.id}/` },
    openGraph: { title, description: room.desc, url: `/room/${room.id}/`, images: [{ url: room.img, alt: room.title }] },
  };
}

export default function RoomPage({ params }) {
  const room = rooms.find((r) => String(r.id) === params.id);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([["Home", "/"], ["Rooms", "/room/"], [room.title, `/room/${room.id}/`]])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "HotelRoom",
          name: room.title,
          description: room.desc,
          url: absolute(`/room/${room.id}/`),
          image: room.gallery.map((g) => absolute(g)),
          occupancy: { "@type": "QuantitativeValue", maxValue: 2, unitText: "adults" },
          amenityFeature: [...room.highlights, "Free Wi-Fi", "Air conditioning"].map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
          containedInPlace: { "@id": `${absolute("/")}#resort`, "@type": "Resort", name: SITE.name },
        }}
      />
      <RoomDetail id={params.id} />
    </>
  );
}
