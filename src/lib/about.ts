import { site } from "@/lib/site";
import { READER_URL } from "@/lib/press";
// -------------------------------------------------------------------------
// EDIT: All About-page copy lives here. Rebranded to Triptych from the
// reference; swap in real clients, services, history and testimonials.
// -------------------------------------------------------------------------

export { clients as recentClients } from "./projects"; // EDIT: real clients

export const services: string[] = [
  "Commercial Film",
  "Brand Video",
  "Corporate Video",
  "Short Film",
  "Documentary",
  "Music Video",
]; // EDIT

export const socials: { label: string; href: string }[] = [
  { label: "Instagram", href: "#" }, // EDIT
  { label: "Vimeo", href: "#" }, // EDIT
  { label: "YouTube", href: "#" }, // EDIT
  { label: "LinkedIn", href: "#" }, // EDIT
  { label: "Pinterest", href: site.pinterest || "#" }, // EDIT: lib/site.ts → pinterest
];

export const phone = "+142 1700 123 456"; // EDIT

export const intro = {
  statement: "Communicate philosophy and creative mindset to grow your brand.", // EDIT
  paragraphs: [
    "Triptych is a creative production company specializing in cinematic storytelling for brands, filmmakers, and organizations. We transform ideas into compelling visual experiences through film, commercials, and digital content. Our approach blends creative direction, strategic thinking, and modern production techniques to craft visuals that feel both meaningful and visually striking. From concept development to final edit, we work closely with our clients to ensure every project reflects a clear vision, strong narrative, and refined aesthetic.",
    "Our work is built on the belief that strong visuals are more than just beautiful images — they are powerful tools for communication. Every project begins with understanding the purpose behind the story: the message a brand wants to deliver, the emotion a filmmaker wants to capture, or the experience an organization wants to share.",
  ], // EDIT
};

export const founded = {
  lead: "Triptych Studios", // EDIT: gray part of the sentence
  tail: "was founded.", // EDIT: black part
};

export const timeline: { year: string; title: string; body: string }[] = [
  {
    year: "2022",
    title: "The beginning of visual storytelling",
    body: "Triptych was founded with a simple vision — to create meaningful visual stories through film and creative production. Starting as a small creative team, we focused on building strong storytelling foundations and exploring cinematic techniques.",
  }, // EDIT
  {
    year: "2023",
    title: "Expanding creative capabilities",
    body: "As the studio gained momentum, we expanded our services into commercial production and brand storytelling. Collaborating with agencies and creative partners, we began producing larger projects and developing a more refined production process.",
  }, // EDIT
  {
    year: "2025",
    title: "Pushing the future of visual production",
    body: "Today, Triptych continues to push creative boundaries through innovative filmmaking, modern production techniques, and bold visual storytelling that connects brands with audiences.",
  }, // EDIT
];

export const stats = {
  partners: {
    value: "80+",
    label: "Creative Partners",
    body:
      "Collaborated with brands, agencies, and filmmakers to bring powerful visual stories to life.",
  }, // EDIT
  decade: "A decade of storytelling, filmmaking", // EDIT
  satisfaction: {
    label: "Client Satisfaction Rate",
    body:
      "Our clients consistently rate our production process and final results as highly professional and impactful.",
    clients: "500+ Happy Clients",
  }, // EDIT
  bestAds: "Featured in Chicago Reader", // EDIT: press feature shown in the purple box
};

export const testimonials: { quote: string; author: string; role: string }[] = [
  {
    quote:
      "Triptych delivered a production experience that exceeded our expectations. Their ability to translate creative ideas into cinematic visuals is truly impressive. The final film captured our brand perfectly.",
    author: "David Harrison",
    role: "Founder, IronPeak Manufacturing",
  }, // EDIT
  {
    quote:
      "From the first concept to the final cut, the team brought a level of craft and clarity that made the whole process effortless. The result spoke for itself.",
    author: "Mara Lindqvist",
    role: "Brand Director, Vista Motion",
  }, // EDIT
];

export const cta = {
  lead: "At Triptych Studios", // EDIT
  body:
    "You share your vision, message, or concept — and our team shapes the creative direction, visual rhythm, and cinematic composition to produce a powerful visual narrative.", // EDIT
};

// Deterministic placeholder gradients for the About page imagery.
// EDIT: replace with real stills once available.
const A_GRADIENTS = [
  ["#2a1f16", "#8a6b3e"],
  ["#1a1c22", "#3d4652"],
  ["#221820", "#5a3644"],
  ["#14201c", "#2f5148"],
  ["#241c2e", "#4a3d6a"],
];

export function aboutGradient(index: number): string {
  const [a, b] = A_GRADIENTS[index % A_GRADIENTS.length];
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
}

/**
 * "10 years in business" scroll timeline on the home page, 2016 → 2026.
 * Built from the record: YouTube upload dates and view counts of the
 * studio's videos (as of November 2026 — the counts keep climbing), the
 * Chicago Reader's "Chicagoans of Note" profile, and press coverage.
 * EDIT any line; view counts are rounded down so they stay true.
 * Links: write [the words](/work/slug) or [the words](https://…) in a
 * body and they become a link (site pages open in place, others in a new tab).
 */
export const decade: { year: string; title: string; body: string }[] = [
  {
    year: "2016",
    title: "In college, making videos",
    body: "Law is in film school at Tribeca Flashpoint and shooting music videos for Chicago artists on the side, Jay Wood's [“Food for Thought”](/work/food-for-thought) among them. By December, Orlando Brown's “Picasso's Nightmare” passes 200K views.",
  }, // EDIT
  {
    year: "2017",
    title: "“My Way”",
    body: "Queen Key's [“My Way”](/work/my-way) becomes the breakout: 16M+ views and still climbing. Nineteen music videos in twelve months.",
  }, // EDIT
  {
    year: "2018",
    title: "New voices",
    body: "A year with new artists: Sumo's [“Mo' Swag”](https://www.youtube.com/watch?v=a-hkcUn-TWI) passes 160K views, alongside Khaliyah X's “Timing” and BigBoonieKC's [“ksubi”](https://www.youtube.com/watch?v=JuNVYH26Z7s).",
  }, // EDIT
  {
    year: "2019",
    title: "The post-production run",
    body: "A degree in post-production and a run of edits for other directors: Polo G's [“Effortless”](/work/effortless) (50M+ views), Lil Durk's [“Weirdo Hoes”](/work/weirdo-hoes) (25M+), Lil Peep's [“hellboy”](/work/hellboy) (31M+), Trippie Redd's [“Overweight”](/work/overweight) ft. Chris King (4M+) and Bali Baby's [“Coupe”](/work/coupe).",
  }, // EDIT
  {
    year: "2020",
    title: "“Ridin Wit It”",
    body: "In the middle of the pandemic, G Herbo's [“Ridin Wit It”](/work/ridin-wit-it) lands and climbs past 48M views, the studio's most-watched video.",
  }, // EDIT
  {
    year: "2021",
    title: "Warner Music",
    body: "Three videos for Warner Music's Lil Zay Osama: [“SBA”](https://www.youtube.com/results?search_query=Lil+Zay+Osama+SBA), [“Shooters”](/work/shooters) ft. Doe Boy, which Complex runs, and [“We'll All Be Straight”](https://www.youtube.com/results?search_query=Lil+Zay+Osama+We%27ll+All+Be+Straight).",
  }, // EDIT
  {
    year: "2022",
    title: "Cinema cameras",
    body: "G Herbo's “Locked In” passes 8.5M views. Law directs Jssan's “City of Mine,” and the studio moves up to the Sony FX6 and RED Komodo.",
  }, // EDIT
  {
    year: "2023",
    title: "Building the studio",
    body: "A new reel and a look inside the rigs — the camera setups and process behind every frame, shared with a growing audience.",
  }, // EDIT
  {
    year: "2024",
    title: "Gold Haze, in four parts",
    body: "A four-video run for Gold Haze — “This Forever,” “For Certain,” “Tears Fly” and “Realest Truth” — plus Jay Wood's “Practice” ft. theMIND.",
  }, // EDIT
  {
    year: "2025",
    title: "Chicagoans of Note",
    body: `The [Chicago Reader profiles Law](${READER_URL}) in its “Chicagoans of Note” series, and “Feel the Love” arrives.`,
  }, // EDIT
  {
    year: "2026",
    title: "Wale, “Overthink”",
    body: "Wale's [“Overthink”](/work/overthinking) ft. Elmiene: 2.5M+ views in its first months.",
  }, // EDIT
];
