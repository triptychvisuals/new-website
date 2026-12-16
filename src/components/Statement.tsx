import { PARTNERS, logoFor } from "@/components/PartnerCard";

// EDIT: the studio statement: one big editorial paragraph (gallery-wall
// style, first line indented), small notes under it and the label logos
// in a row across the space to their right.
const STATEMENT =
  "Triptych is a creative boutique in Chicago. Since 2016 we have made music videos, commercials and films for artists, labels and brands, treating every frame as a picture worth hanging. Small crew, full attention, work that stays with you.";

const NOTES = [
  { k: "Based", v: "Chicago, IL" },
  { k: "Since", v: "2016" },
  { k: "Practice", v: "Direction, production, edit, color" },
];

export default function Statement() {
  const logos = PARTNERS.map((name) => ({ name, logo: logoFor(name) }));
  return (
    <section aria-label="Statement" className="bg-background px-5 py-24 text-foreground sm:py-32 lg:px-10">
      <div className="mx-auto max-w-[1760px]">
        <p className="indent-[22%] text-[clamp(1.6rem,3.4vw,3.6rem)] font-medium leading-[1.05] tracking-[-0.03em]">{STATEMENT}</p>
        <div className="mt-14 flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
          <dl className="shrink-0 space-y-4 text-[14px]">
            {NOTES.map((n) => (
              <div key={n.k}>
                <dt className="text-muted">{n.k}</dt>
                <dd>{n.v}</dd>
              </div>
            ))}
          </dl>
          {/* EDIT: the logo row: each mark sits in the same box (h / w below) */}
          <ul aria-label="Labels and brands we work with" className="grid grid-cols-3 items-center gap-x-6 gap-y-8 sm:grid-cols-[repeat(9,minmax(0,1fr))] lg:max-w-[62%] lg:flex-1 lg:gap-x-8">
            {logos.map(({ name, logo }) => (
              <li key={name} className="flex h-12 items-center justify-center lg:h-14" title={name}>
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logo.src}
                    alt={name}
                    className={`max-h-full w-auto max-w-full object-contain opacity-80 ${logo.white ? "[filter:invert(1)] dark:[filter:none]" : "dark:[filter:invert(1)]"}`}
                  />
                ) : (
                  <span className="text-center text-[12px] font-medium leading-tight">{name}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
