"use strict";

const search = document.querySelector("#repo-search");
const filters = [...document.querySelectorAll(".filter")];
const repoStatus = document.querySelector("#repo-status");
const emptyState = document.querySelector("#empty-state");

function normalize(value) {
  return value.toLocaleLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, " ").trim();
}

const projects = [...document.querySelectorAll(".repo")].map((project) => ({
  element: project,
  category: project.dataset.category,
  terms: normalize([
    project.dataset.repo,
    project.querySelector("summary").textContent,
    project.querySelector(".repo-content p").textContent,
    ...[...project.querySelectorAll(".stack li")].map((tag) => tag.textContent),
  ].join(" ")),
}));

let category = "all";

function filterProjects() {
  const tokens = normalize(search.value).split(" ").filter(Boolean);
  let count = 0;

  for (const project of projects) {
    const matchesCategory = category === "all" || category === project.category;
    const matchesSearch = tokens.every((token) => project.terms.includes(token));
    project.element.hidden = !(matchesCategory && matchesSearch);
    if (!project.element.hidden) count += 1;
  }

  repoStatus.textContent = count === projects.length
    ? `${count} public repositories`
    : `${count} of ${projects.length} public repositories`;
  emptyState.hidden = count > 0;
}

function setCategory(nextCategory) {
  category = nextCategory;
  for (const button of filters) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === category));
  }
  filterProjects();
}

function resetFilters() {
  search.value = "";
  setCategory("all");
}

function updateAnchor() {
  const target = document.getElementById(location.hash.slice(1));
  const section = target?.closest("main section");
  for (const link of document.querySelectorAll(".site-nav a")) {
    if (section && link.hash === `#${section.id}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }

  if (target?.classList.contains("repo")) {
    if (target.hidden) resetFilters();
    target.open = true;
    target.scrollIntoView();
  }
}

for (const button of filters) {
  button.addEventListener("click", () => setCategory(button.dataset.filter));
}
search.addEventListener("input", filterProjects);
document.querySelector("#reset-filters").addEventListener("click", () => {
  resetFilters();
  search.focus();
});

document.querySelector("#archive-controls").hidden = false;
const printButton = document.querySelector("#print-profile");
printButton.hidden = false;
printButton.addEventListener("click", () => window.print());
window.addEventListener("hashchange", updateAnchor);

filterProjects();
updateAnchor();
