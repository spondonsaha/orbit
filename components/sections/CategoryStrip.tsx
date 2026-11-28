import Link from "next/link";
import { ArrowUpRight } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";

const categories = [
  { number: "01", title: "Property shares", subtitle: "Explore investment options", value: "shares" },
  { number: "02", title: "Flats", subtitle: "Find your future home", value: "flats" },
  { number: "03", title: "Plots", subtitle: "Make room for your vision", value: "plots" },
] as const;

export function CategoryStrip() {
  return (
    <section className="bg-cream py-14 lg:py-20" aria-label="Property categories">
      <div className="site-container">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-body-gray">
            What are you looking for?
          </p>
        </Reveal>
        <div className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-0 sm:overflow-visible sm:border-t sm:border-divider sm:px-0 sm:pb-0">
          {categories.map((category, index) => (
            <Reveal
              key={category.value}
              delay={index * 0.06}
              className="min-w-[78%] shrink-0 snap-start sm:min-w-0 sm:shrink"
            >
              <Link
                href={`/appointment?interest=${category.value}`}
                prefetch
                className={`group relative flex min-h-[168px] flex-col justify-between gap-8 rounded-card border-b border-divider bg-white p-6 shadow-sm ring-1 ring-divider transition-shadow hover:shadow-md sm:rounded-none sm:border-b sm:bg-transparent sm:p-0 sm:py-7 sm:pr-7 sm:shadow-none sm:ring-0 ${
                  index > 0 ? "sm:border-l sm:pl-7" : ""
                }`}
              >
                <span className="text-xs font-semibold text-gold">{category.number}</span>
                <ArrowUpRight className="absolute right-5 top-5 h-5 w-5 text-navy transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:right-0 sm:top-7" />
                <div>
                  <h3 className="font-serif text-h3-fluid font-normal leading-tight text-navy">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-sm text-body-gray">{category.subtitle}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
