"use strict";

const select = (selector, root = document) => root.querySelector(selector);
const email = select("#email").textContent;
select("#year").textContent = new Date().getFullYear();

// Without JavaScript, keep the full set of navigation links visible.
const header = select(".site-header");
const nav = select("#nav");
const menu = select(".menu-toggle");
const compact = matchMedia("(max-width: 47rem)");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  select("use", menu).setAttribute("href", open ? "#close" : "#menu");
}

function layoutMenu() {
  menu.hidden = !compact.matches;
  const actions = select(".header-actions");
  // Keep keyboard order consistent with the visual order.
  if (compact.matches) actions.after(nav);
  else actions.before(nav);
  setMenu(false);
}

layoutMenu();
compact.addEventListener("change", layoutMenu);

// Reserve the actual sticky header height, including wrapping and text zoom.
if ("ResizeObserver" in window) {
  const headerSize = new ResizeObserver(() => {
    document.documentElement.style.setProperty("--header-height", `${header.offsetHeight}px`);
  });
  headerSize.observe(header);
}

menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
header.addEventListener("focusout", event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
header.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

const links = [...nav.querySelectorAll("a")];
const sections = [...links.map(link => select(link.hash)), select("#contact")];
let activeLink;
function updateNavigation() {
  const index = sections.findLastIndex(section => section.getBoundingClientRect().top < innerHeight * .34);
  const atBottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const next = atBottom ? undefined : links[index];
  if (next === activeLink) return;
  activeLink?.removeAttribute("aria-current");
  next?.setAttribute("aria-current", "location");
  activeLink = next;
}
updateNavigation();
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);

const copyButton = select("#copy-email");
const copyStatus = select("#copy-status");
let copyTimer;
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      copyStatus.textContent = "Email copied";
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(select("#email"));
      copyStatus.textContent = "Email selected. Copy to clipboard.";
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { copyStatus.textContent = ""; }, 2800);
  });
}
// Use the SVG's own bar heights as input. Only animate neighboring swaps.
function sortBars(cover) {
  const bars = [...cover.querySelectorAll("rect")];
  const positions = bars.map(bar => Number(bar.getAttribute("x")));
  const order = bars.map((_, index) => index);
  const height = index => Number(bars[index].getAttribute("height"));
  const frames = bars.map(() => [{ transform: "translateX(0)" }]);

  for (let end = bars.length - 1; end > 0; end--) {
    for (let j = 0; j < end; j++) {
      if (height(order[j]) <= height(order[j + 1])) continue;
      [order[j], order[j + 1]] = [order[j + 1], order[j]];
      order.forEach((index, slot) => {
        frames[index].push({ transform: `translateX(${positions[slot] - positions[index]}px)` });
      });
    }
  }
  bars.forEach((bar, index) => {
    bar.style.transform = frames[index].at(-1).transform;
    bar.animate(frames[index], 3400);
  });
}

function playCover(cover) {
  if (cover.getAnimations({ subtree: true }).some(animation => animation.playState === "running")) return;
  if (cover.classList.contains("paint")) {
    const strokes = select(".lettering g", cover);
    let delay = 0;
    [...strokes.children].forEach((path, i) => {
      const duration = [720, 280, 1150, 320][i];
      path.animate({ strokeDasharray: ["1 1", "1 1"], strokeDashoffset: [1, 0] },
        { duration, delay, fill: "backwards", easing: "ease-in-out" });
      delay += duration - 30;
    });
  } else if (cover.classList.contains("felt")) {
    select(".scan", cover).animate([
      { transform: "translateY(0)", opacity: 0 },
      { opacity: 1, offset: .08 },
      { transform: "translateY(180px)", opacity: 1, offset: .8 },
      { transform: "translateY(180px)", opacity: 0 }
    ], 1550);
    select(".brackets", cover).animate({ opacity: [.15, 1] }, { delay: 1000, fill: "backwards", duration: 400 });
  } else if (cover.classList.contains("sorting")) {
    sortBars(cover);
  } else if (cover.classList.contains("qr")) {
    select("img", cover).animate({ clipPath: ["inset(0 0 100% 0)", "inset(0 0 0 0)"] },
      { duration: 1250, easing: "steps(33)" });
  }
}

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
if ("IntersectionObserver" in window && Element.prototype.animate && Element.prototype.getAnimations) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio < .55) continue;
      observer.unobserve(entry.target);
      if (!reducedMotion.matches) playCover(entry.target);
    }
  }, { threshold: .55 });
  for (const cover of document.querySelectorAll(".cover")) {
    observer.observe(cover);
    cover.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && !reducedMotion.matches) playCover(cover);
    });
  }
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      document.querySelectorAll(".cover").forEach(cover => {
        cover.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
      });
    }
  });
}
