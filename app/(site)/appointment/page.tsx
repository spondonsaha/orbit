import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { AppointmentSection } from "@/components/sections/AppointmentSection";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { buildMetadata, contactPageJsonLd } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "Book a Property Appointment in Dhaka | Orbit Craft",
  description:
    "Arrange a personal appointment with Orbit Craft in Dhaka. Choose a project, share your preference and request a time that suits you.",
  path: "/appointment",
});

export default function AppointmentPage() {
  return (
    <>
      <JsonLd data={contactPageJsonLd()} />
      <section className="bg-cream pb-8 pt-14 lg:pt-20" aria-labelledby="appointment-page-title">
        <div className="site-container">
          <Eyebrow>Let&apos;s make it personal</Eyebrow>
          <h1
            id="appointment-page-title"
            className="mt-6 max-w-3xl font-serif text-h1-fluid font-normal leading-[1.1] text-navy"
          >
            Your next move starts with a conversation.
          </h1>
        </div>
      </section>
      <AppointmentSection />
    </>
  );
}
