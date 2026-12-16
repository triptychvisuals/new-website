// EDIT: the studio statement: one big editorial paragraph (gallery-wall
// style, first line indented), with small notes in the margin.
const STATEMENT =
  "Triptych is a creative boutique in Chicago. Since 2016 we have made music videos, commercials and films for artists, labels and brands, treating every frame as a picture worth hanging. Small crew, full attention, work that stays with you.";

const NOTES = [
  { k: "Based", v: "Chicago, IL" },
  { k: "Since", v: "2016" },
  { k: "Practice", v: "Direction, production, edit, color" },
];

export default function Statement() {
  return (
    <section aria-label="Statement" className="bg-background px-5 py-24 text-foreground sm:py-32 lg:px-10">
      <div className="mx-auto grid max-w-[1760px] gap-10 lg:grid-cols-[1fr_3fr]">
        <dl className="order-2 space-y-4 text-[14px] lg:order-1 lg:pt-3">
          {NOTES.map((n) => (
            <div key={n.k}>
              <dt className="text-muted">{n.k}</dt>
              <dd>{n.v}</dd>
            </div>
          ))}
        </dl>
        <p className="order-1 indent-[22%] text-[clamp(1.6rem,3.4vw,3.6rem)] font-medium leading-[1.05] tracking-[-0.03em] lg:order-2">
          {STATEMENT}
        </p>
      </div>
    </section>
  );
}
