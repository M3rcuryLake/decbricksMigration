import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import { STACK_TOOLS } from "./stack-tools";

export interface CollageAsset {
  kind: "image" | "video";
  src: string;
  width: number;
  height: number;
}

export interface CollageBadge {
  name: string;
  icon: string;
  light: boolean;
}

export function getCollageBadges(): CollageBadge[] {
  return STACK_TOOLS.filter((tool) => tool.icon).map((tool) => ({
    name: tool.name,
    icon: tool.icon!.src,
    light: Boolean(tool.light),
  }));
}

const STILL_WIDTH = 640;

const stillModules = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/about/prodshots/*.webp",
  { eager: true },
);

const videoModules = import.meta.glob<string>(
  "../assets/about/prodshots/*.webm",
  { eager: true, query: "?url", import: "default" },
);

const byPath = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });

async function buildAssets(): Promise<CollageAsset[]> {
  const stills = await Promise.all(
    Object.entries(stillModules)
      .sort(([a], [b]) => byPath(a, b))
      .map(async ([path, mod]) => {
        const image = mod.default;
        const optimized = await getImage({
          src: image,
          width: STILL_WIDTH,
          format: "webp",
          quality: 80,
        });
        return {
          path,
          asset: {
            kind: "image",
            src: optimized.src,
            width: STILL_WIDTH,
            height: Math.round((STILL_WIDTH * image.height) / image.width),
          } satisfies CollageAsset,
        };
      }),
  );

  const videos = Object.entries(videoModules)
    .sort(([a], [b]) => byPath(a, b))
    .map(([path, src]) => ({
      path,
      asset: { kind: "video", src, width: 720, height: 1280 } satisfies CollageAsset,
    }));

  // Interleave stills and videos so the server-rendered sample (no JS) is mixed.
  const assets: CollageAsset[] = [];
  const max = Math.max(stills.length, videos.length);
  for (let i = 0; i < max; i++) {
    if (stills[i]) assets.push(stills[i].asset);
    if (videos[i]) assets.push(videos[i].asset);
  }
  return assets;
}

let assetsPromise: Promise<CollageAsset[]> | undefined;

export function getCollageAssets(): Promise<CollageAsset[]> {
  assetsPromise ??= buildAssets();
  return assetsPromise;
}
