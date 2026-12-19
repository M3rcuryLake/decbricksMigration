import type { ImageMetadata } from "astro";

export interface StackTool {
  name: string;
  slug: string;
  href?: string;
  icon: ImageMetadata | undefined;
  light?: boolean;
}

const partnerIconModules = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/contributers/partners/*",
  { eager: true },
);
const techIconModules = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/contributers/tech/*",
  { eager: true },
);
const rawSvgModules = import.meta.glob<string>(
  "../assets/contributers/{partners,tech}/*.svg",
  { eager: true, query: "?raw", import: "default" },
);

const toSlugMap = (mods: Record<string, { default: ImageMetadata }>) =>
  Object.fromEntries(
    Object.entries(mods).map(([filePath, mod]) => {
      const file = filePath.split("/").pop() ?? "";
      return [file.replace(/\.[^.]+$/, ""), mod.default];
    }),
  );

const partnerIcons = toSlugMap(partnerIconModules);
const techIcons = toSlugMap(techIconModules);

function colorLuminance(color: string): number | null {
  let hex = color.trim().toLowerCase();
  if (hex === "white") return 1;
  if (hex === "black") return 0;
  if (!hex.startsWith("#")) return null;
  hex = hex.slice(1);
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (hex.length !== 6 || /[^0-9a-f]/.test(hex)) return null;
  const channels = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

// Icons drawn for the dark marquee; needs darkening on the white badge.
function isLightSvg(svg: string): boolean {
  const colors = [
    ...svg.matchAll(/(?:fill|stroke)=["']([^"']+)["']/gi),
  ]
    .map((m) => m[1].trim())
    .filter(
      (c) =>
        c !== "none" &&
        c !== "currentColor" &&
        !c.toLowerCase().startsWith("url("),
    );
  if (!colors.length) return false;
  const lums = colors.map(colorLuminance);
  return lums.every((l) => l !== null && l > 0.87);
}

const lightSlugs = new Set(
  Object.entries(rawSvgModules)
    .filter(([, svg]) => isLightSvg(svg))
    .map(([filePath]) => (filePath.split("/").pop() ?? "").replace(/\.[^.]+$/, "")),
);

export const PARTNER_ITEMS: StackTool[] = [
  { name: "Framer", slug: "framer", href: "https://contra.com/framer", icon: partnerIcons["framer"] },
  { name: "Anything", slug: "anything", href: "https://contra.com/anything", icon: partnerIcons["anything"] },
  { name: "Base44", slug: "base44", href: "https://contra.com/base44?view=people", icon: partnerIcons["base44"] },
  { name: "Flutterflow", slug: "flutterflow", href: "https://contra.com/flutterflow", icon: partnerIcons["flutterflow"] },
  { name: "Replit", slug: "replit", href: "https://contra.com/replit", icon: partnerIcons["replit"] },
  { name: "Bolt", slug: "bolt", href: "https://contra.com/bolt", icon: partnerIcons["bolt"] },
  { name: "Capcut", slug: "capcut", href: "https://contra.com/community/topic/capcut", icon: partnerIcons["capcut"] },
  { name: "Kajabi", slug: "kajabi", href: "https://contra.com/kajabi", icon: partnerIcons["kajabi"] },
  { name: "Webflow", slug: "webflow", href: "https://contra.com/webflow", icon: partnerIcons["webflow"] },
  { name: "Retool", slug: "retool", href: "https://contra.com/retool", icon: partnerIcons["retool"] },
  { name: "Ideogram", slug: "ideogram", href: "https://contra.com/ideogram", icon: partnerIcons["ideogram"] },
  { name: "Flora", slug: "flora", href: "https://contra.com/flora", icon: partnerIcons["flora"] },
  { name: "Agent.so", slug: "agent-so", href: "https://contra.com/agent", icon: partnerIcons["agent-so"] },
  { name: "Bubble", slug: "bubble", href: "https://contra.com/bubble", icon: partnerIcons["bubble"] },
  { name: "Buildship", slug: "buildship", href: "https://contra.com/buildship", icon: partnerIcons["buildship"] },
  { name: "Framer Commerce", slug: "framer-commerce", href: "https://contra.com/framercommerce", icon: partnerIcons["framer-commerce"] },
  { name: "Frameship", slug: "frameship", href: "https://contra.com/frameship", icon: partnerIcons["frameship"] },
  { name: "Glorify", slug: "glorify", href: "https://contra.com/glorify", icon: partnerIcons["glorify"] },
  { name: "General Assembly", slug: "general-assembly", href: "https://contra.com/generalassembly", icon: partnerIcons["general-assembly"] },
  { name: "Instant", slug: "instant", href: "https://contra.com/instant", icon: partnerIcons["instant"] },
  { name: "Jitter", slug: "jitter", href: "https://contra.com/jitter", icon: partnerIcons["jitter"] },
  { name: "Kittl", slug: "kittl", href: "https://contra.com/kittl", icon: partnerIcons["kittl"] },
  { name: "Lummi", slug: "lummi", href: "https://contra.com/lummi", icon: partnerIcons["lummi"] },
  { name: "Lovable", slug: "lovable", href: "https://contra.com/lovable", icon: partnerIcons["lovable"] },
  { name: "MagicPath", slug: "magicpath", href: "https://contra.com/magicpath", icon: partnerIcons["magicpath"] },
  { name: "Pagedeck", slug: "pagedeck", href: "https://contra.com/pagedeck", icon: partnerIcons["pagedeck"] },
  { name: "Relume", slug: "relume", href: "https://contra.com/relume", icon: partnerIcons["relume"] },
  { name: "Replo", slug: "replo", href: "https://contra.com/replo", icon: partnerIcons["replo"] },
  { name: "Rive", slug: "rive", href: "https://contra.com/rive", icon: partnerIcons["rive"] },
  { name: "Spline", slug: "spline", href: "https://contra.com/spline", icon: partnerIcons["spline"] },
  { name: "Tempo Labs", slug: "tempo-labs", href: "https://contra.com/tempo", icon: partnerIcons["tempo-labs"] },
  { name: "Unicorn Studio", slug: "unicorn-studio", href: "https://contra.com/unicornstudio", icon: partnerIcons["unicorn-studio"] },
  { name: "Webstudio", slug: "webstudio", href: "https://contra.com/webstudio", icon: partnerIcons["webstudio"] },
].map((item) => ({ ...item, light: lightSlugs.has(item.slug) }));

const TECH_SPECS: Array<[string, string]> = [
  ["JavaScript", "javascript"], ["TypeScript", "typescript"], ["Python", "python"],
  ["Go", "go"], ["Rust", "rust"], ["C", "c"], ["C++", "cplusplus"],
  ["Java", "openjdk"], ["Kotlin", "kotlin"], ["Swift", "swift"], ["Ruby", "ruby"],
  ["PHP", "php"], ["Dart", "dart"], ["Scala", "scala"], ["Elixir", "elixir"],
  ["Haskell", "haskell"], ["Lua", "lua"], ["R", "r"], ["Bash / Shell", "gnubash"],
  ["HTML5", "html5"], ["CSS", "css"], ["Markdown", "markdown"], ["JSON", "json"],
  ["GraphQL", "graphql"], ["WebAssembly", "webassembly"],
  ["Node.js", "nodedotjs"], ["Deno", "deno"], ["Bun", "bun"], ["React", "react"],
  ["Next.js", "nextdotjs"], ["Vue.js", "vuedotjs"], ["Nuxt", "nuxt"],
  ["Svelte", "svelte"], ["Astro", "astro"], ["Angular", "angular"],
  ["Tailwind CSS", "tailwindcss"], ["Express", "express"], ["Django", "django"],
  ["Flask", "flask"], ["FastAPI", "fastapi"], ["Spring", "spring"], ["Laravel", "laravel"],
  ["npm", "npm"], ["pnpm", "pnpm"], ["Yarn", "yarn"], ["Vite", "vite"],
  ["Webpack", "webpack"], ["esbuild", "esbuild"], ["Babel", "babel"],
  ["ESLint", "eslint"], ["Prettier", "prettier"],
  ["Git", "git"], ["GitHub", "github"], ["GitLab", "gitlab"], ["Docker", "docker"],
  ["Kubernetes", "kubernetes"], ["Terraform", "terraform"], ["Vim", "vim"],
  ["Neovim", "neovim"], ["Linux", "linux"], ["Ubuntu", "ubuntu"], ["Postman", "postman"],
  ["PostgreSQL", "postgresql"], ["MySQL", "mysql"], ["SQLite", "sqlite"],
  ["MongoDB", "mongodb"], ["Redis", "redis"], ["Supabase", "supabase"],
  ["Firebase", "firebase"], ["Google Cloud", "googlecloud"], ["Cloudflare", "cloudflare"],
  ["Vercel", "vercel"], ["Netlify", "netlify"],
];

export const TECH_ITEMS: StackTool[] = TECH_SPECS.map(([name, slug]) => ({
  name,
  slug,
  icon: techIcons[slug],
  light: lightSlugs.has(slug),
}));

export const STACK_TOOLS: StackTool[] = [...PARTNER_ITEMS, ...TECH_ITEMS];
