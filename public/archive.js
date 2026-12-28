"use strict";

(() => {
  const search = document.querySelector("#repo-search");
  const filters = new Map(
    [...document.querySelectorAll(".filter")].map((button) => [button.dataset.filter, button]),
  );
  const repoStatus = document.querySelector("#repo-status");
  const emptyState = document.querySelector("#empty-state");
  const emptyMessage = document.querySelector("#empty-message");
  const clearQuery = document.querySelector("#clear-query");
  const clearCategory = document.querySelector("#clear-category");
  const reset = document.querySelector("#reset-filters");

  function searchTokens(value) {
    return value.normalize("NFC").toLocaleLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+#]*/gu) || [];
  }

  const projects = new Map(
    [...document.querySelectorAll(".repo")].map((element) => [
      element.id,
      {
        element,
        category: element.dataset.category,
        terms: searchTokens([
          element.dataset.repo,
          element.querySelector("summary").textContent,
          element.querySelector(".repo-content p").textContent,
          ...[...element.querySelectorAll(".stack li")].map((tag) => tag.textContent),
        ].join(" ")).join(" "),
      },
    ]),
  );

  let category = "all";
  let appliedUrl;

  function linkedProject() {
    return projects.get(location.hash.slice(1));
  }

  function renderResults() {
    const hasQuery = search.value.trim() !== "";
    const hasCategory = category !== "all";
    const tokens = searchTokens(search.value);
    const unsupportedQuery = hasQuery && tokens.length === 0;
    let count = 0;

    for (const project of projects.values()) {
      const matchesCategory = !hasCategory || category === project.category;
      const matchesQuery = !unsupportedQuery && tokens.every((token) => project.terms.includes(token));
      project.element.hidden = !(matchesCategory && matchesQuery);
      if (!project.element.hidden) count += 1;
    }

    for (const [value, button] of filters) {
      button.setAttribute("aria-pressed", String(value === category));
    }
    if (unsupportedQuery) {
      search.setAttribute("aria-invalid", "true");
      search.setAttribute("aria-describedby", "empty-message");
    } else {
      search.removeAttribute("aria-invalid");
      search.removeAttribute("aria-describedby");
    }
    emptyState.hidden = count > 0;
    repoStatus.textContent = count === projects.size
      ? `${count} public repositories`
      : `${count} of ${projects.size} public repositories`;

    if (count === 0) {
      if (unsupportedQuery) {
        emptyMessage.textContent = "Enter a project name or technology, such as Python or C++.";
      } else if (hasCategory) {
        emptyMessage.textContent = "No projects in this category match your search.";
      } else {
        emptyMessage.textContent = "No projects match your search.";
      }
      clearQuery.hidden = !hasQuery;
      clearCategory.hidden = !hasCategory || unsupportedQuery;
      reset.hidden = !(hasQuery && hasCategory);
    }
  }

  function updateUrl(method) {
    const url = new URL(location.href);
    if (category === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", category);

    const query = search.value.trim();
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");

    if (linkedProject()?.element.hidden) url.hash = "";
    if (url.href !== location.href) history[method](history.state, "", url);
    appliedUrl = location.href;
  }

  function restoreUrl() {
    if (location.href === appliedUrl) return;
    const params = new URLSearchParams(location.search);
    const requestedCategory = params.get("category");
    category = filters.has(requestedCategory) ? requestedCategory : "all";
    search.value = params.get("q") || "";
    renderResults();

    const project = linkedProject();
    if (project?.element.hidden) {
      category = "all";
      search.value = "";
      renderResults();
      updateUrl("replaceState");
    }
    if (project) {
      project.element.open = true;
      project.element.querySelector("summary").focus({preventScroll: true});
      project.element.scrollIntoView({block: "start"});
    }
    appliedUrl = location.href;
  }

  for (const [value, button] of filters) {
    button.addEventListener("click", () => {
      category = value;
      renderResults();
      updateUrl("pushState");
    });
  }
  search.addEventListener("input", () => {
    renderResults();
    updateUrl("replaceState");
  });
  clearQuery.addEventListener("click", () => {
    search.value = "";
    renderResults();
    updateUrl("pushState");
    search.focus();
  });
  clearCategory.addEventListener("click", () => {
    category = "all";
    renderResults();
    updateUrl("pushState");
    filters.get("all").focus();
  });
  reset.addEventListener("click", () => {
    category = "all";
    search.value = "";
    renderResults();
    updateUrl("pushState");
    search.focus();
  });

  document.querySelector("#archive-controls").hidden = false;
  window.addEventListener("popstate", restoreUrl);
  window.addEventListener("hashchange", restoreUrl);
  restoreUrl();
})();
