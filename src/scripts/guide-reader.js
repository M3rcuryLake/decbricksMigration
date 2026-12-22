/**
 * Interactive controller for /guides/[slug]
 * Handles schematic layer sync, chapter scroll spy + depth bar,
 * J/K keyboard stepping, persisted checklists, and snippet copy.
 */
export function initGuideReader(root = document) {
  document.documentElement.classList.add("js");
  const cleanups = [];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollBehavior = reducedMotion ? "auto" : "smooth";

  const chapters = Array.from(root.querySelectorAll("[data-guide-chapter]"));
  const rulerLinks = Array.from(root.querySelectorAll("[data-ruler-link]"));
  const notesStack = root.querySelector(".gd-notes-stack");
  const marginCards = Array.from(root.querySelectorAll("[data-margin-card]"));
  const sloshFront = root.querySelector("[data-slosh-front]");
  const sloshBack = root.querySelector("[data-slosh-back]");
  const pctLabel = root.querySelector("[data-guide-pct]");
  const articleEl = root.querySelector("[data-guide-article]");

  let activeChapterId = chapters[0]?.id ?? "";

  function setActiveChapter(id) {
    if (!id || id === activeChapterId) return;
    activeChapterId = id;

    rulerLinks.forEach((link) => {
      if (link.dataset.rulerLink === id) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    marginCards.forEach((card) => {
      const isMatch = card.dataset.marginCard === id;
      card.dataset.active = isMatch ? "true" : "false";
      if (isMatch && notesStack instanceof HTMLElement) {
        notesStack.scrollTo({
          top: Math.max(0, card.offsetTop - notesStack.offsetTop),
          behavior: scrollBehavior,
        });
      }
    });
  }

  function jumpToChapter(id) {
    const target = root.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: scrollBehavior, block: "start" });
    setActiveChapter(id);
  }

  // 1. Interactive Isometric Schematic
  const schematic = root.querySelector("[data-guide-schematic]");
  if (schematic) {
    const layers = Array.from(schematic.querySelectorAll("[data-schematic-layer]"));
    const buttons = Array.from(schematic.querySelectorAll("[data-schematic-btn]"));
    const outputEl = schematic.querySelector("[data-schematic-output]");

    function selectLayer(idx) {
      layers.forEach((layer) => {
        layer.dataset.active = Number(layer.dataset.schematicLayer) === idx ? "true" : "false";
      });
      buttons.forEach((btn) => {
        const isSelected = Number(btn.dataset.schematicBtn) === idx;
        btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
        if (isSelected && outputEl) {
          outputEl.textContent = btn.dataset.output ?? "";
        }
      });
    }

    buttons.forEach((btn) => {
      const idx = Number(btn.dataset.schematicBtn);
      const chapterId = btn.dataset.chapterId;
      const onEnter = () => selectLayer(idx);
      const onClick = () => {
        selectLayer(idx);
        if (chapterId) jumpToChapter(chapterId);
      };
      btn.addEventListener("mouseenter", onEnter);
      btn.addEventListener("focus", onEnter);
      btn.addEventListener("click", onClick);
      cleanups.push(() => {
        btn.removeEventListener("mouseenter", onEnter);
        btn.removeEventListener("focus", onEnter);
        btn.removeEventListener("click", onClick);
      });
    });

    layers.forEach((layer) => {
      const idx = Number(layer.dataset.schematicLayer);
      const chapterId = layer.dataset.chapterId;
      const onEnter = () => selectLayer(idx);
      const onClick = () => {
        selectLayer(idx);
        if (chapterId) jumpToChapter(chapterId);
      };
      const onKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      };
      layer.addEventListener("mouseenter", onEnter);
      layer.addEventListener("focus", onEnter);
      layer.addEventListener("click", onClick);
      layer.addEventListener("keydown", onKeyDown);
      cleanups.push(() => {
        layer.removeEventListener("mouseenter", onEnter);
        layer.removeEventListener("focus", onEnter);
        layer.removeEventListener("click", onClick);
        layer.removeEventListener("keydown", onKeyDown);
      });
    });
  }

  // 2. Scroll Spy + Reading Depth Hairline
  if (chapters.length > 0 && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveChapter(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: 0 },
    );
    chapters.forEach((chapter) => observer.observe(chapter));
    cleanups.push(() => observer.disconnect());
  }

  if (articleEl && (sloshFront || sloshBack || pctLabel)) {
    const W = 112;
    const H = 196;
    const gaugeEl = root.querySelector("[data-slosh-gauge]");
    let targetRatio = 0;
    let level = 0;
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;
    let t = 0;
    let visible = true;
    let rafId = 0;

    // Smooth dual-layer slosh wave matching vertical capsule gauge (00:00 -> 00:03)
    const buildWavePath = (fillRatio, timeSec, boost, isBack) => {
      const clamped = Math.min(1, Math.max(0, fillRatio));
      // Keep minimum 14% visual base so the bottom-left readout always sits cleanly on liquid, or track exact scroll from 0..100%
      const visualFill = clamped <= 0.005 ? 0.16 : 0.16 + clamped * 0.84;
      const baseY = H * (1 - visualFill);
      const tiltAmp = (isBack ? 4.5 : 6.0) + boost * 3.5;
      const crestAmp = (isBack ? 2.2 : 3.0) + boost * 1.6;
      const phaseOffset = isBack ? Math.PI * 0.88 : 0;

      const tilt = Math.cos(timeSec * 1.55 + phaseOffset) * tiltAmp;
      const swell = Math.sin(timeSec * 1.55 + phaseOffset) * crestAmp;

      const steps = 16;
      const dx = W / steps;
      let d = `M0,${H}`;
      for (let i = 0; i <= steps; i += 1) {
        const x = i * dx;
        const u = i / steps; // 0..1
        const slope = tilt * (u * 2 - 1);
        const arch = Math.sin(u * Math.PI) * swell;
        const y = Math.min(H, Math.max(0, baseY + slope - arch));
        d += ` L${x.toFixed(1)},${y.toFixed(2)}`;
      }
      return `${d} L${W},${H} Z`;
    };

    const readProgress = () => {
      const rect = articleEl.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight * 0.55);
      const scrolled = Math.min(totalScrollable, Math.max(0, 120 - rect.top));
      return Math.min(1, Math.max(0, scrolled / totalScrollable));
    };

    let lastFrameTime = performance.now();
    const tick = (now) => {
      rafId = 0;
      if (!visible) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      if (reducedMotion) {
        level = targetRatio;
        const flat = buildWavePath(level, 0, 0, false);
        if (sloshBack) sloshBack.setAttribute("d", flat);
        if (sloshFront) sloshFront.setAttribute("d", flat);
        return;
      }

      level += (targetRatio - level) * 0.12;
      scrollBoost *= 0.92;
      t += dt;

      if (sloshBack) {
        sloshBack.setAttribute("d", buildWavePath(level, t, scrollBoost, true));
      }
      if (sloshFront) {
        sloshFront.setAttribute("d", buildWavePath(level, t, scrollBoost, false));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const nowY = window.scrollY;
      const deltaY = Math.abs(nowY - lastScrollY);
      lastScrollY = nowY;
      targetRatio = readProgress();

      if (pctLabel) {
        pctLabel.textContent = String(Math.round(targetRatio * 100));
      }

      if (!reducedMotion) {
        scrollBoost = Math.min(1.6, scrollBoost + deltaY * 0.012);
      } else if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    targetRatio = readProgress();
    level = targetRatio;
    if (pctLabel) pctLabel.textContent = String(Math.round(targetRatio * 100));

    if (gaugeEl && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (visible && !reducedMotion && !rafId) {
            lastFrameTime = performance.now();
            rafId = window.requestAnimationFrame(tick);
          }
        },
        { threshold: 0.01 },
      );
      io.observe(gaugeEl);
      cleanups.push(() => io.disconnect());
    }

    if (reducedMotion) {
      const flat = buildWavePath(level, 0, 0, false);
      if (sloshBack) sloshBack.setAttribute("d", flat);
      if (sloshFront) sloshFront.setAttribute("d", flat);
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    });
  }

  // 3. Keyboard J / K Chapter Stepping
  if (chapters.length > 1) {
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = event.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || event.target?.isContentEditable) {
        return;
      }
      const key = event.key.toLowerCase();
      if (key !== "j" && key !== "k") return;

      const currentIndex = Math.max(
        0,
        chapters.findIndex((c) => c.id === activeChapterId),
      );
      const nextIndex =
        key === "j"
          ? Math.min(chapters.length - 1, currentIndex + 1)
          : Math.max(0, currentIndex - 1);

      const target = chapters[nextIndex];
      if (target && target.id !== activeChapterId) {
        event.preventDefault();
        jumpToChapter(target.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    cleanups.push(() => window.removeEventListener("keydown", onKeyDown));
  }

  // 4. Interactive Pre-Flight Checklists (sessionStorage persisted)
  const checklists = Array.from(root.querySelectorAll("[data-guide-checklist]"));
  checklists.forEach((box) => {
    const slug = box.dataset.guideSlug || "guide";
    const storageKey = `decbricks:guide-checks:${slug}`;
    const inputs = Array.from(box.querySelectorAll("[data-check-id]"));
    const countEl = box.querySelector("[data-checklist-count]");
    const barEl = box.querySelector("[data-checklist-bar]");
    const resetBtn = box.querySelector("[data-checklist-reset]");

    let saved = [];
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      if (raw) saved = JSON.parse(raw);
    } catch {
      saved = [];
    }

    inputs.forEach((input) => {
      if (saved.includes(input.dataset.checkId)) {
        input.checked = true;
      }
    });

    const sync = () => {
      const checkedIds = inputs
        .filter((input) => input.checked)
        .map((input) => input.dataset.checkId);
      const ratio = inputs.length ? checkedIds.length / inputs.length : 0;

      if (countEl) {
        countEl.textContent = `${checkedIds.length} / ${inputs.length} verified`;
      }
      if (barEl) {
        barEl.style.setProperty("--gd-check-progress", ratio.toFixed(4));
      }
      try {
        window.sessionStorage.setItem(storageKey, JSON.stringify(checkedIds));
      } catch {
        // Ignore storage quota errors in private browsing
      }
    };

    sync();

    inputs.forEach((input) => {
      input.addEventListener("change", sync);
      cleanups.push(() => input.removeEventListener("change", sync));
    });

    if (resetBtn) {
      const onReset = () => {
        inputs.forEach((input) => {
          input.checked = false;
        });
        sync();
      };
      resetBtn.addEventListener("click", onReset);
      cleanups.push(() => resetBtn.removeEventListener("click", onReset));
    }
  });

  // 5. Copyable Artifact Snippets
  const artifacts = Array.from(root.querySelectorAll("[data-guide-artifact]"));
  artifacts.forEach((artifact) => {
    const btn = artifact.querySelector("[data-copy-artifact]");
    const codeEl = artifact.querySelector("[data-artifact-code]");
    if (!btn || !codeEl) return;

    let timer = 0;
    const onCopy = async () => {
      const text = codeEl.textContent ?? "";
      try {
        await navigator.clipboard.writeText(text);
        btn.dataset.copied = "true";
        btn.textContent = "Copied";
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          btn.dataset.copied = "false";
          btn.textContent = "Copy snippet";
        }, 1800);
      } catch {
        btn.textContent = "Copy failed";
      }
    };

    btn.addEventListener("click", onCopy);
    cleanups.push(() => {
      btn.removeEventListener("click", onCopy);
      if (timer) window.clearTimeout(timer);
    });
  });

  // 6. ReactBits SpotlightCard (pointer-tracked neutral sheen on fine pointers)
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (!reducedMotion && finePointer) {
    const spotCards = Array.from(root.querySelectorAll("[data-rb-spotlight]"));
    spotCards.forEach((card) => {
      let spotRaf = 0;
      let nextX = 0;
      let nextY = 0;

      const paint = () => {
        spotRaf = 0;
        card.style.setProperty("--spot-x", `${nextX}px`);
        card.style.setProperty("--spot-y", `${nextY}px`);
      };

      const onMove = (event) => {
        const rect = card.getBoundingClientRect();
        nextX = event.clientX - rect.left;
        nextY = event.clientY - rect.top;
        card.dataset.spotActive = "true";
        if (!spotRaf) spotRaf = window.requestAnimationFrame(paint);
      };

      const onLeave = () => {
        card.dataset.spotActive = "false";
      };

      card.addEventListener("pointermove", onMove, { passive: true });
      card.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
        if (spotRaf) window.cancelAnimationFrame(spotRaf);
      });
    });

    // 7. ReactBits Magnet (subtle <= 4px pull on CTA)
    const magnets = Array.from(root.querySelectorAll("[data-rb-magnet]"));
    magnets.forEach((el) => {
      const onMove = (event) => {
        const rect = el.getBoundingClientRect();
        const dx = ((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 4;
        const dy = ((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 3;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      };
      const onLeave = () => {
        el.style.transform = "";
      };
      el.addEventListener("pointermove", onMove, { passive: true });
      el.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        el.style.transform = "";
      });
    });
  }

  // 8. ReactBits SplitText one-shot word entrance on hero H1
  if (!reducedMotion) {
    const splitEl = root.querySelector("[data-rb-split]");
    if (splitEl && !splitEl.dataset.splitDone) {
      const rawText = (splitEl.textContent ?? "").trim();
      const words = rawText.split(/\s+/).filter(Boolean);
      if (words.length > 0) {
        splitEl.dataset.splitDone = "true";
        splitEl.classList.add("js");
        splitEl.textContent = "";
        const spans = words.map((word, idx) => {
          const span = document.createElement("span");
          span.className = "gd-split-word";
          span.dataset.entered = "false";
          span.style.transitionDelay = `${idx * 45}ms`;
          span.textContent = word;
          splitEl.appendChild(span);
          if (idx < words.length - 1) {
            splitEl.appendChild(document.createTextNode(" "));
          }
          return span;
        });

        const frameId = window.requestAnimationFrame(() => {
          spans.forEach((span) => {
            span.dataset.entered = "true";
          });
        });
        cleanups.push(() => window.cancelAnimationFrame(frameId));
      }
    }
  }

  // 9. Smooth mobile TOC disclosure open/close
  const mobileToc = root.querySelector("[data-mobile-toc]");
  if (mobileToc instanceof HTMLDetailsElement) {
    mobileToc.dataset.tocJs = "true";
    const summary = mobileToc.querySelector("summary");
    const panel = mobileToc.querySelector("[data-mobile-toc-panel]");
    const links = Array.from(mobileToc.querySelectorAll("a"));
    let closeTimer = 0;

    const openToc = () => {
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = 0;
      }
      mobileToc.dataset.closing = "false";
      mobileToc.open = true;
      if (reducedMotion) {
        mobileToc.dataset.expanded = "true";
        return;
      }
      window.requestAnimationFrame(() => {
        mobileToc.dataset.expanded = "true";
      });
    };

    const closeToc = () => {
      if (!mobileToc.open) return;
      if (reducedMotion) {
        mobileToc.dataset.expanded = "false";
        mobileToc.dataset.closing = "false";
        mobileToc.open = false;
        return;
      }
      mobileToc.dataset.closing = "true";
      mobileToc.dataset.expanded = "false";
      if (closeTimer) window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        mobileToc.open = false;
        mobileToc.dataset.closing = "false";
        closeTimer = 0;
      }, 300);
    };

    if (mobileToc.open) {
      mobileToc.dataset.expanded = "true";
    }

    if (summary && panel) {
      const onSummaryClick = (event) => {
        event.preventDefault();
        if (mobileToc.open && mobileToc.dataset.closing !== "true") {
          closeToc();
        } else {
          openToc();
        }
      };
      summary.addEventListener("click", onSummaryClick);
      cleanups.push(() => {
        summary.removeEventListener("click", onSummaryClick);
        if (closeTimer) window.clearTimeout(closeTimer);
      });
    }

    links.forEach((link) => {
      const onLinkClick = () => closeToc();
      link.addEventListener("click", onLinkClick);
      cleanups.push(() => link.removeEventListener("click", onLinkClick));
    });
  }

  // 10. Auto-scroll Field Notes stack (pauses on hover, focus, or reduced motion)
  if (notesStack instanceof HTMLElement && marginCards.length > 1 && !reducedMotion) {
    let paused = false;
    let visible = true;
    let noteIndex = 0;
    let timerId = 0;

    const stepNote = () => {
      if (paused || !visible) return;
      const maxScroll = notesStack.scrollHeight - notesStack.clientHeight;
      if (maxScroll <= 4) return;

      noteIndex = (noteIndex + 1) % marginCards.length;
      const card = marginCards[noteIndex];
      if (!card) return;
      const targetTop = Math.min(maxScroll, Math.max(0, card.offsetTop - notesStack.offsetTop));
      notesStack.scrollTo({ top: targetTop, behavior: "smooth" });
    };

    const startAuto = () => {
      if (!timerId) timerId = window.setInterval(stepNote, 3600);
    };
    const stopAuto = () => {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = 0;
      }
    };

    const onPause = () => {
      paused = true;
    };
    const onResume = () => {
      paused = false;
    };

    notesStack.addEventListener("pointerenter", onPause);
    notesStack.addEventListener("pointerleave", onResume);
    notesStack.addEventListener("focusin", onPause);
    notesStack.addEventListener("focusout", onResume);

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (visible) startAuto();
          else stopAuto();
        },
        { threshold: 0.05 },
      );
      io.observe(notesStack);
      cleanups.push(() => io.disconnect());
    } else {
      startAuto();
    }

    cleanups.push(() => {
      stopAuto();
      notesStack.removeEventListener("pointerenter", onPause);
      notesStack.removeEventListener("pointerleave", onResume);
      notesStack.removeEventListener("focusin", onPause);
      notesStack.removeEventListener("focusout", onResume);
    });
  }

  // 11. First-section contextual popup (bottom-left desktop, bottom mobile)
  const popupEl = root.querySelector("[data-guide-popup]");
  const firstSection = articleEl?.querySelector("section");
  if (popupEl instanceof HTMLElement && firstSection) {
    const slug = popupEl.dataset.guideSlug || "default";
    const dismissKey = `decbricks-guide-popup-dismissed:${slug}`;
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(dismissKey) === "1";
    } catch {
      dismissed = false;
    }

    const showPopup = () => {
      if (dismissed) return;
      popupEl.dataset.visible = "true";
      popupEl.setAttribute("aria-hidden", "false");
    };

    const dismissPopup = () => {
      dismissed = true;
      popupEl.dataset.visible = "false";
      popupEl.setAttribute("aria-hidden", "true");
      try {
        window.sessionStorage.setItem(dismissKey, "1");
      } catch {
        // Ignore storage restrictions
      }
    };

    const closeBtn = popupEl.querySelector("[data-popup-close]");
    if (closeBtn) {
      closeBtn.addEventListener("click", dismissPopup);
      cleanups.push(() => closeBtn.removeEventListener("click", dismissPopup));
    }

    const onEscape = (event) => {
      if (event.key === "Escape" && popupEl.dataset.visible === "true") {
        dismissPopup();
      }
    };
    window.addEventListener("keydown", onEscape);
    cleanups.push(() => window.removeEventListener("keydown", onEscape));

    if (!dismissed && "IntersectionObserver" in window) {
      const popupObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.85) {
            showPopup();
            popupObserver.disconnect();
          }
        },
        { threshold: 0.05 },
      );
      popupObserver.observe(firstSection);
      cleanups.push(() => popupObserver.disconnect());
    }
  }

  return {
    destroy() {
      cleanups.forEach((fn) => fn());
    },
  };
}
