"use strict";

const page = document.body.dataset.page;
const header = document.querySelector(".site-header");
const sectionLinks = [...document.querySelectorAll("[data-section-link]")].map((link) => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
}));

if (page === "portfolio" && location.hash.startsWith("#repo-")) {
  const archive = new URL("./projects.html", location.href);
  archive.search = location.search;
  archive.hash = location.hash;
  location.replace(archive);
}

function updateCurrentSection() {
  const activationLine = header.getBoundingClientRect().bottom + 24;
  let activeSection;

  for (const entry of sectionLinks) {
    if (entry.section.getBoundingClientRect().top <= activationLine) {
      activeSection = entry;
    }
  }

  if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
    activeSection = sectionLinks[sectionLinks.length - 1];
  }

  for (const entry of sectionLinks) {
    if (entry === activeSection) entry.link.setAttribute("aria-current", "location");
    else entry.link.removeAttribute("aria-current");
  }
}

if (header) {
  function measureHeader() {
    const height = Math.ceil(header.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--sticky-header-size", `${height}px`);
    if (sectionLinks.length) updateCurrentSection();
  }

  measureHeader();
  if ("ResizeObserver" in window) {
    new ResizeObserver(measureHeader).observe(header);
  } else {
    window.addEventListener("resize", measureHeader);
  }
}

if (sectionLinks.length) {
  let scheduled = false;
  window.addEventListener("scroll", () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      updateCurrentSection();
    });
  }, { passive: true });
}

const copyButton = document.querySelector("#copy-email");
const copyFeedback = document.querySelector("#copy-feedback");
let feedbackTimeout;

async function copyEmail(address) {
  clearTimeout(feedbackTimeout);
  copyFeedback.textContent = "";
  let message;

  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    message = "Email copied.";
  } catch {
    message = "Copy unavailable. Select the address to copy it.";
  }

  copyFeedback.textContent = message;
  feedbackTimeout = setTimeout(() => { copyFeedback.textContent = ""; }, 4500);
}

if (copyButton) {
  copyButton.hidden = false;
  if ("commandForElement" in HTMLButtonElement.prototype) {
    document.addEventListener("command", (event) => {
      if (event.source === copyButton && event.command === "--copy-email") {
        copyEmail(event.target);
      }
    }, true);
  } else {
    copyButton.addEventListener("click", () => {
      copyEmail(document.getElementById(copyButton.getAttribute("commandfor")));
    });
  }
}

const resumePrint = document.querySelector("#print-resume");
if (resumePrint) {
  resumePrint.hidden = false;
  resumePrint.addEventListener("click", () => window.print());
}
