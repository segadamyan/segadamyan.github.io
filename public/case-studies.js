"use strict";

for (const map of document.querySelectorAll("[data-architecture]")) {
  const stages = [...map.querySelectorAll(".architecture-node")].map((link) => ({
    link,
    detail: document.getElementById(link.hash.slice(1)),
  }));
  if (!stages.length || stages.some(({ detail }) => !detail || !map.contains(detail))) continue;

  const details = map.querySelector(".architecture-details");
  function showStage(selected) {
    for (const stage of stages) {
      stage.detail.hidden = stage !== selected;
      if (stage === selected) stage.link.setAttribute("aria-current", "true");
      else stage.link.removeAttribute("aria-current");
    }
  }

  function restoreStage() {
    showStage(stages.find(({ link }) => link.hash === location.hash) ?? stages[0]);
  }

  restoreStage();
  details.setAttribute("aria-live", "polite");
  details.setAttribute("aria-atomic", "true");

  for (const stage of stages) {
    stage.link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      if (stage.link.hash !== location.hash) history.pushState(null, "", stage.link.hash);
      showStage(stage);
      if (event.detail > 0 && stage.detail.getBoundingClientRect().bottom > window.innerHeight) {
        stage.detail.scrollIntoView({ block: "nearest" });
      }
    });
  }

  window.addEventListener("popstate", restoreStage);
  window.addEventListener("hashchange", restoreStage);
}
