// Vanilla JS port of React Bits PromptBar + streaming answer window
const DEFAULT_PLACEHOLDER = "";
const FOLLOWUP_PLACEHOLDER = "Ask a follow-up...";
const PLACEHOLDER_QUESTIONS = [
  "How much does an MVP or website cost?",
  "What projects has Decbricks shipped?",
  "Who are the people building my project?",
  "What does Decbricks actually build?",
  "How fast do you go from brief to launch?",
];
const PLACEHOLDER_INTERVAL_MS = 3200;
const PLACEHOLDER_SWAP_MS = 260;

const ARROW_UP = [12, 4.5, 18.5, 11, 14.25, 11, 14.25, 19.5, 9.75, 19.5, 9.75, 11, 5.5, 11];
const SQUARE = [12, 6, 18, 6, 18, 12, 18, 18, 6, 18, 6, 12, 6, 6];
const MORPH_MS = 240;
const SQUASH = 0.12;
const TILT = 8;

const FIXED_MODEL = { key: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash Lite", tag: "Light" };
const FIXED_EFFORT = "Low";

const DEFAULT_SOURCES = [
  { key: "files", name: "Photos & files", description: "Upload from this device", icon: "attach", attach: true },
  { key: "web", name: "Web search", description: "Live results", icon: "globe" },
  { key: "sales", name: "Sales data", description: "Revenue and churn", icon: "chart" },
  { key: "docs", name: "Documents", description: "Specs, notes, briefs", icon: "file" },
  { key: "mail", name: "Mail", description: "Read and draft mail", icon: "mail" },
  { key: "calendar", name: "Calendar", description: "Events and availability", icon: "calendar" },
];

const DEFAULT_COMMANDS = [
  { key: "summarize", name: "/summarize", description: "Digest the thread so far" },
  { key: "compare", name: "/compare", description: "Two options side by side" },
  { key: "draft", name: "/draft", description: "Write a first version" },
  { key: "explain", name: "/explain", description: "A plain-language walkthrough" },
  { key: "tasks", name: "/tasks", description: "Turn this into a to-do list" },
];

const ICONS = {
  attach: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`,
  globe: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  chart: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>`,
  file: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
  mail: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  calendar: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`,
  x: `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  chipFile: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
};

const mix = (a, b, t) => a + (b - a) * t;
const pathAt = (a, b, t) => {
  let d = "";
  for (let i = 0; i < a.length; i += 2) {
    d += `${i ? "L" : "M"}${mix(a[i], b[i], t).toFixed(2)} ${mix(a[i + 1], b[i + 1], t).toFixed(2)}`;
  }
  return `${d}Z`;
};

const easeInOutQuart = (x) => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2);

const parseToken = (draft) => {
  const m = /(^|\s)([@/])([\w-]*)$/.exec(draft);
  if (!m) return null;
  return { kind: m[2] === "@" ? "at" : "slash", query: m[3].toLowerCase(), start: m.index + m[1].length };
};

export function initSearchWindow(root, options = {}) {
  const {
    onSubmit,
    sources = DEFAULT_SOURCES,
    commands = DEFAULT_COMMANDS,
  } = options;

  const field = root.querySelector(".search-field");
  const form = root.querySelector(".search-form");
  const input = root.querySelector(".search-input");
  const answerPane = root.querySelector(".search-answer-pane");
  const answerQuery = root.querySelector(".search-answer-query");
  const answerBody = root.querySelector(".search-answer-body");
  const resetBtn = root.querySelector(".search-reset-btn");
  const rotatorEl = root.querySelector("[data-search-placeholder]");
  const menuEl = root.querySelector("[data-pb-menu]");
  const chipsEl = root.querySelector("[data-pb-chips]");
  const fileInput = root.querySelector("[data-pb-file]");
  const plusBtn = root.querySelector("[data-pb-plus]");
  const sendBtn = root.querySelector("[data-pb-send]");
  const glyphSvg = root.querySelector(".prompt-bar__glyph");
  const glyphPath = root.querySelector(".prompt-bar__glyph path");
  const hero = root.closest(".hero-section");

  if (!field || !form || !input) return () => {};

  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  let activeController = null;
  let busy = false;
  let morphProgress = 0;
  let morphRaf = 0;
  let attachments = [];
  let plusOpen = false;
  let dismissed = false;
  let activeIndex = 0;
  let lastOpenKind = null;
  let currentList = [];

  const currentToken = () => (dismissed ? null : parseToken(input.value));
  const openKind = () => {
    if (plusOpen) return "at";
    const tok = currentToken();
    return tok ? tok.kind : null;
  };

  const focusInput = () => input.focus({ preventScroll: true });

  const syncMobileHeight = () => {
    if (!hero || root.classList.contains("is-chat-active")) return;
    const signup = hero.querySelector(".hero-signup");
    if (!signup) return;
    const fieldRect = field.getBoundingClientRect();
    const signupRect = signup.getBoundingClientRect();
    const target = Math.max(250, Math.round(signupRect.bottom - fieldRect.top));
    root.style.setProperty("--search-mobile-target-h", `${target}px`);
  };

  const setAnswer = (text) => {
    if (!answerBody) return;
    const nearBottom = answerBody.scrollHeight - answerBody.scrollTop - answerBody.clientHeight < 48;
    answerBody.textContent = text;
    if (nearBottom) answerBody.scrollTop = answerBody.scrollHeight;
  };

  const morphTo = (targetBusy) => {
    if (!glyphPath) return;
    const target = targetBusy ? 1 : 0;
    const dir = targetBusy ? 1 : -1;
    if (morphRaf) cancelAnimationFrame(morphRaf);
    if (reduceMotion) {
      morphProgress = target;
      glyphPath.setAttribute("d", pathAt(ARROW_UP, SQUARE, morphProgress));
      if (glyphSvg) glyphSvg.style.transform = "";
      return;
    }
    const startVal = morphProgress;
    const startAt = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - startAt) / MORPH_MS);
      const eased = easeInOutQuart(k);
      morphProgress = mix(startVal, target, eased);
      glyphPath.setAttribute("d", pathAt(ARROW_UP, SQUARE, morphProgress));
      if (glyphSvg) {
        const goo = Math.sin(morphProgress * Math.PI);
        const sx = 1 - SQUASH * goo;
        glyphSvg.style.transform = goo
          ? `rotate(${dir * TILT * goo}deg) scale(${sx}, ${1 / sx})`
          : "";
      }
      if (k < 1) morphRaf = requestAnimationFrame(step);
      else morphRaf = 0;
    };
    morphRaf = requestAnimationFrame(step);
  };

  const syncSendState = () => {
    if (!sendBtn) return;
    const canSend = input.value.trim().length > 0 || attachments.length > 0;
    const armed = busy || canSend;
    sendBtn.disabled = !armed;
    sendBtn.toggleAttribute("data-armed", armed);
    sendBtn.setAttribute("aria-label", busy ? "Stop" : "Send");
    root.toggleAttribute("data-busy", busy);
    if (rotatorEl) {
      rotatorEl.hidden =
        root.classList.contains("is-chat-active") || input.value.length > 0;
    }
  };

  const setBusy = (next) => {
    if (busy === next) return;
    busy = next;
    syncSendState();
    morphTo(busy);
  };

  const abortActive = () => {
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
    delete root.dataset.thinking;
    delete root.dataset.streaming;
    setBusy(false);
  };

  const renderChips = () => {
    if (!chipsEl) return;
    chipsEl.hidden = attachments.length === 0;
    chipsEl.innerHTML = "";
    attachments.forEach((name, idx) => {
      const chip = document.createElement("span");
      chip.className = "prompt-bar__chip";
      chip.innerHTML = `${ICONS.chipFile}<span class="prompt-bar__chip-name"></span>`;
      chip.querySelector(".prompt-bar__chip-name").textContent = name;
      const x = document.createElement("button");
      x.type = "button";
      x.className = "prompt-bar__chip-x";
      x.setAttribute("aria-label", `Remove ${name}`);
      x.innerHTML = ICONS.x;
      x.addEventListener("click", (e) => {
        e.stopPropagation();
        attachments.splice(idx, 1);
        renderChips();
        syncSendState();
      });
      chip.appendChild(x);
      chipsEl.appendChild(chip);
    });
  };

  const positionGlow = (open) => {
    if (!menuEl) return;
    const glow = menuEl.querySelector(".prompt-bar__glow");
    if (!glow) return;
    const rows = menuEl.querySelectorAll(".prompt-bar__row");
    const row = rows[activeIndex];
    if (!row) {
      glow.style.opacity = "0";
      return;
    }
    const fresh = lastOpenKind !== open;
    lastOpenKind = open;
    if (fresh) glow.style.transition = "none";
    glow.style.top = `${row.offsetTop}px`;
    glow.style.height = `${row.offsetHeight}px`;
    glow.style.opacity = "1";
    if (fresh) {
      void glow.offsetHeight;
      glow.style.transition = "";
    }
  };

  const closeMenus = () => {
    plusOpen = false;
    renderMenu();
  };

  const pickRow = (row) => {
    const open = openKind();
    const tok = currentToken();
    const head = tok ? input.value.slice(0, tok.start) : input.value;
    if (row.attach) {
      input.value = head;
      fileInput?.click();
    } else if (open === "at") {
      input.value = `${head}@${row.name} `;
    } else {
      input.value = `${head}${row.name} `;
    }
    plusOpen = false;
    dismissed = false;
    renderMenu();
    syncSendState();
    focusInput();
  };

  const renderMenu = () => {
    const open = openKind();
    plusBtn?.setAttribute("aria-expanded", String(plusOpen));
    plusBtn?.toggleAttribute("data-on", plusOpen);

    if (!menuEl) return;
    if (!open) {
      menuEl.hidden = true;
      menuEl.innerHTML = "";
      lastOpenKind = null;
      currentList = [];
      return;
    }

    const tok = currentToken();
    const query = plusOpen ? "" : (tok?.query ?? "");
    menuEl.hidden = false;
    menuEl.dataset.kind = open;
    menuEl.setAttribute("role", "listbox");
    menuEl.setAttribute("aria-label", open === "at" ? "Sources" : "Commands");

    if (open === "at") {
      currentList = sources.filter((s) => s.name.toLowerCase().includes(query));
    } else {
      currentList = commands.filter((c) => c.name.replace(/^\//, "").toLowerCase().startsWith(query));
    }

    activeIndex = Math.min(activeIndex, Math.max(0, currentList.length - 1));
    menuEl.innerHTML = `<span class="prompt-bar__glow" aria-hidden="true"></span>`;

    if (currentList.length === 0) {
      const empty = document.createElement("div");
      empty.className = "prompt-bar__empty";
      empty.textContent = `No matches for "${query}"`;
      menuEl.appendChild(empty);
      return;
    }

    currentList.forEach((row, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "option";
      btn.className = "prompt-bar__row";
      btn.setAttribute("aria-selected", String(i === activeIndex));
      let html = "";
      if (open === "at") html += `<span class="prompt-bar__row-icon">${ICONS[row.icon] ?? ICONS.file}</span>`;
      html += `<span class="prompt-bar__row-name">${row.name}</span>`;
      if (row.description) html += `<span class="prompt-bar__row-desc">${row.description}</span>`;
      btn.innerHTML = html;
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("pointerenter", () => {
        activeIndex = i;
        menuEl.querySelectorAll(".prompt-bar__row").forEach((el, j) => el.setAttribute("aria-selected", String(j === i)));
        positionGlow(open);
      });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        pickRow(row);
      });
      menuEl.appendChild(btn);
    });
    positionGlow(open);
  };

  const activate = (query) => {
    syncMobileHeight();
    root.classList.add("is-chat-active");
    root.dataset.chatState = "active";
    hero?.classList.add("is-chat-active");
    answerPane?.setAttribute("aria-hidden", "false");
    answerPane?.removeAttribute("inert");
    if (answerQuery) answerQuery.textContent = query || "Decbricks";
    input.placeholder = FOLLOWUP_PLACEHOLDER;
    input.rows = 1;
    input.value = "";
    attachments = [];
    renderChips();
    closeMenus();
    syncSendState();
  };

  const reset = () => {
    abortActive();
    root.classList.remove("is-chat-active");
    delete root.dataset.chatState;
    hero?.classList.remove("is-chat-active");
    answerPane?.setAttribute("aria-hidden", "true");
    answerPane?.setAttribute("inert", "");
    if (answerQuery) answerQuery.textContent = "";
    setAnswer("");
    input.placeholder = DEFAULT_PLACEHOLDER;
    input.rows = 2;
    input.value = "";
    attachments = [];
    renderChips();
    closeMenus();
    syncSendState();
    focusInput();
    root.dispatchEvent(new CustomEvent("search:reset", { bubbles: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) {
      abortActive();
      return;
    }
    const query = input.value.trim();
    if (!query && attachments.length === 0) return;

    const meta = { attachments: [...attachments], model: FIXED_MODEL, effort: FIXED_EFFORT };
    abortActive();
    activate(query);

    const controller = new AbortController();
    activeController = controller;
    const { signal } = controller;
    setBusy(true);

    if (typeof onSubmit !== "function") {
      const fallback = query
        ? `Answer for "${query}":\n\nConnect your AI backend via the search:submit event or onSubmit callback to stream answers on scope, the evidence pack and booking here.`
        : "Ask about scope, the evidence pack, the DPDP deadline, or a build timeline.";
      setAnswer(fallback);
    }

    root.dispatchEvent(
      new CustomEvent("search:submit", {
        bubbles: true,
        detail: { query, setAnswer, reset, signal, ...meta },
      }),
    );

    if (typeof onSubmit === "function") {
      try {
        const result = await onSubmit(query, { setAnswer, reset, signal, ...meta });
        if (!signal.aborted && typeof result === "string") setAnswer(result);
      } finally {
        if (activeController === controller) {
          activeController = null;
          setBusy(false);
        }
      }
    } else {
      setBusy(false);
    }
  };

  const onInput = () => {
    dismissed = false;
    plusOpen = false;
    activeIndex = 0;
    renderMenu();
    syncSendState();
  };

  const onKeyDown = (e) => {
    const open = openKind();
    if (open && currentList.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        activeIndex = (activeIndex + (e.key === "ArrowDown" ? 1 : currentList.length - 1)) % currentList.length;
        renderMenu();
        return;
      }
      if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") {
        e.preventDefault();
        pickRow(currentList[activeIndex]);
        return;
      }
    }
    if (e.key === "Escape" && open) {
      e.preventDefault();
      dismissed = true;
      closeMenus();
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  };

  const onPlusClick = (e) => {
    e.stopPropagation();
    const next = !plusOpen;
    focusInput();
    activeIndex = 0;
    plusOpen = next;
    renderMenu();
  };

  const onFileChange = () => {
    const files = Array.from(fileInput.files ?? []).map((f) => f.name);
    if (files.length) {
      attachments.push(...files);
      renderChips();
      syncSendState();
    }
    fileInput.value = "";
    focusInput();
  };

  const onFieldClick = (e) => {
    if (e.target === field || e.target === form) focusInput();
  };

  const onDocPointerDown = (e) => {
    if (!root.contains(e.target) && openKind()) closeMenus();
  };

  const onSendPointerDown = (e) => {
    if (e.button === 0 && !sendBtn.disabled) sendBtn.setAttribute("data-pressed", "");
  };
  const onSendPointerUp = () => sendBtn?.removeAttribute("data-pressed");

  const onSendClick = (e) => {
    e.stopPropagation();
    if (busy) abortActive();
    else form.requestSubmit();
  };

  let placeholderIdx = 0;
  let rotatorTimer = 0;
  let rotatorSwapTimer = 0;
  const cyclePlaceholder = () => {
    if (
      !rotatorEl ||
      reduceMotion ||
      document.hidden ||
      root.classList.contains("is-chat-active") ||
      input.value.length > 0
    ) {
      return;
    }
    rotatorEl.classList.add("is-leaving");
    rotatorSwapTimer = window.setTimeout(() => {
      placeholderIdx = (placeholderIdx + 1) % PLACEHOLDER_QUESTIONS.length;
      rotatorEl.textContent = PLACEHOLDER_QUESTIONS[placeholderIdx];
      rotatorEl.classList.remove("is-leaving");
      rotatorEl.classList.add("is-entering");
      // Force reflow so the entering state applies before transitioning in
      void rotatorEl.offsetWidth;
      rotatorEl.classList.remove("is-entering");
    }, PLACEHOLDER_SWAP_MS);
  };
  if (rotatorEl && !reduceMotion) {
    rotatorTimer = window.setInterval(cyclePlaceholder, PLACEHOLDER_INTERVAL_MS);
  }

  const preventMouseDown = (e) => e.preventDefault();
  const onResize = () => {
    if (root.classList.contains("is-chat-active")) syncMobileHeight();
  };

  syncSendState();
  if (glyphPath) glyphPath.setAttribute("d", pathAt(ARROW_UP, SQUARE, 0));

  form.addEventListener("submit", handleSubmit);
  input.addEventListener("input", onInput);
  input.addEventListener("keydown", onKeyDown);
  input.addEventListener("focus", closeMenus);
  plusBtn?.addEventListener("mousedown", preventMouseDown);
  plusBtn?.addEventListener("click", onPlusClick);
  fileInput?.addEventListener("change", onFileChange);
  sendBtn?.addEventListener("mousedown", preventMouseDown);
  sendBtn?.addEventListener("pointerdown", onSendPointerDown);
  sendBtn?.addEventListener("pointerup", onSendPointerUp);
  sendBtn?.addEventListener("pointercancel", onSendPointerUp);
  sendBtn?.addEventListener("pointerleave", onSendPointerUp);
  sendBtn?.addEventListener("click", onSendClick);
  resetBtn?.addEventListener("click", reset);
  field.addEventListener("click", onFieldClick);
  document.addEventListener("pointerdown", onDocPointerDown);
  window.addEventListener("resize", onResize, { passive: true });

  return () => {
    abortActive();
    if (morphRaf) cancelAnimationFrame(morphRaf);
    if (rotatorTimer) window.clearInterval(rotatorTimer);
    if (rotatorSwapTimer) window.clearTimeout(rotatorSwapTimer);
    form.removeEventListener("submit", handleSubmit);
    input.removeEventListener("input", onInput);
    input.removeEventListener("keydown", onKeyDown);
    input.removeEventListener("focus", closeMenus);
    plusBtn?.removeEventListener("mousedown", preventMouseDown);
    plusBtn?.removeEventListener("click", onPlusClick);
    fileInput?.removeEventListener("change", onFileChange);
    sendBtn?.removeEventListener("mousedown", preventMouseDown);
    sendBtn?.removeEventListener("pointerdown", onSendPointerDown);
    sendBtn?.removeEventListener("pointerup", onSendPointerUp);
    sendBtn?.removeEventListener("pointercancel", onSendPointerUp);
    sendBtn?.removeEventListener("pointerleave", onSendPointerUp);
    sendBtn?.removeEventListener("click", onSendClick);
    resetBtn?.removeEventListener("click", reset);
    field.removeEventListener("click", onFieldClick);
    document.removeEventListener("pointerdown", onDocPointerDown);
    window.removeEventListener("resize", onResize);
  };
}
