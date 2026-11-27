import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";

export function AboutSection({ expanded = false }: { expanded?: boolean }) {
  return (
    <section id="about" className="section-padding bg-navy text-white" aria-labelledby="about-title">
      <div className="site-container">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <Eyebrow>About Orbit Craft</Eyebrow>
            <h2
              id="about-title"
              className="mt-6 max-w-xl font-serif text-h2-fluid font-normal leading-[1.1] text-white"
            >
              Real possibilities. Personal guidance.
            </h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="max-w-xl text-fluid text-white/85">
              Finding the right property starts with understanding you. Explore our four ongoing
              projects and speak directly with our team about your goals.
            </p>
            {expanded && (
              <div className="mt-8 space-y-5 text-white/75">
                <p>
                  We keep the conversation simple: listen first, share what we know, and help you
                  decide what fits. Whether you are investing in property shares, looking for a
                  family home or planning for land, our team is here to guide you at your pace.
                </p>
                <p>
                  Our work spans four ongoing developments across Dhaka — Rupkotha, Green Park,
                  Royal Crown and Capital Tower. Each one is an opportunity to build something
                  lasting, and each conversation begins with your priorities.
                </p>
              </div>
            )}
          </Reveal>
        </div>

        <div className="mt-14 border-t border-white/20 pt-10 lg:mt-20">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
            <Reveal>
              <Eyebrow>Your priorities, first</Eyebrow>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="font-serif text-h3-fluid font-normal leading-tight text-white">
                A conversation, not a commitment.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
