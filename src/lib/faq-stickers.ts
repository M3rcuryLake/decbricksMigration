import { getImage } from "astro:assets";
import passportSticker from "../assets/faq-stickers/sticker-passport.webp";
import coordsSticker from "../assets/faq-stickers/sticker-coords.webp";
import ovalSticker from "../assets/faq-stickers/sticker-oval.webp";
import suitcaseSticker from "../assets/faq-stickers/sticker-suitcase.webp";
import globeSticker from "../assets/faq-stickers/sticker-globe.webp";
import sunnyDaysSticker from "../assets/faq-stickers/sticker-sunny-days.webp";
import pinkStripesSticker from "../assets/faq-stickers/sticker-pink-stripes.webp";
import fruitsSticker from "../assets/faq-stickers/sticker-fruits.webp";
import crazyAppleSticker from "../assets/faq-stickers/sticker-crazy-apple.webp";
import summaDeezSticker from "../assets/faq-stickers/sticker-summa-deez.webp";
import peachSticker from "../assets/faq-stickers/sticker-peach.webp";
import pearSticker from "../assets/faq-stickers/sticker-pear.webp";
import pinkGridSticker from "../assets/faq-stickers/sticker-pink-grid.webp";
import produceStrawberrySticker from "../assets/faq-stickers/sticker-produce-strawberry.webp";
import melonsSticker from "../assets/faq-stickers/sticker-melons.webp";
import sweetNanasSticker from "../assets/faq-stickers/sticker-sweet-nanas.webp";
import yellowLemonSticker from "../assets/faq-stickers/sticker-yellow-lemon.webp";
import limeSticker from "../assets/faq-stickers/sticker-lime.webp";
import fishinJoesSticker from "../assets/faq-stickers/sticker-fishin-joes.webp";

export interface FaqStickerItem {
  src: string;
  width: number;
  height: number;
  paperColor: string;
}

export const DEFAULT_FAQ_STICKERS = [
  { src: passportSticker, width: 480, cls: "faq-sticker--passport", paperColor: "#e8e8d8" },
  { src: coordsSticker, width: 220, cls: "faq-sticker--coords", paperColor: "#88d8e8" },
  { src: ovalSticker, width: 360, cls: "faq-sticker--oval", paperColor: "#98b8c8" },
  { src: suitcaseSticker, width: 360, cls: "faq-sticker--suitcase", paperColor: "#d8d8d8" },
  { src: globeSticker, width: 360, cls: "faq-sticker--globe", paperColor: "#c8d8d8" },
] as const;

const RAW_STICKERS = [
  { src: passportSticker, width: 480, paperColor: "#e8e8d8" },
  { src: coordsSticker, width: 220, paperColor: "#88d8e8" },
  { src: ovalSticker, width: 360, paperColor: "#98b8c8" },
  { src: suitcaseSticker, width: 360, paperColor: "#d8d8d8" },
  { src: globeSticker, width: 360, paperColor: "#c8d8d8" },
  { src: sunnyDaysSticker, width: 360, paperColor: "#f6e2a8" },
  { src: pinkStripesSticker, width: 320, paperColor: "#f7d8e8" },
  { src: fruitsSticker, width: 360, paperColor: "#c8e8a8" },
  { src: crazyAppleSticker, width: 340, paperColor: "#f5d878" },
  { src: summaDeezSticker, width: 360, paperColor: "#f3c888" },
  { src: peachSticker, width: 340, paperColor: "#f3c8b8" },
  { src: pearSticker, width: 360, paperColor: "#d8e4a8" },
  { src: pinkGridSticker, width: 320, paperColor: "#f7d8e8" },
  { src: produceStrawberrySticker, width: 320, paperColor: "#f6e098" },
  { src: melonsSticker, width: 360, paperColor: "#c8e4b8" },
  { src: sweetNanasSticker, width: 320, paperColor: "#b8d8f8" },
  { src: yellowLemonSticker, width: 360, paperColor: "#f6dc78" },
  { src: limeSticker, width: 320, paperColor: "#d8e8b8" },
  { src: fishinJoesSticker, width: 380, paperColor: "#c8c4dc" },
] as const;

let cachedPoolJson: Promise<string> | null = null;

export function getFaqStickerPoolJson(): Promise<string> {
  if (!cachedPoolJson) {
    cachedPoolJson = Promise.all(
      RAW_STICKERS.map(async (item): Promise<FaqStickerItem> => {
        const img = await getImage({ src: item.src, width: item.width, format: "avif", quality: 75 });
        return {
          src: img.src,
          width: Number(img.attributes.width) || item.width,
          height: Number(img.attributes.height) || item.width,
          paperColor: item.paperColor,
        };
      }),
    ).then((pool) => JSON.stringify(pool));
  }
  return cachedPoolJson;
}
