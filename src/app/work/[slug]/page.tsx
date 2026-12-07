import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  projects,
  projectBySlug,
  projectFromWork,
  placeholderGradient,
  projectMedia,
  slugify,
  POST_PRODUCTION,
} from "@/lib/projects";
import Header from "@/components/Header";
import ProjectDetail, { type MoreProject } from "@/components/ProjectDetail";
import Footer from "@/components/Footer";
import { mergeCards } from "@/lib/cards";
import { SLUG_ALIASES } from "@/lib/previews";
import { getSiteContent, type PortalWork } from "@/lib/siteContent";
import { site } from "@/lib/site";
import { youtubePoster } from "@/lib/youtube";

// The portal adds and removes projects: re-read its feed every minute,
// and render slugs that weren't known at build time on demand.
export const revalidate = 60;
export const dynamicParams = true;

/**
 * Finished frames for a project: every still in /public/work/<slug>/
 * (jpg / png / webp). `camera.png` was the old equipment shot — skipped.
 * EDIT: drop stills in that folder and they appear on the page, pinnable.
 * Frames published from the portal's Delivery tab come through the feed
 * (work.frames, public addresses) and are shown first.
 */
function framesFor(slug: string): string[] {
  // the authored slug and the portal's can differ (overthink / overthinking)
  slug = SLUG_ALIASES[slug] ?? slug;
  const dir = path.join(process.cwd(), "public", "work", slug);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && f.toLowerCase() !== "camera.png")
    // Numeric-aware order so frame-2 comes before frame-10.
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    // Encode the filename — "frame #3.jpg" would otherwise truncate at '#'.
    .map((f) => `/work/${slug}/${encodeURIComponent(f)}`);
}

function workSlug(w: PortalWork): string {
  return w.slug || slugify(w.title ?? "");
}

/** An absolute address for a frame, whether it lives here or on the portal's bucket. */
function absolute(src: string): string {
  return /^https?:\/\//.test(src) ? src : `${site.url}${src}`;
}

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const content = await getSiteContent();
  const workIndex = content.works.findIndex((w) => workSlug(w) === slug);
  const work = workIndex >= 0 ? content.works[workIndex] : undefined;
  const found = projectBySlug(slug);
  // A portal work that has a twin in the site's own list (SLUG_ALIASES) takes
  // the site's title and artist for search, e.g. "Overthink" by Wale ft. Elmiene.
  const twin = projects.find((x) => SLUG_ALIASES[x.slug] === slug);
  const fromFeed = work ? projectFromWork(work, workIndex) : undefined;
  const p = fromFeed && twin ? { ...fromFeed, title: twin.title, artist: twin.artist ?? fromFeed.artist } : fromFeed ?? found?.project;
  const studio = `${site.name} ${site.suffix}`;
  // EDIT: how a project reads in search: "Overthink by Wale ft. Elmiene · Music Video"
  const name = p?.title;
  const post = p?.category === POST_PRODUCTION;
  const kind = post ? (p?.roles?.length ? p.roles.join(", ") : "Post-production") : p?.category;
  const title = name ? [p?.artist ? `${name} by ${p.artist}` : name, kind].filter(Boolean).join(" · ") : undefined;
  const description =
    work?.synopsis ??
    (name
      ? post
        ? `${kind} on ${p?.artist ? `${p.artist}'s ` : ""}“${name}”${p?.director ? ` (directed by ${p.director})` : ""}${p?.year ? `, ${p.year}` : ""}, by ${studio}, a creative production company in Chicago.`
        : `A ${(p?.category ?? "video").toLowerCase()} for ${p?.artist ? `${p.artist}'s ` : ""}“${name}”${p?.year ? ` (${p.year})` : ""}, made by ${studio}, a creative production company in Chicago.`
      : `A project by ${studio}.`);
  // The same video under the portal's address is the one Google should list.
  const alias = SLUG_ALIASES[slug];
  const canonSlug = alias && content.works.some((w) => workSlug(w) === alias) ? alias : slug;
  // The first frame is the picture Pinterest, iMessage and the rest show
  // for the page: a portal-published frame first, else one on disk, else
  // the clip's poster.
  const frames = [...(work?.frames ?? []), ...framesFor(slug)];
  const image = frames[0] ?? work?.clipPoster;
  const pageUrl = `${site.url}/work/${canonSlug}`;
  return {
    title: title ? title : "Project",
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      type: "article",
      title: title ?? "Project",
      description,
      url: pageUrl,
      siteName: `${site.name} ${site.suffix}`,
      ...(image ? { images: [{ url: absolute(image) }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: title ?? "Project",
      description,
      ...(image ? { images: [absolute(image)] } : {}),
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await getSiteContent();

  // The portal feed is the project list when it has one; the authored
  // list answers for the same slug (or when the feed is empty/down).
  const workIndex = content.works.findIndex((w) => workSlug(w) === slug);
  const work = workIndex >= 0 ? content.works[workIndex] : undefined;
  const found = projectBySlug(slug);
  if (!work && !found) notFound();

  const project = work ? projectFromWork(work, workIndex) : found!.project;
  const index = work ? workIndex : found!.index;

  // EDIT: "More projects" — the next three in the index (wrapping round),
  // preferring ones with a picture.
  const cards = mergeCards(content.works);
  const at = cards.findIndex((c) => c.project.slug === project.slug);
  const order = [...cards.slice(at + 1), ...cards.slice(0, Math.max(at, 0))];
  const hasPicture = (c: (typeof order)[number]) => !!c.preview || (!!c.media && !/\.svg$/.test(c.media));
  const pickMore = [...order.filter(hasPicture), ...order.filter((c) => !hasPicture(c))].slice(0, 3);
  const more: MoreProject[] = pickMore.map((c) => ({
    href: c.href || `/work/${c.project.slug}`,
    title: c.project.title,
    sub: [c.project.artist, c.project.year].filter(Boolean).join(" · "),
    media: c.media,
    gradient: placeholderGradient(c.index),
    preview: c.preview,
  }));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header logo={content.logo} />
      <ProjectDetail
        project={project}
        work={work}
        gradient={placeholderGradient(index)}
        media={work?.thumb ?? work?.clipPoster ?? (project.youtube ? youtubePoster(project.youtube) : projectMedia(index))}
        frames={[...(work?.frames ?? []), ...framesFor(slug)]}
        more={more}
      />
      <Footer />
    </div>
  );
}
