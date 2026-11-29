export function installLinaPresence(getLanguage) {
  window.__lina ??= {
    say(pose, pt, en) {
      const panel = document.querySelector("dialog[open] [data-lina-presence]") ??
        document.querySelector(".content > [data-lina-presence]");
      if (!panel) return;
      const art = panel.querySelector("img");
      art.src = "./assets/lina-" + pose + ".webp";
      panel.hidden = false;
      panel.querySelector("p").textContent = getLanguage() === "en" ? en : pt;
    }
  };
}

export const linaPanel = '<div class="lina-panel" data-lina-presence hidden role="status"><img alt=""><div><b>Lina</b><p></p></div></div>';
