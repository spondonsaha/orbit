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
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 sm:border-t sm:border-divider">
          {categories.map((category, index) => (
            <Reveal key={category.value} delay={index * 0.06}>
              <Link
                href={`/appointment?interest=${category.value}`}
                prefetch
                className={`group relative flex min-h-[168px] flex-col justify-between gap-8 border-b border-divider py-7 sm:border-b-0 sm:pr-7 ${
                  index > 0 ? "sm:border-l sm:pl-7" : ""
                }`}
              >
                <span className="text-xs font-semibold text-gold">{category.number}</span>
                <ArrowUpRight className="absolute right-0 top-7 h-5 w-5 text-navy transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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
