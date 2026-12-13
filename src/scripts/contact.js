import { initReflectiveCards } from "./reflective-card.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function initContactCard(root) {
  const card = root.querySelector("[data-contact-card]");
  const status = root.querySelector("[data-contact-card-status]");
  const live = root.querySelector("[data-contact-card-live]");
  if (!card) return () => {};

  let timer = null;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("hello@decbricks.com");
      if (status) status.textContent = "Copied";
      if (live) live.textContent = "Copied hello@decbricks.com to clipboard";
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (status) status.textContent = "Direct";
        if (live) live.textContent = "";
      }, 1800);
    } catch {
      if (live) live.textContent = "Copy unavailable";
    }
  };

  const onKeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      copyEmail();
    }
  };

  card.addEventListener("click", copyEmail);
  card.addEventListener("keydown", onKeydown);

  return () => {
    clearTimeout(timer);
    card.removeEventListener("click", copyEmail);
    card.removeEventListener("keydown", onKeydown);
  };
}

function validateField(fieldWrap) {
  const input = fieldWrap.querySelector("input, textarea");
  const errorEl = fieldWrap.querySelector("[data-field-error]");
  if (!input || !errorEl) return true;

  const val = input.value.trim();
  let msg = "";
  if (input.required && !val) {
    msg = "This field is required.";
  } else if (input.type === "email" && val && !EMAIL_RE.test(val)) {
    msg = "Enter a valid email address.";
  }

  const invalid = Boolean(msg);
  fieldWrap.dataset.invalid = invalid ? "true" : "false";
  input.setAttribute("aria-invalid", invalid ? "true" : "false");
  errorEl.textContent = msg;
  return !invalid;
}

function initForm(root) {
  const form = root.querySelector("[data-contact-form]");
  if (!form) return () => {};

  const fields = [...form.querySelectorAll("[data-field]")];
  const guestToggle = form.querySelector("[data-add-guests]");
  const guestRow = form.querySelector("[data-guests-field]");
  const resetBtn = form.querySelector("[data-contact-reset]");
  const statusEl = form.querySelector("[data-contact-status]");

  const onGuestToggle = () => {
    if (!guestRow || !guestToggle) return;
    const isHidden = guestRow.hidden;
    guestRow.hidden = !isHidden;
    guestToggle.setAttribute("aria-expanded", String(isHidden));
    if (isHidden) guestRow.querySelector("input")?.focus();
  };

  const onBlur = (e) => {
    const wrap = e.target.closest("[data-field]");
    if (wrap) validateField(wrap);
  };

  const onInput = (e) => {
    const wrap = e.target.closest("[data-field]");
    if (wrap?.dataset.invalid === "true") validateField(wrap);
  };

  const onReset = () => {
    form.reset();
    fields.forEach((f) => {
      delete f.dataset.invalid;
      f.querySelector("input, textarea")?.setAttribute("aria-invalid", "false");
    });
    if (guestRow) guestRow.hidden = true;
    guestToggle?.setAttribute("aria-expanded", "false");
    if (statusEl) {
      statusEl.hidden = true;
      statusEl.textContent = "";
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const valid = fields.map(validateField).every(Boolean);
    if (!valid) {
      form.querySelector('[data-field][data-invalid="true"] input')?.focus();
      return;
    }

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const topic = String(data.get("title") || "").trim() || "Project inquiry";
    const notes = String(data.get("notes") || "").trim();
    const guests = String(data.get("guests") || "").trim();

    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      guests ? `Collaborators: ${guests}` : "",
      "",
      notes || "Looking to discuss scope and availability.",
    ].filter((line, i, arr) => line !== "" || (i > 0 && arr[i - 1] !== ""));

    const mailto = `mailto:hello@decbricks.com?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
    window.location.href = mailto;

    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = `Draft ready for ${name} (${email}). If your mail client did not open, send directly to hello@decbricks.com.`;
    }
  };

  guestToggle?.addEventListener("click", onGuestToggle);
  resetBtn?.addEventListener("click", onReset);
  form.addEventListener("blur", onBlur, true);
  form.addEventListener("input", onInput);
  form.addEventListener("submit", onSubmit);

  return () => {
    guestToggle?.removeEventListener("click", onGuestToggle);
    resetBtn?.removeEventListener("click", onReset);
    form.removeEventListener("blur", onBlur, true);
    form.removeEventListener("input", onInput);
    form.removeEventListener("submit", onSubmit);
  };
}

export function initContact(section) {
  if (!section) return () => {};

  const stopReflective = initReflectiveCards(section);
  const stopCard = initContactCard(section);
  const stopForm = initForm(section);

  let observer = null;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          section.setAttribute("data-in", "true");
          observer?.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    observer.observe(section);
  } else {
    section.setAttribute("data-in", "true");
  }

  return () => {
    stopReflective();
    stopCard();
    stopForm();
    observer?.disconnect();
  };
}
