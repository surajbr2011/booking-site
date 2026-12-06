export const metadata = {
  title: 'Rooms',
  description: 'Deluxe Garden & Pool View Room and Superior King Room with Pool View at The Exotica Agonda, near Agonda Beach.',
  openGraph: {
    title: 'Rooms at The Exotica Agonda',
    description: 'Find the perfect accommodation tailored for your comfort near Agonda Beach.',
  }
};

export default function RoomLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "item": { "@type": "HotelRoom", "name": "Deluxe Garden & Pool View Room" }
      },
      {
        "@type": "ListItem",
        "position": 2,
        "item": { "@type": "HotelRoom", "name": "Superior King Room with Pool View" }
      }
    ]
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {children}
    </>
  );
}
