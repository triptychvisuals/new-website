import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { projects, slugify } from "@/lib/projects";
import { SLUG_ALIASES } from "@/lib/previews";
import { getSiteContent } from "@/lib/siteContent";

// EDIT: every public page, with how much search engines should weigh it.
const PAGES: [string, number][] = [
  ["", 1],
  ["/projects", 0.9],
  ["/who-we-are", 0.8],
  ["/services", 0.8],
  ["/about", 0.7],
  ["/philosophy", 0.6],
  ["/testimonials", 0.6],
  ["/press", 0.6],
  ["/press/kit", 0.5],
  ["/contact", 0.5],
  ["/privacy", 0.2],
  ["/terms", 0.2],
  ["/refunds", 0.2],
  ["/disclaimer", 0.2],
];

// Every project page: the portal's works and the ones written into the site,
// each video once (a site slug with a portal twin uses the portal's address).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const content = await getSiteContent();
  const feed = content.works.map((w) => w.slug || slugify(w.title ?? "")).filter(Boolean);
  const slugs = new Set<string>(feed);
  for (const p of projects) {
    const alias = SLUG_ALIASES[p.slug];
    slugs.add(alias && slugs.has(alias) ? alias : p.slug);
  }
  return [
    ...PAGES.map(([p, priority]) => ({ url: `${site.url}${p}`, lastModified: now, priority })),
    ...[...slugs].map((s) => ({ url: `${site.url}/work/${s}`, lastModified: now, priority: 0.5 })),
  ];
}
