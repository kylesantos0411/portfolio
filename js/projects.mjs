import {
  filterProjects,
  getProjectCategories,
  prepareProjects,
} from "./project-data.mjs";

const workPinWrap = document.getElementById("workPinWrap");
const ribbonStage = document.getElementById("ribbonStage");
const ribbonTrack = document.getElementById("ribbonTrack");
const ribbonSegments = document.getElementById("ribbonSegments");
const ribbonCounter = document.getElementById("ribbonCounter");
const ribbonPrev = document.getElementById("ribbonPrev");
const ribbonNext = document.getElementById("ribbonNext");

const archiveGrid = document.getElementById("projectsGrid");
const projectFilters = document.getElementById("projectFilters");
const projectSearch = document.getElementById("projectSearch");
const projectMeta = document.getElementById("projectMeta");
const projectsEmpty = document.getElementById("projectsEmpty");

const caseDialog = document.getElementById("caseDialog");
const caseDialogCrumb = document.getElementById("caseDialogCrumb");
const caseDialogBody = document.getElementById("caseDialogBody");
const caseDialogPrev = document.getElementById("caseDialogPrev");
const caseDialogNext = document.getElementById("caseDialogNext");
const caseDialogClose = document.getElementById("caseDialogClose");

let allProjects = [];
let activeCategory = "all";
let activeIndex = 0;
let modalIndex = 0;
let ignoreScrollUntil = 0;

const escapeMap = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#039;",
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => escapeMap[char]);
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function plateClassFor(project) {
  if (project.media.aspect === "portrait") {
    return "ribbon-card__plate-inner ribbon-card__plate-inner--portrait";
  }
  if (project.slug === "pegfuffins-order-system") {
    return "ribbon-card__plate-inner ribbon-card__plate-inner--device";
  }
  return "ribbon-card__plate-inner";
}

const ICON_ARROW_RIGHT =
  '<svg class="ico-arrow-r" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const ICON_ARROW_UR =
  '<svg class="ico-arrow-ur" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

function buildLogoHtml(project, size = "md") {
  if (!project.logo) return "";
  return `<span class="project-logo-chip project-logo-chip--${size}"><img src="${escapeHtml(project.logo)}" alt="${escapeHtml(project.name)} logo" loading="lazy" decoding="async"></span>`;
}

function buildLinksHtml(project) {
  const out = [];
  if (project.links.live) {
    out.push(
      `<a class="ghost-link" href="${escapeHtml(project.links.live)}" target="_blank" rel="noreferrer">Live site ${ICON_ARROW_UR}</a>`,
    );
  }
  if (project.links.github) {
    out.push(
      `<a class="ghost-link" href="${escapeHtml(project.links.github)}" target="_blank" rel="noreferrer">GitHub ${ICON_ARROW_UR}</a>`,
    );
  }
  if (project.links.notes) {
    out.push(
      `<a class="ghost-link" href="${escapeHtml(project.links.notes)}" target="_blank" rel="noreferrer">Paper ${ICON_ARROW_UR}</a>`,
    );
  }
  return out.join("");
}

// =========================================================================
// Scroll-Pinned + Interactive 3D Perspective Ribbon Carousel
// =========================================================================
function positionFor(index, current, total) {
  if (index === current) return "active";
  if (index === (current - 1 + total) % total) return "prev";
  if (index === (current + 1) % total) return "next";
  return "hidden";
}

function isDesktopPinned() {
  return Boolean(workPinWrap) && window.innerWidth > 980;
}

function scrollPinToIndex(index) {
  if (!isDesktopPinned() || allProjects.length <= 1) return;
  const wrapTop = workPinWrap.getBoundingClientRect().top + window.scrollY;
  const scrollable = Math.max(1, workPinWrap.offsetHeight - window.innerHeight);
  const ratio = index / (allProjects.length - 1);
  ignoreScrollUntil = Date.now() + 550;
  window.scrollTo({
    top: wrapTop + ratio * scrollable,
    behavior: "smooth",
  });
}

function setRibbonIndex(nextIndex, { syncScroll = false } = {}) {
  const total = allProjects.length;
  if (!total) return;
  const clamped = ((nextIndex % total) + total) % total;
  if (clamped !== activeIndex) {
    activeIndex = clamped;
    updateRibbonChrome();
  }
  if (syncScroll) {
    scrollPinToIndex(activeIndex);
  }
}

function renderRibbon() {
  if (!ribbonTrack || allProjects.length === 0) return;

  const total = allProjects.length;
  ribbonTrack.innerHTML = allProjects
    .map((project, index) => {
      const pos = positionFor(index, activeIndex, total);
      return `
        <article
          class="ribbon-card"
          data-ribbon-index="${index}"
          data-pos="${pos}"
          data-project-slug="${escapeHtml(project.slug)}"
        >
          <span class="tape tape--tl" aria-hidden="true"></span>
          <span class="tape tape--tr" aria-hidden="true"></span>

          <div class="ribbon-card__plate plate plate--clickable" data-lightbox data-gallery-slug="${escapeHtml(project.slug)}" data-gallery-idx="0">
            <div class="${plateClassFor(project)}">
              <img
                src="${escapeHtml(project.media.cover)}"
                alt="${escapeHtml(project.media.coverAlt)}"
                loading="${index < 3 ? "eager" : "lazy"}"
                decoding="async"
              >
            </div>
          </div>

          <div>
            <div class="ribbon-card__meta">
              <span class="index-pill tabular">${pad2(index + 1)} / ${pad2(total)}</span>
              <span>${escapeHtml(project.category)} · ${project.year}</span>
            </div>

            <div class="project-title-row">
              ${buildLogoHtml(project, "md")}
              <h3 class="ribbon-card__title">${escapeHtml(project.name)}</h3>
            </div>
            <p class="ribbon-card__summary">${escapeHtml(project.summary)}</p>

            <div class="ribbon-card__tags">
              ${project.tech
                .slice(0, 5)
                .map((tech) => `<span class="tool-pill">${escapeHtml(tech)}</span>`)
                .join("")}
            </div>

            <div class="ribbon-card__actions">
              <button
                type="button"
                class="stk-btn stk-btn--oxide stk-btn--sm"
                data-open-case="${escapeHtml(project.slug)}"
              >
                View project ${ICON_ARROW_RIGHT}
              </button>
              ${buildLinksHtml(project)}
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  ribbonTrack.querySelectorAll("[data-ribbon-index]").forEach((card) => {
    card.addEventListener("click", (event) => {
      const idx = Number(card.getAttribute("data-ribbon-index"));
      if (idx !== activeIndex) {
        event.preventDefault();
        event.stopPropagation();
        setRibbonIndex(idx, { syncScroll: true });
      }
    });
  });

  bindCaseTriggers(ribbonTrack);

  if (ribbonSegments) {
    ribbonSegments.innerHTML = allProjects
      .map(
        (project, idx) => `
          <button
            type="button"
            class="ribbon-seg ${idx === activeIndex ? "is-active" : ""}"
            data-seg-index="${idx}"
            aria-label="Show ${escapeHtml(project.name)}"
            aria-current="${idx === activeIndex ? "true" : "false"}"
          ></button>
        `,
      )
      .join("");
  }

  updateRibbonChrome();
}

if (ribbonSegments) {
  ribbonSegments.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-seg-index]");
    if (!btn) return;
    setRibbonIndex(Number(btn.getAttribute("data-seg-index")), { syncScroll: true });
  });
}

function updateRibbonChrome() {
  const total = allProjects.length;
  if (!total) return;

  if (ribbonTrack) {
    ribbonTrack.querySelectorAll("[data-ribbon-index]").forEach((card) => {
      const idx = Number(card.getAttribute("data-ribbon-index"));
      card.setAttribute("data-pos", positionFor(idx, activeIndex, total));
    });
  }

  if (ribbonCounter) {
    ribbonCounter.textContent = `${pad2(activeIndex + 1)} / ${pad2(total)}`;
  }

  if (ribbonSegments) {
    ribbonSegments.querySelectorAll("[data-seg-index]").forEach((btn) => {
      const idx = Number(btn.getAttribute("data-seg-index"));
      const isActive = idx === activeIndex;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-current", isActive ? "true" : "false");
    });
  }
}

// Scroll-Scrubbed Pinning Listener (desktop > 980px, cached geometry — zero layout reads on scroll)
if (workPinWrap) {
  let scrollTick = false;
  let pinTop = 0;
  let pinScrollable = 1;

  const updatePinMetrics = () => {
    const rect = workPinWrap.getBoundingClientRect();
    pinTop = rect.top + window.scrollY;
    pinScrollable = Math.max(1, workPinWrap.offsetHeight - window.innerHeight);
  };

  updatePinMetrics();
  if ("ResizeObserver" in window) {
    new ResizeObserver(updatePinMetrics).observe(workPinWrap);
  }
  window.addEventListener("resize", updatePinMetrics, { passive: true });

  const onPinScroll = () => {
    scrollTick = false;
    if (!isDesktopPinned() || allProjects.length <= 1) return;
    if (Date.now() < ignoreScrollUntil) return;

    const scrolledIntoPin = window.scrollY - pinTop;
    if (scrolledIntoPin >= 0 && scrolledIntoPin <= pinScrollable) {
      const progress = scrolledIntoPin / pinScrollable;
      const targetIndex = Math.round(progress * (allProjects.length - 1));
      if (targetIndex !== activeIndex) {
        activeIndex = targetIndex;
        updateRibbonChrome();
      }
    }
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTick) {
        scrollTick = true;
        requestAnimationFrame(onPinScroll);
      }
    },
    { passive: true },
  );
}

ribbonPrev?.addEventListener("click", () => setRibbonIndex(activeIndex - 1, { syncScroll: true }));
ribbonNext?.addEventListener("click", () => setRibbonIndex(activeIndex + 1, { syncScroll: true }));

// Horizontal swipe on ribbon stage
if (ribbonStage) {
  let swipeStartX = 0;
  let swipeActive = false;

  ribbonStage.addEventListener("pointerdown", (event) => {
    if (event.target.closest("a, button")) return;
    swipeActive = true;
    swipeStartX = event.clientX;
  });

  ribbonStage.addEventListener("pointerup", (event) => {
    if (!swipeActive) return;
    swipeActive = false;
    const dx = event.clientX - swipeStartX;
    if (Math.abs(dx) > 48) {
      setRibbonIndex(dx < 0 ? activeIndex + 1 : activeIndex - 1, { syncScroll: true });
    }
  });
}

// Keyboard Left/Right navigation for ribbon & modal
document.addEventListener("keydown", (event) => {
  if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) return;
  if (caseDialog?.open) {
    if (event.key === "ArrowLeft") renderCaseModal(modalIndex - 1);
    if (event.key === "ArrowRight") renderCaseModal(modalIndex + 1);
    return;
  }
  if (ribbonTrack) {
    const rect = ribbonTrack.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      if (event.key === "ArrowLeft") setRibbonIndex(activeIndex - 1, { syncScroll: true });
      if (event.key === "ArrowRight") setRibbonIndex(activeIndex + 1, { syncScroll: true });
    }
  }
});

// =========================================================================
// Projects Index Grid (projects.html)
// =========================================================================
function renderFilters(categories) {
  if (!projectFilters) return;

  projectFilters.innerHTML = categories
    .map((category) => {
      const active = category === activeCategory;
      const count =
        category === "all"
          ? allProjects.length
          : allProjects.filter((p) => p.category === category).length;
      const label = category === "all" ? `All (${count})` : `${category} (${count})`;

      return `
        <button
          type="button"
          class="filter-chip tabular ${active ? "is-active" : ""}"
          data-category="${escapeHtml(category)}"
          aria-pressed="${active ? "true" : "false"}"
        >
          ${escapeHtml(label)}
        </button>
      `;
    })
    .join("");

  projectFilters.querySelectorAll("[data-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.getAttribute("data-category") || "all";
      renderFilters(categories);
      renderArchive();
    });
  });
}

function renderArchive() {
  if (!archiveGrid) return;

  const query = projectSearch ? projectSearch.value : "";
  const filtered = filterProjects(allProjects, query, activeCategory);

  if (projectMeta) {
    projectMeta.textContent = `${filtered.length} of ${allProjects.length} projects shown`;
  }

  if (filtered.length === 0) {
    archiveGrid.innerHTML = "";
    if (projectsEmpty) projectsEmpty.hidden = false;
    return;
  }

  if (projectsEmpty) projectsEmpty.hidden = true;

  archiveGrid.innerHTML = filtered
    .map((project, index) => {
      return `
        <article class="archive-card" data-project-slug="${escapeHtml(project.slug)}">
          <span class="tape tape--top" aria-hidden="true"></span>
          <div class="plate plate--clickable" data-lightbox data-gallery-slug="${escapeHtml(project.slug)}" data-gallery-idx="0">
            <div class="${plateClassFor(project)}">
              <img
                src="${escapeHtml(project.media.cover)}"
                alt="${escapeHtml(project.media.coverAlt)}"
                loading="${index < 2 ? "eager" : "lazy"}"
                decoding="async"
              >
            </div>
          </div>

          <div class="ribbon-card__meta">
            <span class="index-pill tabular">${pad2(index + 1)} / ${pad2(filtered.length)}</span>
            <span>${escapeHtml(project.category)} · ${escapeHtml(project.status)}</span>
          </div>

          <div class="project-title-row">
            ${buildLogoHtml(project, "sm")}
            <h3 class="ribbon-card__title">${escapeHtml(project.name)}</h3>
          </div>
          <p class="ribbon-card__summary">${escapeHtml(project.summary)}</p>

          <div class="ribbon-card__tags">
            ${project.tech
              .slice(0, 5)
              .map((tech) => `<span class="tool-pill">${escapeHtml(tech)}</span>`)
              .join("")}
          </div>

          <div class="archive-card__footer">
            <div class="ribbon-card__actions">
              ${buildLinksHtml(project)}
            </div>
            <button
              type="button"
              class="stk-btn stk-btn--oxide stk-btn--sm"
              data-open-case="${escapeHtml(project.slug)}"
            >
              Case study ${ICON_ARROW_RIGHT}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  bindCaseTriggers(archiveGrid);
}

if (projectSearch) {
  let searchTimer = 0;
  projectSearch.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(renderArchive, 150);
  });
}

// =========================================================================
// Case Study Graph-Paper Modal (<dialog>)
// =========================================================================
function detailBox(label, value, full = false) {
  if (!value || (Array.isArray(value) && value.length === 0)) return "";
  const inner = Array.isArray(value)
    ? `<ul>${value.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
    : `<p>${escapeHtml(value)}</p>`;

  return `
    <div class="case-box ${full ? "case-box--full" : ""}">
      <h4>${escapeHtml(label)}</h4>
      ${inner}
    </div>
  `;
}

function renderCaseModal(index) {
  if (!caseDialog || !caseDialogBody || !allProjects.length) return;
  const total = allProjects.length;
  modalIndex = ((index % total) + total) % total;
  const project = allProjects[modalIndex];

  if (caseDialogCrumb) {
    caseDialogCrumb.textContent = `WORK / ${pad2(modalIndex + 1)} OF ${pad2(total)} · ${project.category.toUpperCase()}`;
  }

  const actions = [];
  if (project.links.live) {
    actions.push(
      `<a class="stk-btn stk-btn--oxide stk-btn--sm" href="${escapeHtml(project.links.live)}" target="_blank" rel="noreferrer">Open live site ${ICON_ARROW_UR}</a>`,
    );
  }
  if (project.links.github) {
    actions.push(
      `<a class="stk-btn stk-btn--slab stk-btn--sm" href="${escapeHtml(project.links.github)}" target="_blank" rel="noreferrer">GitHub repo ${ICON_ARROW_UR}</a>`,
    );
  }
  if (project.links.notes) {
    actions.push(
      `<a class="stk-btn stk-btn--slab stk-btn--sm" href="${escapeHtml(project.links.notes)}" target="_blank" rel="noreferrer">Research paper ${ICON_ARROW_UR}</a>`,
    );
  }

  const galleryHtml = project.media.gallery
    .map(
      (item, gIdx) => `
        <div class="plate plate--clickable" data-lightbox data-gallery-slug="${escapeHtml(project.slug)}" data-gallery-idx="${gIdx}">
          <div class="${plateClassFor(project)}">
            <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" loading="lazy" decoding="async">
          </div>
        </div>
      `,
    )
    .join("");

  caseDialogBody.innerHTML = `
    <div class="case-dialog__top">
      <div>
        <div class="project-title-row project-title-row--lg">
          ${buildLogoHtml(project, "lg")}
          <h2 class="case-dialog__title">${escapeHtml(project.name)}</h2>
        </div>
        <p class="ribbon-card__summary">${escapeHtml(project.summary)}</p>
        <div class="ribbon-card__tags">
          ${project.tech.map((t) => `<span class="tool-pill">${escapeHtml(t)}</span>`).join("")}
        </div>
        ${actions.length ? `<div class="ribbon-card__actions">${actions.join("")}</div>` : ""}
      </div>

      <div class="case-dialog__gallery">
        ${galleryHtml}
      </div>
    </div>

    <div class="case-details-grid">
      ${detailBox("Role & Ownership", project.role, true)}
      ${detailBox("Problem", project.details.problem)}
      ${detailBox("Solution", project.details.solution)}
      ${detailBox("System Architecture", project.details.architecture, true)}
      ${detailBox("Hardware", project.details.hardware)}
      ${detailBox("Software & Stack", project.details.software)}
      ${detailBox("Measured Results", project.details.results)}
      ${detailBox("Challenges & Fixes", project.details.challenges)}
    </div>
  `;

  if (typeof caseDialog.showModal === "function") {
    if (!caseDialog.open) caseDialog.showModal();
  } else {
    caseDialog.setAttribute("open", "");
  }
}

function openCaseBySlug(slug) {
  const idx = allProjects.findIndex((p) => p.slug === slug);
  if (idx >= 0) renderCaseModal(idx);
}

function bindCaseTriggers(root) {
  root.querySelectorAll("[data-open-case]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openCaseBySlug(btn.getAttribute("data-open-case"));
    });
  });
}

// Open full project gallery inside multi-slide Lightbox when clicking any project plate
document.addEventListener("click", (event) => {
  const plate = event.target.closest("[data-gallery-slug]");
  if (!plate || typeof window.ksOpenLightbox !== "function") return;
  const slug = plate.getAttribute("data-gallery-slug");
  const startIdx = Number(plate.getAttribute("data-gallery-idx")) || 0;
  const project = allProjects.find((p) => p.slug === slug);
  if (!project) return;
  const items = project.media.gallery.length
    ? project.media.gallery
    : [{ src: project.media.cover, alt: project.media.coverAlt }];
  window.ksOpenLightbox(items, startIdx);
});

caseDialogPrev?.addEventListener("click", () => renderCaseModal(modalIndex - 1));
caseDialogNext?.addEventListener("click", () => renderCaseModal(modalIndex + 1));
caseDialogClose?.addEventListener("click", () => caseDialog.close());
caseDialog?.addEventListener("click", (event) => {
  if (event.target === caseDialog) caseDialog.close();
});

async function init() {
  if (!ribbonTrack && !archiveGrid) return;

  try {
    const response = await fetch("data/projects.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    allProjects = prepareProjects(payload.projects || []);

    if (ribbonTrack) renderRibbon();
    if (archiveGrid) {
      renderFilters(getProjectCategories(allProjects));
      renderArchive();
    }

    bindCaseTriggers(document);

    const slug = new URLSearchParams(window.location.search).get("project");
    if (slug) openCaseBySlug(slug);
  } catch (error) {
    console.error("Failed to load projects", error);
    if (projectMeta) projectMeta.textContent = "Unable to load project data.";
  }
}

init();
