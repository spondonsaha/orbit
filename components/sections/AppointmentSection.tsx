import { AppointmentForm } from "@/components/forms/AppointmentForm";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { getBookingProjects } from "@/lib/booking-data";
import { getAvailability } from "@/lib/projects";
import { todayIso, type AppointmentInterest } from "@/lib/validators";

const steps = [
  {
    number: "01",
    title: "Choose your opportunity",
    copy: "Shares, flats or plots — tell us your preference.",
  },
  {
    number: "02",
    title: "Find a time that suits you",
    copy: "Request a convenient date and time.",
  },
  {
    number: "03",
    title: "Explore the possibilities",
    copy: "Our team will get in touch to confirm your visit.",
  },
];

export async function AppointmentSection({
  defaultProject,
  defaultInterest,
}: {
  defaultProject?: string;
  defaultInterest?: AppointmentInterest;
}) {
  const projects = await getBookingProjects();
  const minDate = todayIso();
  const initialAvailability = await getAvailability(minDate);

  return (
    <section id="appointment" className="section-padding bg-cream" aria-labelledby="appointment-title">
      <div className="site-container grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-20">
        <div>
          <Reveal>
            <Eyebrow>Let&apos;s make it personal</Eyebrow>
            <h2
              id="appointment-title"
              className="mt-6 max-w-xl font-serif text-h2-fluid font-normal leading-[1.1] text-navy"
            >
              Your next move starts with a conversation.
            </h2>
            <p className="mt-6 max-w-lg text-fluid">
              Tell us what you&apos;re looking for. Choose a project and your preferred time to meet
              our team.
            </p>
          </Reveal>

          <ol className="mt-12 space-y-7">
            {steps.map((step, index) => (
              <Reveal as="li" key={step.number} delay={index * 0.05}>
                <div className="flex gap-5">
                  <span className="pt-1 font-serif text-2xl text-gold">{step.number}</span>
                  <div>
                    <h3 className="font-serif text-xl text-navy">{step.title}</h3>
                    <p className="mt-1 text-sm text-body-gray">{step.copy}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal delay={0.08}>
          <AppointmentForm
            projects={projects}
            defaultProject={defaultProject}
            defaultInterest={defaultInterest}
            minDate={minDate}
            initialAvailability={initialAvailability}
          />
        </Reveal>
      </div>
    </section>
  );
}
