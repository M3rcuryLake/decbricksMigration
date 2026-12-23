const DESKTOP_MQ = "(min-width: 1024px)";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function pad(n) {
  return String(n).padStart(2, "0");
}

function toYmd(year, month, day) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function loadDesktopSchedulerEmbed(mount) {
  const calLink = mount?.dataset.bookingLink;
  if (!mount || !calLink || mount.dataset.bookingLoaded) return;
  mount.dataset.bookingLoaded = "true";

  const w = window;
  const p = (a, ar) => {
    a.q.push(ar);
  };
  const d = document;
  w.Cal =
    w.Cal ||
    function (...args) {
      const cal = w.Cal;
      if (!cal.loaded) {
        cal.ns = {};
        cal.q = cal.q || [];
        const s = d.createElement("script");
        s.src = "https://app.cal.com/embed/embed.js";
        s.async = true;
        d.head.appendChild(s);
        cal.loaded = true;
      }
      if (args[0] === "init") {
        const namespace = args[1];
        const api = Object.assign(
          function (...nsArgs) {
            p(api, nsArgs);
          },
          { q: [] }
        );
        if (typeof namespace === "string") {
          cal.ns[namespace] = cal.ns[namespace] || api;
          p(cal.ns[namespace], args);
          p(cal, ["initNamespace", namespace]);
        } else {
          p(cal, args);
        }
        return;
      }
      p(cal, args);
    };

  w.Cal("init", { origin: "https://app.cal.com" });
  w.Cal("inline", {
    elementOrSelector: "#booking-inline",
    calLink,
    layout: "month_view",
  });
  w.Cal("ui", {
    theme: "dark",
    hideEventTypeDetails: false,
    layout: "month_view",
  });
}

export function initBookingScheduler(section) {
  if (!section) return () => {};

  const desktopMount = section.querySelector("#booking-inline");
  const mq = window.matchMedia(DESKTOP_MQ);
  const ensureDesktopEmbed = () => {
    if (mq.matches) loadDesktopSchedulerEmbed(desktopMount);
  };
  ensureDesktopEmbed();
  mq.addEventListener("change", ensureDesktopEmbed);

  const picker = section.querySelector("[data-booking-m-picker]");
  const sheet = document.querySelector("[data-booking-m-sheet]");
  if (!picker || !sheet) {
    return () => {
      mq.removeEventListener("change", ensureDesktopEmbed);
    };
  }

  const monthLabel = picker.querySelector("[data-booking-m-month]");
  const prevBtn = picker.querySelector("[data-booking-m-prev]");
  const nextBtn = picker.querySelector("[data-booking-m-next]");
  const daysGrid = picker.querySelector("[data-booking-m-days]");
  const tzLabel = picker.querySelector("[data-booking-m-tz]");
  const pickerNote = picker.querySelector("[data-booking-m-note]");
  const durationBtns = Array.from(picker.querySelectorAll("[data-booking-m-duration]"));

  const backdrop = sheet.querySelector("[data-booking-m-backdrop]");
  const closeBtn = sheet.querySelector("[data-booking-m-close]");
  const sheetDateTitle = sheet.querySelector("[data-booking-m-sheet-date]");
  const sheetSub = sheet.querySelector("[data-booking-m-sheet-sub]");
  const slotsStep = sheet.querySelector("[data-booking-m-step='slots']");
  const slotsGrid = sheet.querySelector("[data-booking-m-slots]");
  const formStep = sheet.querySelector("[data-booking-m-step='form']");
  const doneStep = sheet.querySelector("[data-booking-m-step='done']");
  const backBtn = sheet.querySelector("[data-booking-m-back]");
  const chosenSlotEl = sheet.querySelector("[data-booking-m-chosen]");
  const form = sheet.querySelector("[data-booking-m-form]");
  const nameInput = sheet.querySelector("#booking-m-name");
  const emailInput = sheet.querySelector("#booking-m-email");
  const notesInput = sheet.querySelector("#booking-m-notes");
  const formErr = sheet.querySelector("[data-booking-m-form-err]");
  const submitBtn = sheet.querySelector("[data-booking-m-submit]");
  const doneSummary = sheet.querySelector("[data-booking-m-done-summary]");
  const doneMeet = sheet.querySelector("[data-booking-m-done-meet]");

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  if (tzLabel) tzLabel.textContent = timeZone;

  const today = new Date();
  const todayYmd = toYmd(today.getFullYear(), today.getMonth(), today.getDate());
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let duration = 15;
  let slotsByDate = {};
  let selectedDate = "";
  let selectedSlot = "";
  let fetchController = null;
  let lastFocused = null;
  let sheetCloseTimer = null;

  const timeFmt = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  });
  const dateFmt = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone,
  });
  const monthFmt = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  });

  function showStep(name) {
    if (slotsStep) slotsStep.hidden = name !== "slots";
    if (formStep) formStep.hidden = name !== "form";
    if (doneStep) doneStep.hidden = name !== "done";
  }

  function renderCalendar() {
    if (monthLabel) {
      monthLabel.textContent = monthFmt.format(new Date(viewYear, viewMonth, 1));
    }
    const isCurrentMonth =
      viewYear === today.getFullYear() && viewMonth === today.getMonth();
    if (prevBtn) prevBtn.disabled = isCurrentMonth;

    if (!daysGrid) return;
    daysGrid.innerHTML = "";

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i += 1) {
      const spacer = document.createElement("span");
      spacer.className = "booking-m-day-spacer";
      spacer.setAttribute("aria-hidden", "true");
      daysGrid.appendChild(spacer);
    }

    for (let day = 1; day <= totalDays; day += 1) {
      const ymd = toYmd(viewYear, viewMonth, day);
      const isPast = ymd < todayYmd;
      const daySlots = Array.isArray(slotsByDate[ymd]) ? slotsByDate[ymd] : [];
      const available = !isPast && daySlots.length > 0;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "booking-m-day";
      btn.textContent = String(day);
      btn.dataset.date = ymd;
      if (ymd === todayYmd) btn.dataset.today = "true";
      if (available) {
        btn.dataset.available = "true";
        btn.setAttribute(
          "aria-label",
          `${ymd}, ${daySlots.length} available times`
        );
      } else {
        btn.disabled = true;
      }
      if (ymd === selectedDate && !sheet.hidden) {
        btn.setAttribute("aria-pressed", "true");
      }
      daysGrid.appendChild(btn);
    }
  }

  async function loadMonthSlots() {
    if (fetchController) fetchController.abort();
    fetchController = new AbortController();

    const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
    const start =
      viewYear === today.getFullYear() && viewMonth === today.getMonth()
        ? todayYmd
        : toYmd(viewYear, viewMonth, 1);
    const end = toYmd(viewYear, viewMonth, lastDay);

    if (pickerNote) pickerNote.textContent = "Loading available dates...";
    slotsByDate = {};
    renderCalendar();

    try {
      const params = new URLSearchParams({
        start,
        end,
        duration: String(duration),
        timeZone,
      });
      const res = await fetch(`/api/booking/slots?${params}`, {
        signal: fetchController.signal,
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || "Could not load available dates.");
      }
      slotsByDate = payload.data && typeof payload.data === "object" ? payload.data : {};
      const count = Object.values(slotsByDate).filter(
        (arr) => Array.isArray(arr) && arr.length > 0
      ).length;
      if (pickerNote) {
        pickerNote.textContent =
          count > 0
            ? "Tap a highlighted date to view times."
            : "No open dates this month.";
      }
      renderCalendar();
    } catch (err) {
      if (err?.name === "AbortError") return;
      if (pickerNote) {
        pickerNote.textContent = "Unable to load live slots. Use the link to open Cal.com.";
      }
      renderCalendar();
    }
  }

  function openSheet(ymd) {
    const daySlots = Array.isArray(slotsByDate[ymd]) ? slotsByDate[ymd] : [];
    if (!daySlots.length) return;

    clearTimeout(sheetCloseTimer);
    lastFocused = document.activeElement;
    selectedDate = ymd;
    selectedSlot = "";
    if (formErr) {
      formErr.hidden = true;
      formErr.textContent = "";
    }

    const displayDate = dateFmt.format(new Date(`${ymd}T12:00:00Z`));
    if (sheetDateTitle) sheetDateTitle.textContent = displayDate;
    if (sheetSub) sheetSub.textContent = `${duration} min · ${timeZone}`;

    if (slotsGrid) {
      slotsGrid.innerHTML = "";
      for (const slot of daySlots) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "booking-m-slot";
        b.dataset.start = slot.start;
        b.textContent = timeFmt.format(new Date(slot.start));
        slotsGrid.appendChild(b);
      }
    }

    showStep("slots");
    renderCalendar();
    sheet.hidden = false;
    document.body.classList.add("booking-m-sheet-open");
    window.__lenis?.stop?.();
    requestAnimationFrame(() => {
      sheet.dataset.open = "true";
      closeBtn?.focus({ preventScroll: true });
    });
  }

  function closeSheet() {
    if (sheet.hidden) return;
    sheet.dataset.open = "false";
    document.body.classList.remove("booking-m-sheet-open");
    window.__lenis?.start?.();
    sheetCloseTimer = setTimeout(() => {
      if (sheet.dataset.open === "false") {
        sheet.hidden = true;
        renderCalendar();
        if (lastFocused instanceof HTMLElement) {
          lastFocused.focus({ preventScroll: true });
        }
      }
    }, 220);
  }

  const onDayClick = (e) => {
    const btn = e.target.closest(".booking-m-day[data-available='true']");
    if (btn?.dataset.date) openSheet(btn.dataset.date);
  };

  const onSlotClick = (e) => {
    const btn = e.target.closest(".booking-m-slot[data-start]");
    if (!btn) return;
    selectedSlot = btn.dataset.start;
    if (chosenSlotEl) {
      chosenSlotEl.textContent = `${sheetDateTitle?.textContent || selectedDate} at ${btn.textContent}`;
    }
    if (formErr) {
      formErr.hidden = true;
      formErr.textContent = "";
    }
    showStep("form");
    nameInput?.focus({ preventScroll: true });
  };

  const onPrev = () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    loadMonthSlots();
  };

  const onNext = () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    loadMonthSlots();
  };

  const onDurationClick = (e) => {
    const next = Number(e.currentTarget.dataset.cbmDuration);
    if (!next || next === duration) return;
    duration = next;
    durationBtns.forEach((b) =>
      b.setAttribute("aria-pressed", String(Number(b.dataset.cbmDuration) === duration))
    );
    loadMonthSlots();
  };

  const onBack = () => {
    showStep("slots");
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape" && !sheet.hidden) closeSheet();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!formErr || !submitBtn) return;

    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";
    const notes = notesInput?.value.trim() || "";

    if (!name) {
      formErr.textContent = "Enter your name.";
      formErr.hidden = false;
      nameInput?.focus();
      return;
    }
    if (!EMAIL_RE.test(email)) {
      formErr.textContent = "Enter a valid email address.";
      formErr.hidden = false;
      emailInput?.focus();
      return;
    }

    formErr.hidden = true;
    submitBtn.disabled = true;
    const origText = submitBtn.textContent;
    submitBtn.textContent = "Booking...";

    try {
      const res = await fetch("/api/booking/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          start: selectedSlot,
          name,
          email,
          notes,
          duration,
          timeZone,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Booking failed. Pick another slot.");
      }

      if (doneSummary) {
        doneSummary.textContent = `${dateFmt.format(new Date(selectedSlot))} at ${timeFmt.format(new Date(selectedSlot))} (${duration} min, ${timeZone}). Confirmation sent to ${email}.`;
      }
      if (doneMeet) {
        if (data.meetingUrl) {
          doneMeet.href = data.meetingUrl;
          doneMeet.hidden = false;
        } else {
          doneMeet.hidden = true;
        }
      }
      form?.reset();
      showStep("done");
      loadMonthSlots();
    } catch (err) {
      formErr.textContent = err?.message || "Could not confirm booking.";
      formErr.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  };

  daysGrid?.addEventListener("click", onDayClick);
  slotsGrid?.addEventListener("click", onSlotClick);
  prevBtn?.addEventListener("click", onPrev);
  nextBtn?.addEventListener("click", onNext);
  durationBtns.forEach((b) => b.addEventListener("click", onDurationClick));
  backBtn?.addEventListener("click", onBack);
  closeBtn?.addEventListener("click", closeSheet);
  backdrop?.addEventListener("click", closeSheet);
  form?.addEventListener("submit", onSubmit);
  document.addEventListener("keydown", onKeyDown);

  loadMonthSlots();

  return () => {
    mq.removeEventListener("change", ensureDesktopEmbed);
    if (fetchController) fetchController.abort();
    clearTimeout(sheetCloseTimer);
    document.body.classList.remove("booking-m-sheet-open");
    daysGrid?.removeEventListener("click", onDayClick);
    slotsGrid?.removeEventListener("click", onSlotClick);
    prevBtn?.removeEventListener("click", onPrev);
    nextBtn?.removeEventListener("click", onNext);
    durationBtns.forEach((b) => b.removeEventListener("click", onDurationClick));
    backBtn?.removeEventListener("click", onBack);
    closeBtn?.removeEventListener("click", closeSheet);
    backdrop?.removeEventListener("click", closeSheet);
    form?.removeEventListener("submit", onSubmit);
    document.removeEventListener("keydown", onKeyDown);
  };
}
