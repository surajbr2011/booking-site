// Single source for business facts used in SEO metadata and structured data.
// Change SITE_URL if the live domain is different.
export const SITE_URL = "https://exoticaagonda.com";

export const SITE = {
  name: "The Exotica Agonda",
  shortName: "Exotica Agonda",
  description:
    "Boutique resort in Agonda, South Goa, a 1-minute walk from Agonda Beach. Garden & pool view cottage rooms, a swimming pool, palm gardens, water sports and taxi services arranged on request.",
  phone: "+91-8088369946",
  email: "theexoticaagonda@gmail.com",
  address: {
    streetAddress: "Val 101/5, Agonda Beach Road",
    addressLocality: "Agonda",
    addressRegion: "Goa",
    postalCode: "403702",
    addressCountry: "IN",
  },
  ogImage: "/og-image.jpg",
  bookingUrl: "https://letsbook.me/booking/666272",
};

/** FAQ shown on the home page and published as FAQPage structured data (answer engines read both). */
export const FAQS = [
  {
    q: "Where is The Exotica Agonda located?",
    a: "The Exotica Agonda is on Agonda Beach Road (Val 101/5), Agonda, Canacona, South Goa 403702, India — about a 1-minute walk from Agonda Beach.",
  },
  {
    q: "How far is the resort from Agonda Beach?",
    a: "Agonda Beach is about a 1-minute walk from the resort.",
  },
  {
    q: "What types of rooms are available?",
    a: "There are two room categories: the Deluxe Garden & Pool View Room (garden cottage with a four-poster bed and a private sit-out with a cane swing) and the Superior King Room with Pool View (king-size four-poster bed, marble floors, pool view). Both rooms are for 2 adults.",
  },
  {
    q: "Does the resort have a swimming pool?",
    a: "Yes. The swimming pool with a jacuzzi section sits at the centre of the resort on a raised deck, surrounded by palms and the garden cottages.",
  },
  {
    q: "How do I book a room?",
    a: "Book online on the website using the Book Now button, which opens our secure booking page with live availability and rates. You can also call or WhatsApp +91 8088369946, or email theexoticaagonda@gmail.com.",
  },
  {
    q: "Can the resort arrange water sports and taxis?",
    a: "Yes. The front desk can arrange water sports such as surfboard classes and kayaking with local operators (subject to season and sea conditions) and paid taxis for airport and railway station transfers, sightseeing and day trips around Goa.",
  },
  {
    q: "Which beaches are near The Exotica Agonda?",
    a: "Agonda Beach is next to the resort. Palolem Beach, Butterfly Beach and Cola Beach are a short drive away in South Goa.",
  },
  {
    q: "Is Wi-Fi available?",
    a: "Yes, rooms have free Wi-Fi and air conditioning.",
  },
];

export function absolute(path = "/") {
  return new URL(path, SITE_URL).toString();
}

export function hotelJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Resort",
        "@id": `${SITE_URL}/#resort`,
        name: SITE.name,
        alternateName: SITE.shortName,
        description: SITE.description,
        url: `${SITE_URL}/`,
        telephone: SITE.phone,
        email: SITE.email,
        image: [absolute(SITE.ogImage), absolute("/images/resort/pool-cottages-hero.webp"), absolute("/images/resort/deluxe-room-1.webp")],
        logo: absolute("/images/brand/exotica-logo-gold.png"),
        address: { "@type": "PostalAddress", ...SITE.address },
        amenityFeature: ["Swimming pool", "Jacuzzi", "Free Wi-Fi", "Air conditioning", "Garden", "Water sports & surfboard classes (on request)", "Taxi service (paid)"].map((name) => ({
          "@type": "LocationFeatureSpecification",
          name,
          value: true,
        })),
        containsPlace: [
          { "@type": "HotelRoom", name: "Deluxe Garden & Pool View Room", url: absolute("/room/1/"), occupancy: { "@type": "QuantitativeValue", maxValue: 2, unitText: "adults" } },
          { "@type": "HotelRoom", name: "Superior King Room with Pool View", url: absolute("/room/2/"), occupancy: { "@type": "QuantitativeValue", maxValue: 2, unitText: "adults" } },
        ],
        potentialAction: {
          "@type": "ReserveAction",
          target: { "@type": "EntryPoint", urlTemplate: SITE.bookingUrl, actionPlatform: ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"] },
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE.name,
        publisher: { "@id": `${SITE_URL}/#resort` },
        inLanguage: "en-IN",
      },
    ],
  };
}

export function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

export function breadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
  };
}

export const JsonLd = ({ data }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);
