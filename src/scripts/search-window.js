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
    if (answerBody) answerBody.textContent = text;
  };

  const activate = (query) => {
    syncMobileHeight();
    root.classList.add("is-chat-active");
    root.dataset.chatState = "active";
    hero?.classList.add("is-chat-active");
    answerPane?.setAttribute("aria-hidden", "false");
    if (answerQuery) answerQuery.textContent = query || "Cal AI";
    input.placeholder = FOLLOWUP_PLACEHOLDER;
    input.rows = 1;
    input.value = "";
  };

  const reset = () => {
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const query = input.value.trim();
    activate(query);

    const fallback = query
      ? `Answer for "${query}":\n\nConnect your AI backend via the search:submit event or onSubmit callback to stream live scheduling answers, availability lookups, and booking links here.`
      : "Ask anything about scheduling, team availability, routing forms, or Cal.com workflows.";
    setAnswer(fallback);

    root.dispatchEvent(
      new CustomEvent("search:submit", {
        bubbles: true,
        detail: { query, setAnswer, reset },
      }),
    );

    if (typeof onSubmit === "function") {
      const result = await onSubmit(query, { setAnswer, reset });
      if (typeof result === "string") setAnswer(result);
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
    form.removeEventListener("submit", handleSubmit);
    input.removeEventListener("keydown", handleKeyDown);
    resetBtn?.removeEventListener("click", reset);
    window.removeEventListener("resize", handleResize);
  };
}
