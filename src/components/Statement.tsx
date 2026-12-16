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
                <dt className="t-label text-muted">{n.k}</dt>
                <dd>{n.v}</dd>
              </div>
            ))}
          </dl>
          {/* EDIT: the logo row: each mark on a rounded tile, one row across */}
          <ul aria-label="Labels and brands we work with" className="grid grid-cols-5 gap-2 sm:gap-3 sm:grid-cols-[repeat(9,minmax(0,1fr))] lg:max-w-[64%] lg:flex-1">
            {logos.map(({ name, logo }) => (
              <li key={name} title={name} className="relative grid aspect-square place-items-center rounded-[14px] bg-surface sm:rounded-[22px] lg:rounded-[20px]">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logo.src}
                    alt={name}
                    draggable={false}
                    className={`absolute inset-0 m-auto ${logo.size} max-h-[50%] w-auto max-w-[70%] object-contain sm:max-h-none sm:max-w-[78%] ${logo.white ? "[filter:invert(1)] dark:[filter:none]" : "dark:[filter:invert(1)]"}`}
                  />
                ) : (
                  <span className="px-2 text-center text-[9px] font-medium sm:text-[12px] leading-tight text-foreground/80">{name}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
