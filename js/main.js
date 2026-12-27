(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 0. Interactive Cutout Intro Preloader (#loader) with PEEL ME Corner
  const loader = document.getElementById("loader");
  const loaderProgress = document.getElementById("loaderProgress");
  const skipLoaderBtn = document.getElementById("skipLoaderBtn");
  const peelCornerBtn = document.getElementById("peelCornerBtn");
  const replayIntroBtn = document.getElementById("replayIntroBtn");

  if (loader) {
    let loaderActive = false;
    let progressRaf = 0;

    const runCounter = () => {
      if (!loaderProgress) return;
      if (progressRaf) cancelAnimationFrame(progressRaf);
      const start = performance.now();
      const duration = 680;
      const tick = (now) => {
        const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
        loaderProgress.textContent = String(pct).padStart(3, "0");
        if (pct < 100) {
          progressRaf = requestAnimationFrame(tick);
        }
      };
      progressRaf = requestAnimationFrame(tick);
    };

    const peelDismiss = () => {
      if (!loaderActive) return;
      loaderActive = false;
      if (progressRaf) cancelAnimationFrame(progressRaf);
      loader.classList.add("is-peeling");
      window.setTimeout(() => {
        loader.classList.add("is-done");
        loader.setAttribute("aria-hidden", "true");
      }, 540);
    };

    const openLoader = () => {
      loaderActive = true;
      loader.classList.remove("is-done", "is-peeling");
      loader.removeAttribute("aria-hidden");
      if (loaderProgress) loaderProgress.textContent = "000";
      runCounter();
    };

    if (reducedMotion) {
      loader.classList.add("is-done");
      loader.setAttribute("aria-hidden", "true");
    } else {
      openLoader();
    }

    skipLoaderBtn?.addEventListener("click", peelDismiss);
    peelCornerBtn?.addEventListener("click", peelDismiss);

    // Support dragging the PEEL ME corner upward-left to peel the cover away
    if (peelCornerBtn) {
      let dragStart = null;
      peelCornerBtn.addEventListener("pointerdown", (event) => {
        dragStart = { x: event.clientX, y: event.clientY };
        peelCornerBtn.setPointerCapture(event.pointerId);
      });
      peelCornerBtn.addEventListener("pointermove", (event) => {
        if (!dragStart) return;
        const dx = dragStart.x - event.clientX;
        const dy = dragStart.y - event.clientY;
        if (dx > 28 || dy > 28) {
          dragStart = null;
          peelDismiss();
        }
      });
      peelCornerBtn.addEventListener("pointerup", () => {
        dragStart = null;
      });
    }

    document.addEventListener("keydown", (event) => {
      if (!loaderActive) return;
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        peelDismiss();
      }
    });

    replayIntroBtn?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      openLoader();
    });
  }

  // 1. Right-Edge Custom Scrollbar Rail (cached dimensions, zero layout reads during scroll)
  const railThumb = document.getElementById("scrollRailThumb");
  if (railThumb) {
    let ticking = false;
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let trackHeight = Math.max(60, window.innerHeight - 68 - 54);

    const updateRailMetrics = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      trackHeight = Math.max(60, window.innerHeight - 68 - 54);
    };

    if ("ResizeObserver" in window) {
      new ResizeObserver(updateRailMetrics).observe(document.body);
    }
    window.addEventListener("resize", updateRailMetrics, { passive: true });

    const syncRail = () => {
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      railThumb.style.transform = `translate3d(0, ${(ratio * trackHeight).toFixed(1)}px, 0)`;
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(syncRail);
        }
      },
      { passive: true },
    );
    syncRail();
  }

  // 2. Mobile Full-Screen Drawer
  const menuBtn = document.getElementById("mobileMenuBtn");
  const drawer = document.getElementById("mobileDrawer");
  const drawerClose = document.getElementById("drawerCloseBtn");

  if (menuBtn && drawer) {
    const setOpen = (open) => {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    };

    menuBtn.addEventListener("click", () => setOpen(true));
    drawerClose?.addEventListener("click", () => setOpen(false));
    drawer.querySelectorAll("a, button").forEach((item) => {
      if (item !== drawerClose) {
        item.addEventListener("click", () => setOpen(false));
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
      }
    });
  }

  // 3. Tabbed File-Folder Accordions (#about)
  const folders = document.querySelectorAll("[data-folder]");
  folders.forEach((folder) => {
    const trigger = folder.querySelector("[data-folder-trigger]");
    const body = folder.querySelector("[data-folder-body]");
    if (!trigger || !body) return;

    trigger.addEventListener("click", () => {
      const isOpen = folder.getAttribute("data-open") === "true";
      folders.forEach((other) => {
        other.setAttribute("data-open", "false");
        const otherBtn = other.querySelector("[data-folder-trigger]");
        const otherBody = other.querySelector("[data-folder-body]");
        otherBtn?.setAttribute("aria-expanded", "false");
        if (otherBody) otherBody.hidden = true;
      });

      if (!isOpen) {
        folder.setAttribute("data-open", "true");
        trigger.setAttribute("aria-expanded", "true");
        body.hidden = false;
      }
    });
  });

  // 4. REAL GitHub Contribution Calendar (data/github-activity.json) + Hover Tooltip
  const ghCalGrid = document.getElementById("ghCalGrid");
  const ghCalMonths = document.getElementById("ghCalMonths");
  const ghTooltip = document.getElementById("ghTooltip");
  const ghCalWrap = document.getElementById("ghCalWrap");
  const miniGhGrid = document.getElementById("miniGhGrid");

  const STAR_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8-5.1-4.7 6.9-.8L12 2z"/></svg>';

  const formatDate = (iso) => {
    const dt = new Date(`${iso}T00:00:00`);
    return dt.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (ghCalGrid) {
    fetch("data/github-activity.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.weeks)) return;

        // Populate 4 real stat shapes + GitHub postcard count
        const setTxt = (id, val) => {
          const el = document.getElementById(id);
          if (el) el.textContent = String(val);
        };
        setTxt("statTotal", data.total);
        setTxt("statActive", data.activeDays);
        setTxt("statStreak", data.longestStreak);
        setTxt("statBest", data.bestDay);
        setTxt("ghPostcardCount", `${data.total} contributions this year`);

        // Month header strip across 53 weeks
        if (ghCalMonths) {
          const monthsFrag = document.createDocumentFragment();
          monthsFrag.appendChild(document.createElement("span")); // weekday gutter spacer
          let lastMonth = -1;
          data.weeks.forEach((week) => {
            const cell = document.createElement("span");
            const first = week.contributionDays?.[0];
            if (first) {
              const m = new Date(`${first.date}T00:00:00`).getMonth();
              if (m !== lastMonth) {
                cell.textContent = new Date(`${first.date}T00:00:00`).toLocaleDateString("en-US", {
                  month: "short",
                });
                lastMonth = m;
              }
            }
            monthsFrag.appendChild(cell);
          });
          ghCalMonths.appendChild(monthsFrag);
        }

        // 53x7 cells
        const frag = document.createDocumentFragment();
        const allDays = [];
        data.weeks.forEach((week) => {
          week.contributionDays.forEach((day) => {
            allDays.push(day);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "gh-cell";
            const c = day.contributionCount || 0;
            const isPeak = c >= 15;
            const level = c === 0 ? 0 : c <= 2 ? 1 : c <= 6 ? 2 : c <= 14 ? 3 : 4;
            btn.dataset.level = String(level);
            if (isPeak) btn.dataset.peak = "true";
            const label =
              c === 0
                ? `No contributions · ${formatDate(day.date)}`
                : `${c} contribution${c === 1 ? "" : "s"} · ${formatDate(day.date)}`;
            btn.setAttribute("aria-label", label);
            btn.dataset.tip = label;
            btn.innerHTML = isPeak ? STAR_SVG : '<span class="gh-dot"></span>';
            frag.appendChild(btn);
          });
        });

        ghCalGrid.appendChild(frag);

        const showTipForCell = (btn) => {
          if (!ghTooltip || !ghCalWrap || !btn) return;
          const label = btn.dataset.tip;
          if (!label) return;
          const cellRect = btn.getBoundingClientRect();
          const wrapRect = ghCalWrap.getBoundingClientRect();
          ghTooltip.textContent = label;
          ghTooltip.style.left = `${cellRect.left - wrapRect.left + ghCalWrap.scrollLeft + 9}px`;
          ghTooltip.style.top = `${cellRect.top - wrapRect.top}px`;
          ghTooltip.classList.add("is-visible");
        };

        ghCalGrid.addEventListener("mouseover", (event) => {
          const btn = event.target.closest(".gh-cell");
          if (btn) showTipForCell(btn);
        });
        ghCalGrid.addEventListener("focusin", (event) => {
          const btn = event.target.closest(".gh-cell");
          if (btn) showTipForCell(btn);
        });
        ghCalGrid.addEventListener("click", (event) => {
          const btn = event.target.closest(".gh-cell");
          if (btn) showTipForCell(btn);
        });
        ghCalGrid.addEventListener("mouseleave", () => {
          ghTooltip?.classList.remove("is-visible");
        });

        // Mini live GitHub grid inside Contact GitHub postcard (last 48 days)
        if (miniGhGrid) {
          const recent = allDays.slice(-48);
          miniGhGrid.innerHTML = recent
            .map((d) => {
              const cls = d.contributionCount === 0 ? "" : d.contributionCount <= 4 ? "m1" : d.contributionCount <= 12 ? "m2" : "m3";
              return `<span class="${cls}"></span>`;
            })
            .join("");
        }
      })
      .catch(() => {
        // Keep graceful fallback
      });
  }

  // 5. Bidirectional Yarn-String Connection Graph on Basalt Stack Wall (#stack)
  const basaltBoard = document.getElementById("basaltBoard");
  const stackStrings = document.getElementById("stackStrings");
  const stackStatus = document.getElementById("stackStatus");
  let refreshStackStrings = () => {};

  if (basaltBoard && stackStrings) {
    const tiles = Array.from(basaltBoard.querySelectorAll(".stack-tile[data-tool]"));
    const notes = Array.from(basaltBoard.querySelectorAll(".craft-note[data-note]"));
    const allNodes = [...tiles, ...notes];
    let pinnedNode = null;
    let activeNode = null;

    const getNodeId = (el) => el.dataset.tool || el.dataset.note || "";

    const clearFocus = () => {
      pinnedNode = null;
      activeNode = null;
      basaltBoard.classList.remove("has-focus");
      allNodes.forEach((n) => n.classList.remove("is-active", "is-related"));
      stackStrings.innerHTML = "";
      if (stackStatus) stackStatus.textContent = "Hover or click a stone or note · drag & press R to tidy";
    };

    const drawStringsFor = (sourceNode) => {
      activeNode = sourceNode;
      const boardRect = basaltBoard.getBoundingClientRect();
      const sourceId = getNodeId(sourceNode);
      const explicitIds = new Set(
        (sourceNode.dataset.links || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      );

      // Include reverse links automatically so every connection is 100% bidirectional
      allNodes.forEach((candidate) => {
        if (candidate === sourceNode) return;
        const candLinks = (candidate.dataset.links || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (candLinks.includes(sourceId)) {
          explicitIds.add(getNodeId(candidate));
        }
      });

      basaltBoard.classList.add("has-focus");
      allNodes.forEach((n) => n.classList.remove("is-active", "is-related"));

      sourceNode.classList.add("is-active", "is-related");
      const targets = [];

      allNodes.forEach((node) => {
        if (node !== sourceNode && explicitIds.has(getNodeId(node))) {
          node.classList.add("is-related");
          targets.push(node);
        }
      });

      const srcRect = sourceNode.getBoundingClientRect();
      const x1 = srcRect.left - boardRect.left + srcRect.width / 2;
      const y1 = srcRect.top - boardRect.top + 10;

      const paths = targets
        .map((el) => {
          const r = el.getBoundingClientRect();
          const x2 = r.left - boardRect.left + r.width / 2;
          const y2 = r.top - boardRect.top + 10;
          const mx = (x1 + x2) / 2;
          const sag = Math.min(48, Math.hypot(x2 - x1, y2 - y1) * 0.14 + 10);
          const my = (y1 + y2) / 2 + sag;
          return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
        })
        .join("");

      stackStrings.setAttribute("viewBox", `0 0 ${boardRect.width} ${boardRect.height}`);
      stackStrings.innerHTML = paths;

      const label = sourceNode.dataset.label || sourceId;
      if (stackStatus) {
        stackStatus.textContent = `${label} · ${targets.length} related items`;
      }
    };

    refreshStackStrings = () => {
      if (activeNode) drawStringsFor(activeNode);
    };

    allNodes.forEach((node) => {
      node.addEventListener("mouseenter", () => {
        if (!pinnedNode) drawStringsFor(node);
      });
      node.addEventListener("mouseleave", () => {
        if (!pinnedNode) clearFocus();
      });
      node.addEventListener("click", () => {
        if (pinnedNode === node) {
          clearFocus();
        } else {
          pinnedNode = node;
          drawStringsFor(node);
        }
      });
    });

    basaltBoard.addEventListener("click", (event) => {
      if (!event.target.closest(".stack-tile, .craft-note")) {
        clearFocus();
      }
    });

    window.addEventListener("resize", () => {
      if (pinnedNode) drawStringsFor(pinnedNode);
    });
  }

  // 6. Apple-Design Interruptible Spring Physics for Draggable Stickers
  const draggables = Array.from(document.querySelectorAll(".draggable-stk"));
  const stateMap = new WeakMap();

  const parseBaseRot = (el) => {
    const raw = getComputedStyle(el).getPropertyValue("--base-rot").trim();
    return Number.parseFloat(raw) || 0;
  };

  const applyTransform = (el, s, lift = false) => {
    const scale = lift ? 1.04 : 1;
    el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) rotate(${s.rot.toFixed(1)}deg) scale(${scale})`;
    if (el.closest("#basaltBoard")) refreshStackStrings();
  };

  const animateSpringHome = (el, s) => {
    if (s.raf) cancelAnimationFrame(s.raf);
    if (reducedMotion) {
      s.x = 0;
      s.y = 0;
      s.vx = 0;
      s.vy = 0;
      s.rot = s.baseRot;
      el.style.transform = "";
      return;
    }

    let lastTime = performance.now();
    const stiffness = 240;
    const damping = 2 * Math.sqrt(stiffness);

    const tick = (now) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      const ax = -stiffness * s.x - damping * s.vx;
      const ay = -stiffness * s.y - damping * s.vy;
      s.vx += ax * dt;
      s.vy += ay * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += (s.baseRot - s.rot) * Math.min(1, dt * 14);
      applyTransform(el, s, false);

      if (Math.abs(s.x) > 0.35 || Math.abs(s.y) > 0.35 || Math.abs(s.vx) > 2 || Math.abs(s.vy) > 2) {
        s.raf = requestAnimationFrame(tick);
      } else {
        s.x = 0;
        s.y = 0;
        s.vx = 0;
        s.vy = 0;
        s.rot = s.baseRot;
        s.raf = 0;
        el.style.transform = "";
      }
    };

    s.raf = requestAnimationFrame(tick);
  };

  const tidyAllStickers = () => {
    draggables.forEach((el) => {
      const s = stateMap.get(el);
      if (s && (s.x !== 0 || s.y !== 0 || s.raf)) {
        animateSpringHome(el, s);
      }
    });
  };

  draggables.forEach((el) => {
    const baseRot = parseBaseRot(el);
    const state = { x: 0, y: 0, vx: 0, vy: 0, rot: baseRot, baseRot, dragging: false, raf: 0 };
    stateMap.set(el, state);

    let lastX = 0;
    let lastY = 0;
    let lastTs = 0;

    el.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      if (state.raf) {
        cancelAnimationFrame(state.raf);
        state.raf = 0;
      }
      state.dragging = true;
      state.vx = 0;
      state.vy = 0;
      el.classList.add("is-dragging");
      el.setPointerCapture(event.pointerId);
      lastX = event.clientX;
      lastY = event.clientY;
      lastTs = performance.now();
      applyTransform(el, state, true);
    });

    el.addEventListener("pointermove", (event) => {
      if (!state.dragging) return;
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastTs) / 1000);
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      lastTs = now;
      state.x += dx;
      state.y += dy;
      state.vx = state.vx * 0.4 + (dx / dt) * 0.6;
      state.vy = state.vy * 0.4 + (dy / dt) * 0.6;
      state.rot = state.baseRot + Math.max(-12, Math.min(12, dx * 0.55));
      applyTransform(el, state, true);
    });

    const release = () => {
      if (!state.dragging) return;
      state.dragging = false;
      el.classList.remove("is-dragging");

      if (reducedMotion || (Math.abs(state.vx) < 40 && Math.abs(state.vy) < 40)) {
        state.rot = state.baseRot + Math.max(-5, Math.min(5, state.vx * 0.004));
        applyTransform(el, state, false);
        return;
      }

      let prev = performance.now();
      const coast = (now) => {
        const dt = Math.min(0.032, (now - prev) / 1000);
        prev = now;
        const decay = Math.exp(-7.5 * dt);
        state.vx *= decay;
        state.vy *= decay;
        state.x += state.vx * dt;
        state.y += state.vy * dt;
        state.rot += (state.baseRot + Math.max(-6, Math.min(6, state.vx * 0.008)) - state.rot) * Math.min(1, dt * 10);
        applyTransform(el, state, false);

        if (Math.abs(state.vx) > 12 || Math.abs(state.vy) > 12) {
          state.raf = requestAnimationFrame(coast);
        } else {
          state.vx = 0;
          state.vy = 0;
          state.raf = 0;
        }
      };
      state.raf = requestAnimationFrame(coast);
    };

    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("dblclick", () => animateSpringHome(el, state));
  });

  document.querySelectorAll("[data-tidy-stickers]").forEach((btn) => {
    btn.addEventListener("click", tidyAllStickers);
  });

  document.addEventListener("keydown", (event) => {
    if (
      (event.key === "r" || event.key === "R") &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")
    ) {
      tidyAllStickers();
    }
  });

  // 7. Perforated Two-Part Tear-to-Copy Email Ticket
  const tearTicket = document.getElementById("tearTicketBtn");
  if (tearTicket) {
    const email = tearTicket.getAttribute("data-email") || "kylesantos0411@gmail.com";
    const statusEl = tearTicket.querySelector("[data-ticket-status]");

    tearTicket.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        if (statusEl) {
          statusEl.textContent = "COPIED";
          window.setTimeout(() => {
            statusEl.textContent = "TEAR TO COPY";
          }, 2200);
        }
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // 8. Dispatch Message Modal (#contactDialog)
  const contactDialog = document.getElementById("contactDialog");
  const contactClose = document.getElementById("contactDialogClose");
  const dispatchForm = document.getElementById("dispatchForm");
  const copyDispatchBtn = document.getElementById("copyDispatchBtn");

  if (contactDialog) {
    document.querySelectorAll("[data-open-contact]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof contactDialog.showModal === "function" && !contactDialog.open) {
          contactDialog.showModal();
        }
      });
    });

    contactClose?.addEventListener("click", () => contactDialog.close());
    contactDialog.addEventListener("click", (event) => {
      if (event.target === contactDialog) contactDialog.close();
    });

    const composeMessage = () => {
      const name = document.getElementById("msgName")?.value.trim() || "Visitor";
      const reply = document.getElementById("msgEmail")?.value.trim() || "";
      const body = document.getElementById("msgBody")?.value.trim() || "";
      const subject = `Portfolio inquiry from ${name}`;
      const fullBody = `${body}${reply ? `\n\nReply to: ${reply}` : ""}`;
      return { subject, fullBody };
    };

    dispatchForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const { subject, fullBody } = composeMessage();
      window.location.href = `mailto:kylesantos0411@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;
    });

    copyDispatchBtn?.addEventListener("click", async () => {
      const { subject, fullBody } = composeMessage();
      try {
        await navigator.clipboard.writeText(`${subject}\n\n${fullBody}`);
        copyDispatchBtn.textContent = "Copied";
        window.setTimeout(() => {
          copyDispatchBtn.textContent = "Copy draft";
        }, 2000);
      } catch {
        // ignore
      }
    });
  }

  // 9. Multi-Slide Photo Lightbox with Prev / Next + Counter + Keyboard Arrows
  const lightbox = document.getElementById("lightboxDialog");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCount = document.getElementById("lightboxCount");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxClose = document.getElementById("lightboxClose");

  let lbItems = [];
  let lbIndex = 0;

  const renderLightboxSlide = () => {
    if (!lightboxImg || !lbItems.length) return;
    const total = lbItems.length;
    lbIndex = ((lbIndex % total) + total) % total;
    const item = lbItems[lbIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt || "Preview";
    if (lightboxCaption) lightboxCaption.textContent = item.alt || "Preview";
    if (lightboxCount) lightboxCount.textContent = `${lbIndex + 1} / ${total}`;
    if (lightboxPrev) lightboxPrev.hidden = total <= 1;
    if (lightboxNext) lightboxNext.hidden = total <= 1;
  };

  window.ksOpenLightbox = (items, startIndex = 0) => {
    if (!lightbox || !Array.isArray(items) || !items.length) return;
    lbItems = items;
    lbIndex = startIndex;
    renderLightboxSlide();
    if (typeof lightbox.showModal === "function" && !lightbox.open) {
      lightbox.showModal();
    }
  };

  if (lightbox) {
    document.addEventListener("click", (event) => {
      const target = event.target.closest("[data-lightbox]");
      if (!target) return;
      // Skip if projects.mjs handles this specific project gallery via [data-gallery-slug]
      if (target.hasAttribute("data-gallery-slug")) return;

      const groupName = target.getAttribute("data-lightbox-group");
      if (groupName) {
        const groupNodes = Array.from(document.querySelectorAll(`[data-lightbox-group="${groupName}"]`));
        const items = groupNodes
          .map((n) => {
            const img = n.tagName === "IMG" ? n : n.querySelector("img");
            return img ? { src: img.getAttribute("src"), alt: img.getAttribute("alt") || "Preview" } : null;
          })
          .filter(Boolean);
        const startIdx = Math.max(0, groupNodes.indexOf(target));
        window.ksOpenLightbox(items, startIdx);
        return;
      }

      const img = target.tagName === "IMG" ? target : target.querySelector("img");
      if (img?.src) {
        window.ksOpenLightbox([{ src: img.getAttribute("src"), alt: img.getAttribute("alt") || "Preview" }], 0);
      }
    });

    lightboxPrev?.addEventListener("click", () => {
      lbIndex -= 1;
      renderLightboxSlide();
    });
    lightboxNext?.addEventListener("click", () => {
      lbIndex += 1;
      renderLightboxSlide();
    });
    lightboxClose?.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });

    document.addEventListener("keydown", (event) => {
      if (!lightbox.open) return;
      if (event.key === "ArrowLeft") {
        lbIndex -= 1;
        renderLightboxSlide();
      } else if (event.key === "ArrowRight") {
        lbIndex += 1;
        renderLightboxSlide();
      }
    });
  }

  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
