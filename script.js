"use strict";

const select = (selector, root = document) => root.querySelector(selector);
const projects = [...document.querySelectorAll(".project")];
const email = select("#email").textContent;
select("#year").textContent = new Date().getFullYear();

// Without JS the navigation stays visible and each project is a native disclosure.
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

const filters = select(".filters");
filters.hidden = false;
filters.addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  for (const item of filters.children) item.setAttribute("aria-pressed", String(item === button));
  const kind = button.dataset.filter;
  for (const project of projects) {
    project.hidden = kind !== "all" && project.dataset.kind !== kind;
  }
  const count = projects.filter(project => !project.hidden).length;
  select("#result-count").textContent = `Showing ${count} projects`;
});

const modal = select("#project-dialog");
const content = select(".project-content");
const terminal = select("#terminal");
if (typeof modal.showModal === "function") {
  for (const project of projects) {
    const summary = select("summary", project);
    summary.setAttribute("aria-haspopup", "dialog");
    summary.addEventListener("click", event => {
      event.preventDefault();
      content.className = "project-content " + project.classList[1];
      const info = select(".info", project).cloneNode(true);
      select("#project-title").textContent = select("strong", info).textContent;
      select("strong", info).remove();
      const notes = select(".notes", project).cloneNode(true);
      content.replaceChildren(select(".cover", project).cloneNode(true), info, notes);
      const pad = select(".sketch", notes);
      if (pad) initSketch(pad);
      const simulation = select(".route-test", notes);
      if (simulation) initRouteTest(simulation);
      modal.showModal();
      modal.scrollTop = 0;
    });
  }
  modal.addEventListener("close", () => content.replaceChildren());

  for (const dialog of [modal, terminal]) {
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      const outside = event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom;
      if (outside) dialog.close();
    });
  }
  for (const launch of document.querySelectorAll(".terminal-launch, .open-shell")) {
    launch.hidden = false;
    launch.addEventListener("click", () => terminal.showModal());
  }
}

function initRouteTest(simulation) {
  const toggle = select("input", simulation);
  const status = select("[role=status]", simulation);
  function showRoute() {
    status.textContent = toggle.checked
      ? "Success. B sends its reply through the peering connection to A’s private address."
      : "Timeout. The request reaches B, but B has no route back to A’s network.";
  }
  simulation.hidden = false;
  toggle.addEventListener("change", showRoute);
  showRoute();
}

function initSketch(pad) {
  const canvas = select("canvas", pad);
  const ctx = canvas.getContext("2d");
  const ink = select("input", pad);
  if (!ctx) return;
  pad.hidden = false;
  ctx.lineWidth = 9;
  ctx.lineJoin = ctx.lineCap = "round";
  let pointer;
  function draw(event) {
    if (pointer !== event.pointerId) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  }
  canvas.addEventListener("pointerdown", event => {
    if (pointer !== undefined || event.button !== 0) return;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    ctx.strokeStyle = ink.value;
    ctx.beginPath();
    draw(event);
    draw(event); // A tap draws a dot.
  });
  canvas.addEventListener("pointermove", draw);
  canvas.addEventListener("lostpointercapture", () => { pointer = undefined; });
  select("button", pad).addEventListener("click", () => ctx.clearRect(0, 0, canvas.width, canvas.height));
}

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

// The terminal only displays portfolio content. Never evaluate input or send it to a server.
const command = select("#command");
const log = select("#history");
const responses = new Map([
  ["help", "whoami, projects, skills, contact, cat, clear, exit"],
  ["whoami", "Jesse Flynn · " + select(".role").textContent + "\nAustin, TX · Texas State University"],
  ["projects", projects.map(project => select("strong", project).textContent).join("\n")],
  ["skills", [...document.querySelectorAll(".stack dd")].map(row => row.textContent).join("\n")],
  ["contact", email + "\ngithub.com/jeaflynn · linkedin.com/in/jessefly"],
  ["cat", " /ᐠ｡ꞈ｡ᐟ\\   zzz…\nThe server is up. The cat is asleep."],
]);

function run(input) {
  const key = input.trim().toLowerCase();
  command.value = "";
  if (key === "exit") return terminal.close();
  if (key === "clear") log.replaceChildren();
  else if (key) {
    const entry = document.createElement("p");
    const label = document.createElement("b");
    label.textContent = "$ " + input.trim();
    entry.append(label, "\n", responses.get(key) ?? "Unknown command. Type help for options.");
    log.append(entry);
    if (log.childElementCount > 30) log.firstElementChild.remove();
  }
  command.focus({ preventScroll: true });
  terminal.scrollTop = terminal.scrollHeight;
}

select("#prompt-form").addEventListener("submit", event => {
  event.preventDefault();
  run(command.value);
});
select(".commands").addEventListener("click", event => {
  if (event.target.matches("button")) run(event.target.textContent);
});
terminal.addEventListener("close", () => {
  command.value = "";
  log.replaceChildren();
});
