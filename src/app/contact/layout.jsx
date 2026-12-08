import { JsonLd, breadcrumbJsonLd } from "@/lib/site";
export const metadata = {
  title: "Contact Us",
  description: "Contact The Exotica Agonda, Val 101/5 Agonda Beach Road, Agonda, Goa 403702. Call or WhatsApp +91 8088369946, email theexoticaagonda@gmail.com, or send an enquiry.",
  alternates: { canonical: "/contact/" },
  openGraph: { title: "Contact Us | The Exotica Agonda", description: "Contact The Exotica Agonda, Val 101/5 Agonda Beach Road, Agonda, Goa 403702. Call or WhatsApp +91 8088369946, email theexoticaagonda@gmail.com, or send an enquiry.", url: "/contact/" },
};

export default function ContactLayout({ children }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([["Home", "/"], ["Contact", "/contact/"]])} />
      {children}
    </>
  );
}
