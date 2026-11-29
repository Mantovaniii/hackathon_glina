import { simulate } from "./domain.js";

// Preserve links to panel screens shared before the landing page existed.
function forwardPanelLink() {
  const fragment = location.hash.slice(1);
  if (fragment && !document.getElementById(fragment)) {
    location.replace("./painel.html" + location.search + location.hash);
  }
}
forwardPanelLink();
window.addEventListener("hashchange", forwardPanelLink);

const menuButton = document.querySelector(".menu-toggle");
const menu = document.getElementById("landing-nav");

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
});

menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

const mobileMenu = window.matchMedia("(max-width: 760px)");
mobileMenu.addEventListener("change", closeMenu);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileMenu.matches && menuButton.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});
menuButton.hidden = false;

const quotes = document.querySelector("fieldset");
const shares = document.getElementById("shares");

function updateExample() {
  const quote = Number(quotes.querySelector("input:checked").value);
  shares.textContent = simulate(10200, quote).shares.toLocaleString("pt-BR");
}

quotes.addEventListener("change", updateExample);
updateExample();
