import { JsonLd, breadcrumbJsonLd } from "@/lib/site";
export const metadata = {
  title: "Contact Us",
  description: "Contact The Exotica Agonda, Val 101/5 Agonda Beach Road, Agonda, Goa 403702. Call +91-8088369946 or send an enquiry; we reply within 24 hours.",
  alternates: { canonical: "/contact/" },
  openGraph: { title: "Contact Us | The Exotica Agonda", description: "Contact The Exotica Agonda, Val 101/5 Agonda Beach Road, Agonda, Goa 403702. Call +91-8088369946 or send an enquiry; we reply within 24 hours.", url: "/contact/" },
};

export default function ContactLayout({ children }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([["Home", "/"], ["Contact", "/contact/"]])} />
      {children}
    </>
  );
}
