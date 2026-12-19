/**
 * Shuffles the prod-shot pool (stills + videos) across the collage slots on
 * every page load. Videos load only while intersecting the viewport.
 */
export function initCollageShuffle(root) {
  if (!root || root.dataset.collageReady === "true") return () => {};
  root.dataset.collageReady = "true";

  let assets = [];
  try {
    assets = JSON.parse(root.dataset.collageAssets || "[]");
  } catch {
    return () => {};
  }

  let badgeTools = [];
  try {
    badgeTools = JSON.parse(root.dataset.collageBadges || "[]");
  } catch {
    badgeTools = [];
  }

  const cards = Array.from(root.querySelectorAll("[data-collage-card]"));
  if (!cards.length || !assets.length) return () => {};

  const eager = root.dataset.collageEager === "true";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const picks = shuffle(assets).slice(0, cards.length);

  cards.forEach((card, index) => {
    const asset = picks[index];
    const current = card.querySelector("[data-collage-media]");
    if (!current || !asset) return;
    const same =
      current.dataset.collageKind === asset.kind &&
      current.getAttribute("src") === asset.src;
    if (same) return;
    current.replaceWith(createMedia(asset, eager));
  });

  const badges = Array.from(root.querySelectorAll("[data-collage-badge]"));
  if (badges.length && badgeTools.length) {
    const toolPicks = shuffle(badgeTools).slice(0, badges.length);
    badges.forEach((badge, index) => {
      const tool = toolPicks[index];
      if (!tool) return;
      const icon = badge.querySelector("img");
      const text = badge.querySelector(".about-expert-badge-text");
      if (icon) {
        icon.src = tool.icon;
        icon.classList.toggle("about-expert-badge-icon--light", Boolean(tool.light));
      }
      if (text) text.textContent = tool.name;
    });
  }

  const videos = Array.from(root.querySelectorAll('video[data-collage-media]'));
  if (reduceMotion) {
    for (const video of videos) {
      video.preload = "metadata";
      video.load();
    }
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const video = entry.target;
        if (entry.isIntersecting) {
          const played = video.play();
          if (played) played.catch(() => {});
        } else {
          video.pause();
        }
      }
    },
    { threshold: 0.2 },
  );
  videos.forEach((video) => observer.observe(video));

  return () => {
    observer.disconnect();
    videos.forEach((video) => video.pause());
  };
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createMedia(asset, eager) {
  if (asset.kind === "video") {
    const video = document.createElement("video");
    video.className = "about-collage-img about-collage-video";
    video.dataset.collageMedia = "";
    video.dataset.collageKind = "video";
    video.src = asset.src;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "none";
    video.width = asset.width;
    video.height = asset.height;
    video.setAttribute("playsinline", "");
    return video;
  }

  const img = document.createElement("img");
  img.className = "about-collage-img";
  img.dataset.collageMedia = "";
  img.dataset.collageKind = "image";
  img.src = asset.src;
  img.alt = "";
  img.width = asset.width;
  img.height = asset.height;
  img.decoding = "async";
  img.loading = eager ? "eager" : "lazy";
  return img;
}
