import { initDitherVeil } from "./dither-veil.js";

const SLOT_CLASSES = [
  "faq-sticker--passport",
  "faq-sticker--coords",
  "faq-sticker--oval",
  "faq-sticker--suitcase",
  "faq-sticker--globe",
];

function shuffle(items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function initFaqStickers(root = document) {
  const groups = Array.from(root.querySelectorAll(".faqs-stickers"));
  const cleanups = [];
  const enableDither = !window.matchMedia("(max-width: 809px)").matches;
  let deck = [];

  for (const group of groups) {
    if (group.dataset.stickersInit === "1") continue;
    group.dataset.stickersInit = "1";

    const rawPool = group.dataset.stickerPool;
    if (rawPool) {
      try {
        const pool = JSON.parse(rawPool);
        if (Array.isArray(pool) && pool.length > 0) {
          const imgs = Array.from(group.querySelectorAll("img.faq-sticker"));
          const slots = shuffle(SLOT_CLASSES);
          const used = new Set();
          imgs.forEach((img, idx) => {
            if (deck.length === 0) deck = shuffle(pool);
            let pickIdx = deck.findIndex((s) => !used.has(s.src));
            if (pickIdx === -1) {
              deck = shuffle(pool);
              pickIdx = deck.findIndex((s) => !used.has(s.src));
              if (pickIdx === -1) pickIdx = 0;
            }
            const [pick] = deck.splice(pickIdx, 1);
            used.add(pick.src);
            img.removeAttribute("srcset");
            img.src = pick.src;
            img.width = pick.width;
            img.height = pick.height;
            img.dataset.paperColor = pick.paperColor;
            if (pick.src.includes("sticker-coords")) img.dataset.sticker = "coords";
            else delete img.dataset.sticker;
            img.className = `faq-sticker ${slots[idx % slots.length]}`;
          });
        }
      } catch {
        // keep SSR fallback stickers if pool JSON fails to parse
      }
    }

    if (enableDither) {
      group.querySelectorAll("img.faq-sticker").forEach((img) => {
        cleanups.push(initDitherVeil(img));
      });
    }
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
