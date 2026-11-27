import { clsx } from "clsx";
import { Eyebrow } from "./Eyebrow";
import { Reveal } from "./Reveal";

export function SectionHeading({
  eyebrow,
  title,
  id,
  className,
  reverse = false,
  level = 2,
}: {
  eyebrow: string;
  title: string;
  id?: string;
  className?: string;
  reverse?: boolean;
  level?: 1 | 2;
}) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div
      className={clsx(
        "grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-end lg:gap-16",
        reverse && "lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]",
        className,
      )}
    >
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
      </Reveal>
      <Reveal delay={0.08}>
        <Heading
          id={id}
          className="max-w-2xl font-serif text-h2-fluid font-normal leading-[1.1] tracking-[-0.01em] text-navy"
        >
          {title}
        </Heading>
      </Reveal>
    </div>
  );
}
