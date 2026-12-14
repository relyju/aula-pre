(() => {
  const key = "aula-pre-theme";
  const root = document.documentElement;
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {
    // Browsers can restrict storage in private or embedded sessions.
  }
  root.dataset.theme = saved === "dark" ? "dark" : "light";

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("theme-toggle");
    function updateButton() {
      const dark = root.dataset.theme === "dark";
      toggle.setAttribute("aria-pressed", String(dark));
      toggle.title = dark ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
    }
    toggle.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      updateButton();
      try {
        localStorage.setItem(key, root.dataset.theme);
      } catch {
        // The selected theme still applies during this visit.
      }
    });
    updateButton();
    toggle.hidden = false;
  });
})();
