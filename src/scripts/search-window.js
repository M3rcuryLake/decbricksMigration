const DEFAULT_PLACEHOLDER = "Ask a question or search projects & people";
const FOLLOWUP_PLACEHOLDER = "Ask a follow-up...";

export function initSearchWindow(root, options = {}) {
  const { onSubmit } = options;
  const field = root.querySelector(".search-field");
  const form = root.querySelector(".search-form");
  const input = root.querySelector(".search-input");
  const answerPane = root.querySelector(".search-answer-pane");
  const answerQuery = root.querySelector(".search-answer-query");
  const answerBody = root.querySelector(".search-answer-body");
  const resetBtn = root.querySelector(".search-reset-btn");
  const hero = root.closest(".hero-section");

  if (!field || !form || !input) return () => {};

  let activeController = null;

  const abortActive = () => {
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
    delete root.dataset.thinking;
    delete root.dataset.streaming;
  };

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
    const nearBottom =
      answerBody.scrollHeight - answerBody.scrollTop - answerBody.clientHeight < 48;
    answerBody.textContent = text;
    if (nearBottom) answerBody.scrollTop = answerBody.scrollHeight;
  };

  const activate = (query) => {
    syncMobileHeight();
    root.classList.add("is-chat-active");
    root.dataset.chatState = "active";
    hero?.classList.add("is-chat-active");
    answerPane?.setAttribute("aria-hidden", "false");
    if (answerQuery) answerQuery.textContent = query || "Decbricks";
    input.placeholder = FOLLOWUP_PLACEHOLDER;
    input.rows = 1;
    input.value = "";
  };

  const reset = () => {
    abortActive();
    root.classList.remove("is-chat-active");
    delete root.dataset.chatState;
    hero?.classList.remove("is-chat-active");
    answerPane?.setAttribute("aria-hidden", "true");
    if (answerQuery) answerQuery.textContent = "";
    setAnswer("");
    input.placeholder = DEFAULT_PLACEHOLDER;
    input.rows = 3;
    input.value = "";
    input.focus();
    root.dispatchEvent(new CustomEvent("search:reset", { bubbles: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const query = input.value.trim();
    abortActive();
    activate(query);

    const controller = new AbortController();
    activeController = controller;
    const { signal } = controller;

    if (typeof onSubmit !== "function") {
      const fallback = query
        ? `Answer for "${query}":\n\nConnect your AI backend via the search:submit event or onSubmit callback to stream answers on scope, the evidence pack and booking here.`
        : "Ask about scope, the evidence pack, the DPDP deadline, or a build timeline.";
      setAnswer(fallback);
    }

    root.dispatchEvent(
      new CustomEvent("search:submit", {
        bubbles: true,
        detail: { query, setAnswer, reset, signal },
      }),
    );

    if (typeof onSubmit === "function") {
      try {
        const result = await onSubmit(query, { setAnswer, reset, signal });
        if (!signal.aborted && typeof result === "string") setAnswer(result);
      } finally {
        if (activeController === controller) activeController = null;
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  };

  const handleResize = () => {
    if (root.classList.contains("is-chat-active")) syncMobileHeight();
  };

  form.addEventListener("submit", handleSubmit);
  input.addEventListener("keydown", handleKeyDown);
  resetBtn?.addEventListener("click", reset);
  window.addEventListener("resize", handleResize);

  return () => {
    abortActive();
    form.removeEventListener("submit", handleSubmit);
    input.removeEventListener("keydown", handleKeyDown);
    resetBtn?.removeEventListener("click", reset);
    window.removeEventListener("resize", handleResize);
  };
}
