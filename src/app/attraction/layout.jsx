import { JsonLd, breadcrumbJsonLd } from "@/lib/site";
export const metadata = {
  title: "Things to Do near Agonda",
  description: "Places to visit near The Exotica Agonda: Agonda, Palolem, Butterfly and Cola beaches, plus water sports and taxi trips around South Goa.",
  alternates: { canonical: "/attraction/" },
  openGraph: { title: "Things to Do near Agonda | The Exotica Agonda", description: "Places to visit near The Exotica Agonda: Agonda, Palolem, Butterfly and Cola beaches, plus water sports and taxi trips around South Goa.", url: "/attraction/" },
};

export default function AttractionLayout({ children }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([["Home", "/"], ["Attractions", "/attraction/"]])} />
      {children}
    </>
  );
}
