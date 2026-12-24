const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  const ndaRadio = form.querySelector("[data-nda-radio]");
  const resetBtn = form.querySelector("[data-contact-reset]");
  const statusEl = form.querySelector("[data-contact-status]");

  let ndaWasChecked = false;
  const onNdaPointerDown = () => {
    ndaWasChecked = Boolean(ndaRadio?.checked);
  };
  const onNdaClick = () => {
    if (ndaRadio && ndaWasChecked) {
      ndaRadio.checked = false;
      ndaWasChecked = false;
    }
  };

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

  const submitBtn = form.querySelector('button[type="submit"]');
  const defaultSubmitText = submitBtn?.textContent?.trim() || "Confirm";
  let submitting = false;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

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
    const ndaFirst = data.get("ndaFirst") === "yes";
    const gotcha = String(data.get("_gotcha") || "").trim();

    submitting = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    if (statusEl) {
      statusEl.hidden = true;
      statusEl.textContent = "";
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          title: topic,
          notes,
          guests,
          ndaFirst,
          _gotcha: gotcha,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || "Unable to send inquiry right now. Email hello@decbricks.com.");
      }

      form.reset();
      fields.forEach((f) => {
        delete f.dataset.invalid;
        f.querySelector("input, textarea")?.setAttribute("aria-invalid", "false");
      });
      if (guestRow) guestRow.hidden = true;
      guestToggle?.setAttribute("aria-expanded", "false");
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = `Inquiry received for ${name} (${email}). We will follow up shortly.`;
      }
    } catch (err) {
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent =
          err instanceof Error
            ? err.message
            : "Unable to send inquiry right now. Email hello@decbricks.com.";
      }
    } finally {
      submitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultSubmitText;
      }
    }
  };

  guestToggle?.addEventListener("click", onGuestToggle);
  ndaRadio?.addEventListener("pointerdown", onNdaPointerDown);
  ndaRadio?.addEventListener("click", onNdaClick);
  resetBtn?.addEventListener("click", onReset);
  form.addEventListener("blur", onBlur, true);
  form.addEventListener("input", onInput);
  form.addEventListener("submit", onSubmit);

  return () => {
    guestToggle?.removeEventListener("click", onGuestToggle);
    ndaRadio?.removeEventListener("pointerdown", onNdaPointerDown);
    ndaRadio?.removeEventListener("click", onNdaClick);
    resetBtn?.removeEventListener("click", onReset);
    form.removeEventListener("blur", onBlur, true);
    form.removeEventListener("input", onInput);
    form.removeEventListener("submit", onSubmit);
  };
}

export function initContact(section) {
  if (!section) return () => {};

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
    stopForm();
    observer?.disconnect();
  };
}
