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
    function changeTheme() {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      updateButton();
      try {
        localStorage.setItem(key, root.dataset.theme);
      } catch {
        // The selected theme still applies during this visit.
      }
    }

    let transition;
    toggle.addEventListener("click", () => {
      if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        changeTheme();
        return;
      }
      if (transition) {
        transition.skipTransition();
        return;
      }
      const bounds = toggle.getBoundingClientRect();
      const x = bounds.left + bounds.width / 2;
      const y = bounds.top + bounds.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.style.setProperty("--theme-origin", x + "px " + y + "px");
      root.style.setProperty("--theme-radius", Math.ceil(radius) + "px");
      transition = document.startViewTransition(changeTheme);
      transition.finished.finally(() => { transition = null; });
    });
    updateButton();
    toggle.hidden = false;
  });
})();
