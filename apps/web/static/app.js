const viewHistory = window.LocalBrainNavigation || window.history;

// The shared time stamp comes from shell.js. If that script failed to load, times keep the text the server
// rendered instead of stopping the rest of this script.
function formatLocalTime(value) {
  if (!value || value === "대기 중" || value === "-" || !window.LocalBrainTime) return value;
  return window.LocalBrainTime.stamp(value) || value;
}

function formatCompactLocalDateTime(value) {
  if (!value || !window.LocalBrainTime) return value;
  return window.LocalBrainTime.stamp(value) || value;
}

function formatLocalTimes(root = document) {
  if (!window.LocalBrainTime) return;
  root.querySelectorAll("[data-local-time]").forEach((element) => {
    element.textContent = formatLocalTime(element.getAttribute("datetime") || element.textContent);
  });

  root.querySelectorAll("[data-local-clock]").forEach((element) => {
    const value = element.getAttribute("datetime") || element.textContent;
    const clock = window.LocalBrainTime.stamp(value, { date: false });
    if (!clock) return;
    element.textContent = clock;
    element.dataset.shellTooltip = window.LocalBrainTime.stamp(value);
  });

  // A compact list date: the clock for today, month-day within this year and the full date before; the
  // full stamp stays in the shared tooltip.
  const today = window.LocalBrainTime.stamp(new Date(), { time: false });
  root.querySelectorAll("[data-local-compact]").forEach((element) => {
    const value = element.getAttribute("datetime") || element.textContent;
    const day = window.LocalBrainTime.stamp(value, { time: false });
    if (!day) return;
    element.textContent = day === today
      ? window.LocalBrainTime.stamp(value, { date: false })
      : day.slice(0, 4) === today.slice(0, 4)
        ? window.LocalBrainTime.stamp(value, { year: false, time: false })
        : day;
    element.dataset.shellTooltip = window.LocalBrainTime.stamp(value);
  });

  root.querySelectorAll("[data-local-date-time-stacked]").forEach((element) => {
    element.textContent = formatCompactLocalDateTime(element.getAttribute("datetime") || element.textContent).replace(" ", "\n");
  });

  root.querySelectorAll("[data-local-epoch]").forEach((element) => {
    const milliseconds = Number(element.getAttribute("datetime"));
    if (Number.isFinite(milliseconds)) {
      element.textContent = formatLocalTime(new Date(milliseconds).toISOString());
    }
  });
}

// A conversation names the date once: the first message and the first message of each later local day
// show date and time, the others their clock time with the full stamp in the shared tooltip.
function formatMessageTimes(root = document) {
  if (!window.LocalBrainTime) return;
  const previous = new Map();
  root.querySelectorAll("time[data-local-message-time]").forEach((element) => {
    const value = element.getAttribute("datetime");
    const day = window.LocalBrainTime.stamp(value, { time: false });
    if (!day) return;
    const timeline = element.closest(".event-timeline") || root;
    const clockOnly = previous.get(timeline) === day;
    element.textContent = clockOnly ? window.LocalBrainTime.stamp(value, { date: false }) : window.LocalBrainTime.stamp(value);
    // Only a clock-only time hides its date; the shared tooltip shows it then.
    if (clockOnly) element.dataset.shellTooltip = window.LocalBrainTime.stamp(value);
    else delete element.dataset.shellTooltip;
    previous.set(timeline, day);
  });
}

formatLocalTimes();
formatMessageTimes();

// Usability motion (constitution motion use sites). Content enters after an in-app navigation (a
// link, a filter or a form), list rows follow in a short stagger, chart bars rise and headline
// numbers count. A reload, a history restore, the first screen and reduced motion show the final
// state at once. Entrances use the Web Animations API, so no class or style is written into the
// page; `LocalBrainMotion.settled` resolves once counting numbers show their final text again.
(() => {
  let settle = () => {};
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const parse = (text) => {
    const match = /^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/.exec(text);
    if (!match) return null;
    const digits = match[2];
    return { prefix: match[1], value: Number(digits.replace(/,/g, "")), decimals: (digits.split(".")[1] || "").length, grouped: digits.includes(","), suffix: match[3] };
  };
  // Counts each node from a previous text (or zero) to the text it shows; unchanged or unlike values stay put.
  const count = (nodes, previousTexts = null) => Promise.all(nodes.map((node, index) => {
    const final = node.textContent.trim();
    const to = parse(final);
    if (reduced() || !to || !Number.isFinite(to.value)) return null;
    const previous = previousTexts ? parse(previousTexts[index] || "") : null;
    if (previousTexts && (!previous || previous.prefix !== to.prefix || previous.suffix !== to.suffix || previous.value === to.value)) return null;
    const from = previous ? previous.value : 0;
    const format = new Intl.NumberFormat("en-US", { minimumFractionDigits: to.decimals, maximumFractionDigits: to.decimals, useGrouping: to.grouped });
    const duration = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--motion-count-duration")) || 600;
    return new Promise((done) => {
      const start = performance.now();
      node.setAttribute("aria-label", final);
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        if (progress < 1) {
          node.textContent = to.prefix + format.format(from + (to.value - from) * (1 - (1 - progress) ** 3)) + to.suffix;
          requestAnimationFrame(tick);
          return;
        }
        node.textContent = final;
        node.removeAttribute("aria-label");
        done();
      };
      requestAnimationFrame(tick);
    });
  }).filter(Boolean));
  window.LocalBrainMotion = { settled: new Promise((resolve) => { settle = resolve; }), count, reduced };
  const main = document.querySelector(".app-main");
  if (!main || reduced()) { settle(); return; }
  const tokens = getComputedStyle(document.documentElement);
  const time = (name, fallback) => parseFloat(tokens.getPropertyValue(name)) || fallback;
  const easeOut = tokens.getPropertyValue("--motion-ease-out").trim() || "ease-out";
  const rise = tokens.getPropertyValue("--space-compact").trim() || "4px";
  const navigation = performance.getEntriesByType?.("navigation")?.[0];
  let inApp = false;
  try { inApp = navigation?.type === "navigate" && new URL(document.referrer).origin === location.origin; } catch (_) {}

  if (inApp) {
    const entrance = time("--motion-entrance-duration", 320);
    const enter = (node, delay, from = [{ opacity: 0, transform: `translateY(${rise})` }, { opacity: 1, transform: "none" }], duration = entrance) =>
      node.animate?.(from, { duration, delay, easing: easeOut, fill: "backwards" });
    // The content arrives once as one block; sections never rise one after another (impeccable operate,
    // taste-skill motion). Chart bars still rise, since they show the data arriving.
    enter(main, 0, [{ opacity: 0, transform: `translateY(${rise})` }, { opacity: 1, transform: "none" }], time("--motion-standard-duration", 180));
    const rowStart = time("--motion-state-duration", 120);
    const barStep = time("--motion-bar-step", 14), bars = time("--motion-bar-duration", 480);
    document.querySelectorAll(".usage-history-track i").forEach((bar, index) => {
      enter(bar, rowStart + Math.min(index, 40) * barStep, [{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], bars);
    });
  }

  // Headline numbers count to their value: from zero the first time this tab shows the screen, and
  // from the value seen last time when it changed since (after a sync or a scan, or on a later visit).
  const numbers = [...document.querySelectorAll(".readout strong, .metric-band strong, .overview-metric strong")];
  const key = "localbrain:numbers:" + location.pathname + location.search;
  let seen = null;
  try { seen = JSON.parse(sessionStorage.getItem(key) || "null"); } catch (_) {}
  const finals = numbers.map((node) => node.textContent.trim());
  try { if (numbers.length) sessionStorage.setItem(key, JSON.stringify(finals)); } catch (_) {}
  count(numbers, seen).then(settle);
})();

// Segmented choices glide (form-archive tab strip): the selection travels from the old choice to the
// one pressed at once, before any content it loads arrives.
document.addEventListener("click", (event) => {
  const choice = event.target.closest(".segmented-control a");
  if (!choice || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const control = choice.closest(".segmented-control");
  const from = control.querySelector("a.selected, a[aria-current='page']");
  if (!from || from === choice) return;
  if (!window.LocalBrainMotion?.reduced()) {
    const origin = control.getBoundingClientRect();
    const start = from.getBoundingClientRect(), end = choice.getBoundingClientRect();
    const glide = document.createElement("span");
    glide.className = "segment-glide";
    glide.setAttribute("aria-hidden", "true");
    Object.assign(glide.style, { left: `${end.left - origin.left - control.clientLeft}px`, top: `${end.top - origin.top - control.clientTop}px`, width: `${end.width}px`, height: `${end.height}px` });
    control.append(glide);
    control.classList.add("is-gliding");
    const styles = getComputedStyle(document.documentElement);
    const done = () => { glide.remove(); control.classList.remove("is-gliding"); };
    glide.animate([{ transform: `translateX(${start.left - end.left}px) scaleX(${start.width / end.width})` }, { transform: "none" }], { duration: parseFloat(styles.getPropertyValue("--motion-overlay-duration")) || 240, easing: styles.getPropertyValue("--motion-ease-scene").trim() || "ease-in-out" })
      .finished.then(done, done);
  }
  from.classList.remove("selected");
  from.removeAttribute("aria-current");
  choice.classList.add("selected");
});

// Link menus close on an outside click and on Escape, which returns focus to their trigger.
document.addEventListener("click", (event) => {
  document.querySelectorAll("details[data-link-menu][open]").forEach((menu) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  // A pointer click does not focus the trigger in the macOS WebView, so Escape closes any open menu.
  document.querySelectorAll("details[data-link-menu][open]").forEach((menu) => {
    const hadFocus = menu.contains(document.activeElement);
    menu.open = false;
    if (hadFocus) menu.querySelector("summary").focus();
  });
});

// Native GET submission remains available; composing Enter only confirms IME text.
document.querySelectorAll('.global-search input, .natural-search-form input').forEach((input) => {
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.isComposing || event.keyCode === 229)) event.preventDefault();
  });
});

const usageDashboardStatus = document.querySelector("[data-usage-dashboard-status]");

if (usageDashboardStatus) {
  let usageDashboardRequest = null;
  let usageRefreshRequest = null;
  window.addEventListener("pagehide", () => {
    usageDashboardRequest?.abort();
    usageRefreshRequest?.abort();
  });

  const currentUsageDashboard = () => document.querySelector("[data-usage-dashboard]");
  const usageScrollFallbackKey = "localbrain:usage-dashboard-scroll";

  const restoreUsageScroll = (scrollY) => {
    const top = Number.isFinite(scrollY) ? scrollY : 0;
    window.scrollTo(0, top);
    window.requestAnimationFrame(() => window.scrollTo(0, top));
  };

  const announceUsageScope = (dashboard) => {
    const source = dashboard.querySelector('[data-usage-control="source"][aria-current="page"]')?.textContent.trim();
    const from = dashboard.querySelector('[data-usage-date-form] input[name="from"]')?.value;
    const to = dashboard.querySelector('[data-usage-date-form] input[name="to"]')?.value;
    const metric = dashboard.querySelector('[data-usage-control="metric"][aria-current="page"]')?.textContent.trim();
    const breakdown = dashboard.querySelector('[data-usage-control="breakdown"][aria-current="page"]')?.textContent.trim();
    usageDashboardStatus.textContent = [source, from && to ? `${from} – ${to}` : null, metric, breakdown].filter(Boolean).join(" · ")
      + " 보기로 전환했습니다.";
  };

  const fetchUsageDashboard = async (href, signal) => {
    const response = await fetch(href, {
      credentials: "same-origin",
      headers: { "X-Requested-With": "LocalBrain-Usage-Dashboard" },
      signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const parsed = new DOMParser().parseFromString(await response.text(), "text/html");
    const dashboard = parsed.querySelector("[data-usage-dashboard]");
    if (!dashboard) throw new Error("사용량 대시보드 영역을 찾을 수 없습니다.");
    return { dashboard, title: parsed.title };
  };

  const replaceUsageDashboard = (current, incoming, title) => {
    const adopted = document.importNode(incoming, true);
    current.replaceWith(adopted);
    document.title = title || document.title;
    formatLocalTimes(adopted);
    return adopted;
  };

  const refreshUsageDashboard = (dashboard, initialScroll) => {
    const href = dashboard?.dataset.usageRefresh;
    if (!href) return;
    usageRefreshRequest?.abort();
    const controller = new AbortController();
    usageRefreshRequest = controller;
    const page = window.location.href;
    const isCurrent = () => !controller.signal.aborted
      && currentUsageDashboard() === dashboard && window.location.href === page;
    const showRefreshLink = (message, label) => {
      dashboard.setAttribute("aria-busy", "false");
      const notice = dashboard.querySelector("[data-usage-refresh-caption]");
      notice.querySelector("[data-usage-refresh-status]").textContent = message;
      const retry = notice.querySelector("[data-usage-refresh-retry]");
      retry.textContent = label;
      retry.hidden = false;
      notice.hidden = false;
    };
    window.requestAnimationFrame(async () => {
      try {
        if (!isCurrent()) return;
        const { dashboard: incoming, title } = await fetchUsageDashboard(href, controller.signal);
        // Counting headline numbers rewrite their text; compare with the page only once they are final.
        await window.LocalBrainMotion?.settled;
        if (!isCurrent()) return;
        let content = dashboard.querySelector("[data-usage-dashboard-content]");
        let incomingContent = incoming.querySelector("[data-usage-dashboard-content]");
        // A running server can still have the previous templates loaded during a local update.
        if (!content || !incomingContent) {
          content = dashboard;
          incomingContent = incoming;
        }
        const updatedContent = document.importNode(incomingContent, true);
        const expanded = content.querySelector(".usage-breakdown-overflow[open]");
        if (expanded) updatedContent.querySelector(".usage-breakdown-overflow")?.setAttribute("open", "");
        formatLocalTimes(updatedContent);
        const changed = !content.isEqualNode(updatedContent);
        const editingDates = [...dashboard.querySelectorAll('input[type="date"]')]
          .some((input) => input.value !== input.defaultValue);
        if (changed && (editingDates || dashboard.contains(document.activeElement))) {
          showRefreshLink("최신 집계가 준비됐습니다.", "최신 집계 보기");
          return;
        }
        let displayedDashboard = dashboard;
        if (changed) {
          const scrollY = initialScroll ?? window.scrollY;
          const horizontal = [".usage-history-scroll", ".usage-breakdown-scroll"]
            .map((selector) => [selector, content.querySelector(selector)?.scrollLeft ?? 0]);
          content.replaceWith(updatedContent);
          if (content === dashboard) {
            displayedDashboard = updatedContent;
            document.title = title || document.title;
          }
          for (const [selector, scrollLeft] of horizontal) {
            const destination = updatedContent.querySelector(selector);
            if (destination) destination.scrollLeft = scrollLeft;
          }
          window.scrollTo(0, scrollY);
        }
        displayedDashboard.querySelector("[data-usage-caption-copy]")?.removeAttribute("aria-hidden");
        displayedDashboard.querySelector("[data-usage-refresh-caption]")?.remove();
        displayedDashboard.removeAttribute("data-usage-refresh");
        displayedDashboard.setAttribute("aria-busy", "false");
        if (changed) usageDashboardStatus.textContent = "최신 사용량 집계를 표시했습니다.";
      } catch (_error) {
        if (isCurrent()) {
          showRefreshLink("최신 사용량 집계를 불러오지 못했습니다.", "다시 불러오기");
        }
      } finally {
        if (usageRefreshRequest === controller) usageRefreshRequest = null;
      }
    });
  };

  // One scan pass per scope load (NProgress-like): a short head runs along the summary rule and slows
  // while it waits; when the figures arrive it finishes the pass at a speed set by the distance left, and
  // the figures swap as it reaches the end. A fast load is one quick pass, a slow one a slow approach and
  // a quick finish; the pass is never cut. Reduced motion shows no head and swaps at once.
  let activeScan = null;
  const startScan = (dashboard) => {
    activeScan?.cancel();
    const rule = dashboard?.querySelector(".usage-summary");
    if (!rule || window.LocalBrainMotion?.reduced()) return { finish: async () => {}, cancel() {} };
    const head = document.createElement("span");
    head.className = "usage-scan";
    head.setAttribute("aria-hidden", "true");
    rule.append(head);
    const styles = getComputedStyle(document.documentElement);
    const distance = Math.max(0, rule.clientWidth - head.offsetWidth);
    const at = (fraction) => ({ transform: `translateX(${distance * fraction}px)` });
    const approach = head.animate([at(0), at(0.85)], { duration: parseFloat(styles.getPropertyValue("--motion-scan-duration")) || 1400, easing: styles.getPropertyValue("--motion-ease-out").trim() || "ease-out", fill: "forwards" });
    let trickle = null;
    approach.finished.then(() => { trickle = head.animate([at(0.85), at(0.95)], { duration: 6000, easing: "linear", fill: "forwards" }); }, () => {});
    const progress = () => {
      const moved = new DOMMatrixReadOnly(getComputedStyle(head).transform).m41;
      return distance ? Math.min(1, Math.max(0, moved / distance)) : 1;
    };
    const scan = {
      async finish() {
        const from = progress();
        approach.cancel();
        trickle?.cancel();
        const pass = head.animate([at(from), at(1)], { duration: 160 + (1 - from) * 260, easing: styles.getPropertyValue("--motion-ease-scene").trim() || "ease-in-out", fill: "forwards" });
        await pass.finished.catch(() => {});
        head.animate([{ opacity: 1 }, { opacity: 0 }], { duration: parseFloat(styles.getPropertyValue("--motion-state-duration")) || 120, fill: "forwards" })
          .finished.then(() => head.remove(), () => head.remove());
        if (activeScan === scan) activeScan = null;
      },
      cancel() {
        approach.cancel();
        trickle?.cancel();
        head.remove();
        if (activeScan === scan) activeScan = null;
      },
    };
    activeScan = scan;
    return scan;
  };

  const loadUsageDashboard = async (
    destination,
    {
      pushHistory = false,
      scrollY = window.scrollY,
      focusControl = null,
      focusValue = null,
      focusDateField = null,
    } = {},
  ) => {
    window.LocalBrainNavigation?.pending();
    usageDashboardRequest?.abort();
    usageRefreshRequest?.abort();
    const controller = new AbortController();
    usageDashboardRequest = controller;
    currentUsageDashboard()?.setAttribute("aria-busy", "true");
    const scan = startScan(currentUsageDashboard());
    try {
      const { dashboard: incomingDashboard, title } =
        await fetchUsageDashboard(destination.href, controller.signal);
      if (controller.signal.aborted) return;
      await scan.finish();
      if (controller.signal.aborted) return;
      const outgoingDashboard = currentUsageDashboard();
      if (!outgoingDashboard) {
        throw new Error("사용량 대시보드 영역을 찾을 수 없습니다.");
      }
      // Bars are keyed by their date. Over the same dates (Cost and Tokens, or another source) they grow or
      // shrink from their old heights so the change reads; over other dates (a new range or step) no old bar
      // stands for the new day, so they rise again from the left like the first entrance.
      const barsBefore = new Map([...outgoingDashboard.querySelectorAll("[data-usage-date]")].map((column) => [column.dataset.usageDate, column.querySelector(".usage-history-track i")?.getBoundingClientRect().height || 0]));
      const headlineTexts = [...outgoingDashboard.querySelectorAll(".overview-metric strong")].map((node) => node.textContent.trim());

      const adoptedDashboard = replaceUsageDashboard(outgoingDashboard, incomingDashboard, title);
      if (!window.LocalBrainMotion?.reduced()) {
        const columns = [...adoptedDashboard.querySelectorAll("[data-usage-date]")];
        const sameDates = columns.length === barsBefore.size && columns.every((column) => barsBefore.has(column.dataset.usageDate));
        const tokens = getComputedStyle(document.documentElement);
        const time = (name, fallback) => parseFloat(tokens.getPropertyValue(name)) || fallback;
        let rising = 0;
        columns.forEach((column) => {
          const bar = column.querySelector(".usage-history-track i");
          const height = bar?.getBoundingClientRect().height || 0;
          if (!bar || !height) return;
          if (sameDates) {
            const from = Math.min(barsBefore.get(column.dataset.usageDate) / height, 8);
            if (from !== 1) bar.animate([{ transform: `scaleY(${from})` }, { transform: "scaleY(1)" }], { duration: time("--motion-overlay-duration", 240), easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
          } else {
            bar.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: time("--motion-bar-duration", 480), delay: Math.min(rising++, 40) * time("--motion-bar-step", 14), easing: tokens.getPropertyValue("--motion-ease-out").trim() || "ease-out", fill: "backwards" });
          }
        });
        window.LocalBrainMotion?.count([...adoptedDashboard.querySelectorAll(".overview-metric strong")], headlineTexts);
      }

      if (pushHistory) {
        viewHistory.pushState(
          { usageDashboard: true, usageScrollY: scrollY },
          "",
          destination.href,
        );
      }

      if (focusControl && focusValue) {
        adoptedDashboard
          .querySelector(`[data-usage-control="${focusControl}"][data-usage-value="${focusValue}"]`)
          ?.focus({ preventScroll: true });
      }
      if (focusDateField) {
        adoptedDashboard
          .querySelector(`[data-usage-date-form] input[name="${focusDateField}"]`)
          ?.focus({ preventScroll: true });
      }
      announceUsageScope(adoptedDashboard);
      restoreUsageScroll(scrollY);
    } catch (error) {
      if (error.name === "AbortError") return;
      scan.cancel();
      window.sessionStorage.setItem(
        usageScrollFallbackKey,
        JSON.stringify({ href: destination.href, scrollY }),
      );
      window.location.assign(destination.href);
    } finally {
      if (usageDashboardRequest === controller) {
        usageDashboardRequest = null;
        currentUsageDashboard()?.setAttribute("aria-busy", "false");
        window.LocalBrainNavigation?.settled();
      }
    }
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-usage-scope-link]");
    if (
      !link
      || event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
      || link.target
    ) return;

    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin) return;
    event.preventDefault();
    if (destination.href === window.location.href) return;

    const scrollY = window.scrollY;
    viewHistory.replaceState(
      { ...window.history.state, usageDashboard: true, usageScrollY: scrollY },
      "",
    );
    loadUsageDashboard(destination, {
      pushHistory: true,
      scrollY,
      focusControl: link.dataset.usageControl,
      focusValue: link.dataset.usageValue,
    });
  });

  const applyUsageDates = (form, changedField = null, showValidation = false) => {
    const fromInput = form.querySelector('input[name="from"]');
    const toInput = form.querySelector('input[name="to"]');
    if (!fromInput || !toInput) return;

    if (fromInput.value && toInput.value && fromInput.value > toInput.value) {
      if (changedField === "from") toInput.value = fromInput.value;
      else fromInput.value = toInput.value;
    }
    if (!form.checkValidity()) {
      if (showValidation) form.reportValidity();
      return;
    }

    const destination = new URL(form.action, window.location.href);
    destination.search = new URLSearchParams(new FormData(form)).toString();
    if (destination.href === window.location.href) return;

    const scrollY = window.scrollY;
    viewHistory.replaceState(
      { ...window.history.state, usageDashboard: true, usageScrollY: scrollY },
      "",
    );
    loadUsageDashboard(destination, {
      pushHistory: true,
      scrollY,
      focusDateField: changedField,
    });
  };

  document.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "date") return;
    const form = input.closest("[data-usage-date-form]");
    if (!form || !currentUsageDashboard()?.contains(form)) return;
    if (!input.value) {
      input.value = input.defaultValue;
      return;
    }
    applyUsageDates(form, input.name);
  });

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches("[data-usage-date-form]")) return;
    if (!currentUsageDashboard()?.contains(form)) return;
    event.preventDefault();
    applyUsageDates(form, null, true);
  });

  window.addEventListener("popstate", (event) => {
    const destination = new URL(window.location.href);
    if (destination.pathname !== "/sessions-dashboard") {
      window.location.reload();
      return;
    }
    const storedScrollY = Number(event.state?.usageScrollY);
    loadUsageDashboard(destination, {
      scrollY: Number.isFinite(storedScrollY) ? storedScrollY : window.scrollY,
    });
  });

  let initialScroll;
  try {
    const fallback = JSON.parse(window.sessionStorage.getItem(usageScrollFallbackKey));
    if (fallback?.href === window.location.href) {
      window.sessionStorage.removeItem(usageScrollFallbackKey);
      const top = Number(fallback.scrollY);
      if (currentUsageDashboard()?.getAttribute("aria-busy") === "true" && Number.isFinite(top)) {
        initialScroll = top;
      } else {
        restoreUsageScroll(top);
      }
    }
  } catch (_error) {
    window.sessionStorage.removeItem(usageScrollFallbackKey);
  }
  refreshUsageDashboard(currentUsageDashboard(), initialScroll);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) refreshUsageDashboard(currentUsageDashboard());
  });
}

const inventorySwitch = document.querySelector("[data-inventory-switch]");

if (inventorySwitch) {
  const inventoryStatus = document.querySelector("[data-inventory-status]");
  // Both panels share this document. Keep the URL in sync with the scoped
  // rows when switching back from Projects.
  const listUrl = new URL("/sessions", location.origin);
  if (location.pathname === "/sessions") {
    for (const [key, value] of new URLSearchParams(location.search)) {
      if (["source", "workspace", "page"].includes(key)) listUrl.searchParams.set(key, value);
    }
  }
  const inventoryLinks = [
    ...inventorySwitch.querySelectorAll("[data-inventory-view]"),
  ];
  const inventoryPanels = [
    ...document.querySelectorAll("[data-inventory-panel]"),
  ];

  const syncInventoryIndicator = () => {
    const selectedLink = inventoryLinks.find(
      (link) => link.getAttribute("aria-current") === "page",
    );
    if (!selectedLink) return;
    inventorySwitch.style.setProperty(
      "--inventory-indicator-left",
      `${selectedLink.offsetLeft}px`,
    );
    inventorySwitch.style.setProperty(
      "--inventory-indicator-width",
      `${selectedLink.offsetWidth}px`,
    );
    inventorySwitch.dataset.indicatorReady = "true";
  };

  const inventoryFromPath = () => (
    window.location.pathname === "/projects" ? "projects" : "sessions"
  );

  const selectInventory = (inventory, { pushHistory = false } = {}) => {
    const selectedInventory = inventory === "projects" ? "projects" : "sessions";
    inventorySwitch.dataset.selected = selectedInventory;

    inventoryLinks.forEach((link) => {
      const isSelected = link.dataset.inventoryView === selectedInventory;
      if (isSelected) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    inventoryPanels.forEach((panel) => {
      panel.hidden = panel.dataset.inventoryPanel !== selectedInventory;
    });
    syncInventoryIndicator();

    const destination = selectedInventory === "projects" ? "/projects" : listUrl.pathname + listUrl.search;
    document.title = `${selectedInventory === "projects" ? "Projects" : "Sessions"} · LocalBrain`;
    if (pushHistory) viewHistory.pushState({ inventory: selectedInventory }, "", destination);
    inventoryStatus.textContent = `Showing ${selectedInventory === "projects" ? "Projects" : "Sessions"}.`;
  };

  inventorySwitch.addEventListener("click", (event) => {
    const link = event.target.closest("[data-inventory-view]");
    if (
      !link
      || event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) return;

    const selectedInventory = link.dataset.inventoryView;
    if (selectedInventory === inventorySwitch.dataset.selected) return;
    event.preventDefault();
    selectInventory(selectedInventory, { pushHistory: true });
  });

  window.addEventListener("popstate", () => {
    if (!["/sessions", "/projects"].includes(location.pathname)) {location.reload(); return;}
    selectInventory(inventoryFromPath());
    window.LocalBrainNavigation?.settled();
  });
  window.addEventListener("resize", syncInventoryIndicator);
  syncInventoryIndicator();
  document.fonts?.ready.then(syncInventoryIndicator);
}

// Subsession menus open under their trigger; one stays open at a time, an outside click or Escape closes it.
// Delegated, so rows that an in-place refresh brings in behave the same way.
(() => {
  const parts = (menu) => [menu.querySelector("[data-subsession-trigger]"), menu.querySelector("[data-subsession-dropdown]")];
  const close = (menu, { restoreFocus = false } = {}) => {
    const [trigger, dropdown] = parts(menu);
    if (!trigger || !dropdown) return;
    trigger.setAttribute("aria-expanded", "false");
    dropdown.hidden = true;
    menu.closest(".session-row")?.classList.remove("disclosure-open");
    if (restoreFocus) trigger.focus();
  };
  const openMenus = () => [...document.querySelectorAll("[data-subsession-menu]")]
    .filter((menu) => parts(menu)[0]?.getAttribute("aria-expanded") === "true");
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-subsession-trigger]");
    if (trigger) {
      const menu = trigger.closest("[data-subsession-menu]");
      const willOpen = trigger.getAttribute("aria-expanded") !== "true";
      openMenus().forEach((open) => { if (open !== menu) close(open); });
      trigger.setAttribute("aria-expanded", String(willOpen));
      parts(menu)[1].hidden = !willOpen;
      menu.closest(".session-row")?.classList.toggle("disclosure-open", willOpen);
      return;
    }
    const link = event.target.closest("[data-subsession-link]");
    if (link) close(link.closest("[data-subsession-menu]"));
    else if (!event.target.closest("[data-subsession-menu]")) openMenus().forEach((menu) => close(menu));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const [menu] = openMenus();
    if (!menu) return;
    event.preventDefault();
    close(menu, { restoreFocus: true });
  });
})();

// Pin and unpin keep the page in place: the response replaces the Pinned Sessions panel and every pin
// control of that Session. Unpinning from the panel offers undo, since its row leaves the list. The body is
// form-encoded, the one form the server reads, so the response is this same page (page number and filters
// included) and carries the row's new control.
async function submitSessionPin(action, sessionId) {
  const body = new URLSearchParams({ return_to: `${window.location.pathname}${window.location.search}` });
  const response = await fetch(`/sessions/${sessionId}/${action}`, {
    method: "POST",
    body,
    credentials: "same-origin",
    headers: { "X-Requested-With": "LocalBrain-Session-Pin" },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return new DOMParser().parseFromString(await response.text(), "text/html");
}

function adoptSessionPinState(parsed, sessionId) {
  const windowScrollY = window.scrollY;
  const pinnedListScrollTop = document.querySelector(".pinned-session-list")?.scrollTop || 0;
  const currentPanel = document.querySelector("[data-pinned-sessions-panel]");
  const incomingPanel = parsed.querySelector("[data-pinned-sessions-panel]");
  if (currentPanel && incomingPanel) {
    const adoptedPanel = document.importNode(incomingPanel, true);
    formatLocalTimes(adoptedPanel);
    currentPanel.replaceWith(adoptedPanel);
    document.dispatchEvent(new CustomEvent("localbrain:content", { detail: { root: adoptedPanel } }));
  }
  let adopted = null;
  let stale = false;
  document.querySelectorAll(`[data-session-pin-form][data-session-id="${sessionId}"]`).forEach((form) => {
    if (form.closest("[data-pinned-sessions-panel]")) return;
    const id = form.querySelector("[data-session-pin-control]")?.id;
    const incoming = id ? parsed.getElementById(id)?.closest("[data-session-pin-form]") : null;
    if (!incoming) { stale = true; return; }
    const replacement = document.importNode(incoming, true);
    form.replaceWith(replacement);
    adopted = replacement.querySelector("[data-session-pin-control]");
  });
  const restoreScroll = () => {
    window.scrollTo(0, windowScrollY);
    const pinnedList = document.querySelector(".pinned-session-list");
    if (pinnedList) pinnedList.scrollTop = pinnedListScrollTop;
  };
  restoreScroll();
  window.requestAnimationFrame(restoreScroll);
  return { control: adopted, stale };
}

// Adopts the response, and if a control of this Session was not in it, the current page as it now stands,
// so no pin control is left disabled in its old state.
async function settleSessionPinState(parsed, sessionId) {
  const result = adoptSessionPinState(parsed, sessionId);
  if (!result.stale) return result.control;
  const response = await fetch(window.location.href, { credentials: "same-origin" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const current = new DOMParser().parseFromString(await response.text(), "text/html");
  return adoptSessionPinState(current, sessionId).control || result.control;
}

document.addEventListener("submit", async (event) => {
  const form = event.target.closest?.("[data-session-pin-form]");
  if (!form) return;

  const returnInput = form.querySelector("[data-session-pin-return]");
  if (returnInput) returnInput.value = `${window.location.pathname}${window.location.search}`;
  if (!window.fetch || !window.DOMParser) return;

  event.preventDefault();
  const control = form.querySelector("[data-session-pin-control]");
  const sessionId = form.dataset.sessionId;
  if (!control?.id || !sessionId) {
    HTMLFormElement.prototype.submit.call(form);
    return;
  }
  const pinning = control.getAttribute("aria-pressed") !== "true";
  const panelItem = form.closest(".pinned-session-item");
  const panelItems = panelItem ? [...document.querySelectorAll(".pinned-session-item")] : [];
  const panelIndex = panelItems.indexOf(panelItem);
  control.disabled = true;

  try {
    const leaving = panelItem && !matchMedia("(prefers-reduced-motion: reduce)").matches
      ? new Promise((resolve) => {
          panelItem.classList.add("is-leaving");
          panelItem.addEventListener("animationend", resolve, { once: true });
          window.setTimeout(resolve, 400);
        })
      : null;
    const [parsed] = await Promise.all([submitSessionPin(pinning ? "pin" : "unpin", sessionId), leaving]);
    const adoptedControl = await settleSessionPinState(parsed, sessionId);
    if (panelItem) {
      // Focus stays in the list: on the row that took this place, else the panel heading.
      const rows = [...document.querySelectorAll(".pinned-session-item > a")];
      const next = rows[Math.min(panelIndex, rows.length - 1)];
      (next || document.querySelector("[data-pinned-sessions-panel] h2"))?.focus({ preventScroll: true });
    } else {
      adoptedControl?.focus({ preventScroll: true });
    }

    const inventoryStatus = document.querySelector("[data-inventory-status]");
    if (inventoryStatus) {
      inventoryStatus.textContent = pinning ? "Session pinned." : "Session unpinned.";
    }
    if (!pinning && panelItem) {
      showNotice("Session unpinned", "status", {
        label: "Undo",
        icon: "undo",
        failure: "Couldn't undo. Pin it again from the list.",
        run: async () => {
          const restored = await submitSessionPin("pin", sessionId);
          await settleSessionPinState(restored, sessionId);
          const item = document.querySelector(`.pinned-session-item[data-pinned-session="${sessionId}"]`);
          item?.classList.add("is-arriving");
          item?.addEventListener("animationend", () => item.classList.remove("is-arriving"), { once: true });
          item?.querySelector("a")?.focus({ preventScroll: true });
        },
      });
    }
  } catch (error) {
    control.disabled = false;
    panelItem?.classList.remove("is-leaving");
    HTMLFormElement.prototype.submit.call(form);
  }
});

if (/^#session-pin-\d+$/.test(window.location.hash)) {
  const pinControl = document.querySelector(window.location.hash);
  if (pinControl) {
    window.requestAnimationFrame(() => pinControl.focus({ preventScroll: true }));
  }
}

// Pinned project groups fold under their headings (a caret button with the folder and its count). A folded
// group stays folded in this browser, also after the panel is replaced by a pin change or a sync refresh.
(() => {
  const KEY = "localbrain.pinned.folded";
  const read = () => {
    try { return new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (_) { return new Set(); }
  };
  const write = (folded) => {
    try { localStorage.setItem(KEY, JSON.stringify([...folded])); } catch (_) { /* folds last for this page only */ }
  };
  const show = (group, folded) => {
    const toggle = group.querySelector("[data-pinned-group-toggle]");
    const items = group.querySelector(".pinned-session-group-items");
    if (!toggle || !items) return;
    toggle.setAttribute("aria-expanded", String(!folded));
    items.hidden = folded;
    group.classList.toggle("is-folded", folded);
  };
  const apply = (root = document) => {
    const folded = read();
    const groups = root.matches?.("[data-pinned-group]") ? [root] : root.querySelectorAll("[data-pinned-group]");
    groups.forEach((group) => show(group, folded.has(group.dataset.pinnedGroup)));
  };
  document.addEventListener("click", (event) => {
    const toggle = event.target.closest?.("[data-pinned-group-toggle]");
    const group = toggle?.closest("[data-pinned-group]");
    if (!group) return;
    const fold = toggle.getAttribute("aria-expanded") === "true";
    const folded = read();
    if (fold) folded.add(group.dataset.pinnedGroup); else folded.delete(group.dataset.pinnedGroup);
    write(folded);
    show(group, fold);
  });
  document.addEventListener("localbrain:content", (event) => apply(event.detail?.root || document));
  apply();
})();

// A pixel glyph from the shared sprite, for controls built in script.
function pixelIcon(name) {
  const sprite = document.querySelector("svg.app-icon use")?.getAttribute("href")?.split("#")[0];
  if (!sprite) return null;
  const namespace = "http://www.w3.org/2000/svg";
  const node = document.createElementNS(namespace, "svg");
  node.setAttribute("class", "app-icon");
  node.setAttribute("viewBox", "0 0 9 9");
  node.setAttribute("fill", "currentColor");
  node.setAttribute("shape-rendering", "crispEdges");
  node.setAttribute("aria-hidden", "true");
  node.setAttribute("focusable", "false");
  node.dataset.icon = name;
  const use = document.createElementNS(namespace, "use");
  use.setAttribute("href", `${sprite}#${name}`);
  node.append(use);
  return node;
}

// A notice is as wide as its words and its action; the action is a glyph and a short label.
function showNotice(message, tone = "error", action = null) {
  const region = document.querySelector("[data-toast-region]");
  if (!region) return;
  const notice = document.createElement("div");
  notice.className = `toast-notice ${tone}`;
  notice.setAttribute("role", tone === "error" ? "alert" : "status");
  const text = document.createElement("span");
  text.textContent = message;
  notice.append(text);
  if (action) {
    const button = document.createElement("button");
    button.type = "button";
    const glyph = action.icon ? pixelIcon(action.icon) : null;
    if (glyph) button.append(glyph);
    button.append(document.createTextNode(action.label));
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        await action.run();
        notice.remove();
      } catch (_) {
        text.textContent = action.failure || "Couldn't undo. Pin it again from the list.";
        button.remove();
      }
    });
    notice.append(button);
  }
  // The notice leaves by itself after a few seconds (longer with an action), but never while the pointer
  // rests on it or focus is inside it, so its action stays within reach; it resumes with the time left.
  let remaining = action ? 8000 : 5000, started = 0, timer = 0;
  const start = () => { started = Date.now(); timer = window.setTimeout(() => notice.remove(), remaining); };
  const hold = () => {
    if (!timer) return;
    window.clearTimeout(timer); timer = 0;
    remaining = Math.max(1500, remaining - (Date.now() - started));
  };
  const resume = () => { if (!timer && notice.isConnected && !notice.matches(":hover, :focus-within")) start(); };
  notice.addEventListener("pointerenter", hold);
  notice.addEventListener("pointerleave", resume);
  notice.addEventListener("focusin", hold);
  notice.addEventListener("focusout", () => requestAnimationFrame(resume));
  region.replaceChildren(notice);
  start();
}

document.querySelectorAll("[data-session-id-copy]").forEach((button, index) => {
  const value = button.closest(".session-id-value").querySelector("code");
  const fullId = button.dataset.sessionIdCopy;
  const icon = button.querySelector("svg");
  const idleIcon = icon.innerHTML;
  const copiedIcon = '<path d="m3 8 3 3 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
  const idleLabel = button.getAttribute("aria-label");
  const errorMessage = "Couldn't copy. Copy the selected Session ID yourself.";
  const feedback = document.createElement("div");
  feedback.id = "session-id-copy-feedback-" + index;
  feedback.className = "session-id-copy-feedback sr-only";
  feedback.setAttribute("role", "tooltip");
  const announcement = document.createElement("div");
  announcement.className = "sr-only";
  announcement.setAttribute("role", "status");
  announcement.setAttribute("aria-atomic", "true");
  // The metadata frame clips overflow, so the shared hover/result tooltip is external.
  document.body.append(feedback, announcement);
  let outcome = "idle";
  let outcomeTimer = null;
  let hoverTimer = null;
  let tooltipDismissed = false;
  let copyAttempt = 0;
  button.dataset.copyState = "idle";
  // Native title tooltips follow the pointer and must not compete with this tooltip.
  button.removeAttribute("title");

  const hideCopyTooltip = () => {
    feedback.classList.add("sr-only");
    feedback.textContent = "";
    button.removeAttribute("aria-describedby");
  };

  const showCopyTooltip = (message, tone) => {
    feedback.textContent = message;
    feedback.dataset.tone = tone;
    feedback.classList.remove("sr-only");
    button.setAttribute("aria-describedby", feedback.id);

    const anchor = button.getBoundingClientRect();
    const box = feedback.getBoundingClientRect();
    const gap = Number.parseFloat(
      getComputedStyle(feedback).getPropertyValue("--space-control-gap"),
    );
    const center = anchor.left + anchor.width / 2;
    const left = Math.max(gap, Math.min(
      center - box.width / 2,
      document.documentElement.clientWidth - box.width - gap,
    ));
    const below = anchor.bottom + gap;
    const above = anchor.top - box.height - gap;
    const flip = below + box.height + gap > document.documentElement.clientHeight
      && above >= gap;
    feedback.dataset.placement = flip ? "above" : "below";
    feedback.style.left = left + "px";
    feedback.style.top = (flip ? above : below) + "px";
    feedback.style.setProperty(
      "--session-copy-arrow-x",
      Math.max(gap, Math.min(center - left, box.width - gap)) + "px",
    );
  };

  const renderCopyTooltip = () => {
    if (tooltipDismissed || (
      outcome === "idle" && !button.matches(":hover, :focus-visible")
    )) {
      hideCopyTooltip();
      return;
    }
    showCopyTooltip(
      outcome === "copied" ? "Copied!" : outcome === "error" ? errorMessage : idleLabel,
      outcome === "error" ? "error" : "neutral",
    );
  };

  const renderCopyState = () => {
    const state = outcome === "copied" ? "copied" : "idle";
    if (button.dataset.copyState !== state) {
      icon.innerHTML = state === "copied" ? copiedIcon : idleIcon;
      button.dataset.copyState = state;
    }
    button.setAttribute("aria-label", state === "copied" ? "Session ID copied" : idleLabel);
    renderCopyTooltip();
  };

  const setCopyOutcome = (next) => {
    window.clearTimeout(outcomeTimer);
    outcome = next;
    announcement.textContent = next === "copied" ? "Session ID copied." : errorMessage;
    renderCopyState();
    // Leaving the button hides its tooltip; the result still expires on this deadline.
    outcomeTimer = window.setTimeout(() => {
      outcomeTimer = null;
      outcome = "idle";
      announcement.textContent = "";
      renderCopyState();
    }, next === "copied" ? 2000 : 5000);
  };

  const dismissCopyTooltip = () => {
    window.clearTimeout(hoverTimer);
    hoverTimer = null;
    tooltipDismissed = true;
    hideCopyTooltip();
  };

  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch") return;
    tooltipDismissed = false;
    window.clearTimeout(hoverTimer);
    hoverTimer = window.setTimeout(() => {
      hoverTimer = null;
      renderCopyTooltip();
    }, 100);
  });
  button.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch") dismissCopyTooltip();
  });
  button.addEventListener("focus", () => {
    if (button.matches(":focus-visible")) {
      tooltipDismissed = false;
      renderCopyTooltip();
    }
  });
  button.addEventListener("blur", dismissCopyTooltip);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && (
      hoverTimer !== null || !feedback.classList.contains("sr-only")
    )) {
      dismissCopyTooltip();
    }
  });
  window.addEventListener("scroll", dismissCopyTooltip, { capture: true, passive: true });
  window.addEventListener("resize", dismissCopyTooltip);
  button.addEventListener("click", async () => {
    const attempt = ++copyAttempt;
    window.clearTimeout(hoverTimer);
    hoverTimer = null;
    tooltipDismissed = false;
    try {
      await navigator.clipboard.writeText(fullId);
      if (attempt !== copyAttempt) return;
      setCopyOutcome("copied");
    } catch {
      if (attempt !== copyAttempt) return;
      // Keep the complete value available when clipboard permission is denied.
      value.textContent = fullId;
      value.focus({ preventScroll: true });
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(value);
      selection.removeAllRanges();
      selection.addRange(range);
      tooltipDismissed = false;
      setCopyOutcome("error");
    }
  });
  button.hidden = false;
});

// The value registry's source.scan-status labels, for reports rendered in script.
const scanStatusLabels = {
  completed: "Synced",
  empty: "Empty",
  unavailable: "Check the path",
  configuration_error: "Check the settings",
  scan_failed: "Sync failed",
};

function renderScanReport(result, report, actionLabel) {
  if (!report || !Array.isArray(report.sources)) {
    throw new Error("invalid-report");
  }
  const outcome = ["complete", "partial", "failed"].includes(report.outcome)
    ? report.outcome
    : "failed";
  const heading = document.createElement("strong");
  heading.textContent = outcome === "complete"
    ? `${actionLabel}를 완료했습니다.`
    : outcome === "partial"
      ? `${actionLabel} 결과 중 확인이 필요한 소스가 있습니다.`
      : `${actionLabel}를 완료하지 못했습니다.`;
  const summary = document.createElement("span");
  const changed = Number(report.summary?.imported || 0);
  const unchanged = Number(report.summary?.unchanged || 0);
  summary.textContent = `${changed}개 처리 · ${unchanged}개 변경 없음`;
  const list = document.createElement("div");
  list.className = "scan-source-results";
  report.sources.forEach((source) => {
    const row = document.createElement("div");
    row.className = `scan-source-result ${source.status || "scan_failed"}`;
    const identity = document.createElement("span");
    const label = document.createElement("strong");
    label.textContent = source.display_label || source.source_id || "Session source";
    const state = document.createElement("small");
    state.textContent = scanStatusLabels[source.status] || "Check the status";
    identity.append(label, state);
    const counts = document.createElement("span");
    counts.textContent = `${Number(source.eligible_sessions || 0)} Sessions · ${Number(source.tracked_files || 0)} files`;
    row.append(identity, counts);
    if (source.error_message) {
      const consequence = document.createElement("p");
      consequence.textContent = source.error_message;
      row.append(consequence);
    }
    list.append(row);
  });
  result.replaceChildren(heading, summary, list);
  result.className = `scan-result scan-report ${outcome === "complete" ? "success" : outcome === "partial" ? "warning" : "error"}`;
  result.setAttribute("role", outcome === "complete" ? "status" : "alert");
  result.hidden = false;
  return outcome;
}

function bindScanAction(button, result, endpoint, actionLabel) {
  if (!button || !result) return;
  const eventTarget = button.form || button;
  const eventName = button.form ? "submit" : "click";
  eventTarget.addEventListener(eventName, async (event) => {
    event.preventDefault();
    const idle = button.querySelector(".button-idle");
    const working = button.querySelector(".button-working");
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    idle.hidden = true;
    working.hidden = false;
    result.textContent = `${actionLabel} 중...`;
    result.className = "scan-result working";
    result.setAttribute("role", "status");
    result.hidden = false;

    try {
      const response = await fetch(endpoint, { method: "POST" });
      if (!response.ok) throw new Error("request-failed");
      const data = await response.json();
      const outcome = renderScanReport(result, data.report, actionLabel);
      if (outcome === "complete") {
        window.setTimeout(() => window.location.reload(), 900);
        return;
      }
      button.disabled = false;
      button.removeAttribute("aria-busy");
      idle.hidden = false;
      working.hidden = true;
      button.focus({ preventScroll: true });
    } catch (_error) {
      result.textContent = `${actionLabel} 요청을 처리하지 못했습니다. 기존 데이터는 유지됩니다. 다시 시도하거나 소스 설정을 확인하세요.`;
      result.className = "scan-result scan-report error";
      result.setAttribute("role", "alert");
      result.hidden = false;
      button.disabled = false;
      button.removeAttribute("aria-busy");
      idle.hidden = false;
      working.hidden = true;
      button.focus({ preventScroll: true });
    }
  });
}

function restoreScanAction(button, idle, working) {
  button.disabled = false;
  button.removeAttribute("aria-busy");
  idle.hidden = false;
  working.hidden = true;
  button.focus({ preventScroll: true });
}

// Session sync (form-archive loading states). The button keeps its label and its glyph shows the work:
// the working braille spinner while sources sync (whoever started it), then a check. A sync this page
// asked for refreshes the list in place when it ends, keeping the scroll position, and outlines the rows
// it brought in. Failures stay in the message line; a live region speaks each state.
const SYNC_SPINNER_FRAMES = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";

// Replaces the inventory body and masthead readouts with the current server render. An open title editor
// or a focused field keeps the page as it is; the next sync refreshes it.
async function refreshInventory() {
  const current = document.querySelector("[data-inventory-content]");
  if (!current) return false;
  const response = await fetch(window.location.href, { credentials: "same-origin" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const parsed = new DOMParser().parseFromString(await response.text(), "text/html");
  const incoming = parsed.querySelector("[data-inventory-content]");
  const live = document.querySelector("[data-inventory-content]");
  if (!incoming || !live || live.querySelector(".session-title-editor[open], [aria-expanded='true']")
    || (live.contains(document.activeElement) && document.activeElement.matches("input, textarea"))) return false;
  const known = new Set([...live.querySelectorAll("[data-session-row]")].map((row) => row.dataset.sessionRow));
  const scrollY = window.scrollY;
  const pinnedTop = live.querySelector(".pinned-session-list")?.scrollTop || 0;
  const adopted = document.importNode(incoming, true);
  formatLocalTimes(adopted);
  live.replaceWith(adopted);
  const readouts = parsed.querySelectorAll(".masthead .readout");
  document.querySelectorAll(".masthead .readout").forEach((readout, index) => {
    if (readouts[index]) readout.replaceWith(document.importNode(readouts[index], true));
  });
  window.scrollTo(0, scrollY);
  const pinned = adopted.querySelector(".pinned-session-list");
  if (pinned) pinned.scrollTop = pinnedTop;
  if (known.size) {
    adopted.querySelectorAll("[data-session-row]").forEach((row) => {
      if (!known.has(row.dataset.sessionRow)) row.classList.add("is-arriving");
    });
  }
  document.dispatchEvent(new CustomEvent("localbrain:content", { detail: { root: adopted } }));
  return true;
}

const sessionSync = (() => {
  const button = () => document.querySelector("#session-sync-button");
  const result = () => document.querySelector("#session-sync-result");
  const announce = (text) => {
    const live = document.querySelector("[data-sync-announce]");
    if (live && live.textContent !== text) live.textContent = text;
  };
  let spinner = null, frame = 0, requested = null, settleTimer = null;
  const setState = (state) => {
    const control = button();
    if (!control || control.dataset.syncState === state) return;
    control.dataset.syncState = state;
    control.setAttribute("aria-busy", String(state === "working"));
    control.setAttribute("aria-disabled", String(state !== "idle"));
    clearInterval(spinner);
    spinner = null;
    const glyph = control.querySelector(".sync-spinner");
    if (state !== "working" || !glyph) return;
    if (window.LocalBrainMotion?.reduced()) { glyph.textContent = "·"; return; }
    const step = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--motion-spinner-frame")) || 80;
    glyph.textContent = SYNC_SPINNER_FRAMES[frame];
    spinner = setInterval(() => {
      frame = (frame + 1) % SYNC_SPINNER_FRAMES.length;
      glyph.textContent = SYNC_SPINNER_FRAMES[frame];
    }, step);
  };
  const showError = (message) => {
    const line = result();
    if (!line) return;
    line.textContent = message;
    line.className = "scan-result scan-report error";
    line.setAttribute("role", "alert");
    line.hidden = false;
  };
  const clearError = () => {
    const line = result();
    if (line?.classList.contains("error")) line.hidden = true;
  };
  const finish = async (state) => {
    requested = null;
    const failed = typeof state.error === "string" && state.error;
    if (failed) showError(state.error);
    if (failed && state.outcome !== "partial") {
      setState("idle");
      announce(state.error);
      return;
    }
    setState("done");
    announce(failed ? state.error : "Sync finished.");
    try { await refreshInventory(); } catch (_) { /* The list stays as it was; the next sync refreshes it. */ }
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => setState("idle"), parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--motion-located-duration")) || 1400);
  };
  const observe = (state) => {
    const active = Boolean(state.running || state.queued);
    if (active) {
      setState("working");
      announce("Syncing");
    } else if (requested && (Number(state.completed_at) || 0) > requested.completed) {
      finish(state);
    } else if (!requested) {
      if (button()?.dataset.syncState === "working") {
        setState("idle");
        announce("");
      }
      // A background sync that failed leaves its message until a later sync clears it.
      const line = result();
      if (line && typeof state.error === "string" && state.error) {
        if (line.textContent !== state.error) line.textContent = state.error;
        line.dataset.syncStatusError = "";
        line.hidden = false;
      } else if (line?.hasAttribute("data-sync-status-error")) {
        delete line.dataset.syncStatusError;
        line.hidden = true;
      }
    }
    return active || Boolean(requested);
  };
  document.addEventListener("submit", async (event) => {
    const form = event.target.closest?.(".session-sync-form");
    if (!form) return;
    event.preventDefault();
    const control = button();
    if (!control || control.getAttribute("aria-disabled") === "true") return;
    clearError();
    setState("working");
    announce("Syncing");
    try {
      const response = await fetch("/api/sessions/sync", { method: "POST" });
      const value = await response.json();
      if (!response.ok) throw new Error(value.detail || "Couldn't start the sync.");
      requested = { completed: Number(value.state?.completed_at) || 0 };
      window.dispatchEvent(new Event("localbrain-sync-requested"));
    } catch (error) {
      requested = null;
      setState("idle");
      showError(error.message);
      announce(error.message);
    }
  });
  return { observe };
})();

(() => {
  let timer = null, fetching = false;
  async function poll() {
    if (fetching) return;
    fetching = true;
    clearTimeout(timer);
    let quick = false;
    try {
      const response = await fetch("/api/sessions/sync/status");
      if (!response.ok) throw new Error();
      const state = await response.json();
      window.dispatchEvent(new CustomEvent("localbrain-sync-status", {detail: state}));
      quick = sessionSync.observe(state);
    } catch (_) {
      // Keep the last known control state and retry on the next poll.
    }
    finally {fetching = false; timer = setTimeout(poll, quick ? 1000 : 15000);}
  }
  window.addEventListener("localbrain-sync-requested", poll);
  poll();
})();

bindScanAction(
  document.querySelector("#scan-button"),
  document.querySelector("#scan-result"),
  "/api/scan",
  "스캔",
);

async function requestJson(endpoint, options = {}) {
  const response = await fetch(endpoint, options);
  let data = {};
  try {
    data = await response.json();
  } catch (_error) {
    data = {};
  }
  if (!response.ok) {
    const detail = Array.isArray(data.detail)
      ? data.detail.map((item) => item.msg).join(", ")
      : data.detail;
    throw new Error(detail || `HTTP ${response.status}`);
  }
  return data;
}

function splitReference(value) {
  const separator = value.indexOf(":");
  if (separator < 1) return ["", ""];
  return [value.slice(0, separator), value.slice(separator + 1)];
}

const contextExplorer = document.querySelector("[data-context-explorer]");

if (contextExplorer) {
  const sourceScrollKey = "localbrain:context-source-window-scroll";
  const treePane = contextExplorer.querySelector(".source-tree-pane");
  const explorerBody = contextExplorer.querySelector("[data-context-split]");
  const paneSeparator = contextExplorer.querySelector("[data-context-pane-separator]");
  const previewStatus = contextExplorer.querySelector("[data-context-preview-status]");
  const sourceId = contextExplorer.dataset.contextSourceId;
  let previewRequest = null;
  window.addEventListener("pagehide", () => previewRequest?.abort());

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-context-folder-source-link]");
    if (
      !link
      || event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) return;

    const destination = new URL(link.href, window.location.href);
    if (destination.href === window.location.href) return;
    try {
      window.sessionStorage.setItem(
        sourceScrollKey,
        JSON.stringify({
          href: destination.href,
          scrollY: window.scrollY,
          createdAt: Date.now(),
        }),
      );
    } catch (_error) {
      // Storage denial must not block ordinary source-link navigation.
    }
  });

  try {
    const savedSourceScroll = JSON.parse(
      window.sessionStorage.getItem(sourceScrollKey) || "null",
    );
    window.sessionStorage.removeItem(sourceScrollKey);
    if (
      savedSourceScroll?.href === window.location.href
      && Number.isFinite(savedSourceScroll.scrollY)
      && Date.now() - savedSourceScroll.createdAt < 15000
    ) {
      const restoreSourceScroll = () => window.scrollTo(0, savedSourceScroll.scrollY);
      window.requestAnimationFrame(() => {
        restoreSourceScroll();
        window.requestAnimationFrame(restoreSourceScroll);
      });
    }
  } catch (_error) {
    try {
      window.sessionStorage.removeItem(sourceScrollKey);
    } catch (_storageError) {
      // Storage denial must not block ordinary source-link navigation.
    }
  }

  if (explorerBody && paneSeparator) {
    const compactSplit = window.matchMedia("(max-width: 700px)");
    const defaultSize = Number(paneSeparator.dataset.defaultSize) || 300;
    const configuredMin = Number(paneSeparator.dataset.minSize) || 220;
    const configuredMax = Number(paneSeparator.dataset.maxSize) || 480;
    const keyboardStep = Number(paneSeparator.dataset.keyboardStep) || 16;
    let preferredSize = defaultSize;
    let activePointer = null;
    let pointerStart = 0;
    let sizeStart = defaultSize;

    const splitterBounds = () => {
      const bodyWidth = explorerBody.getBoundingClientRect().width;
      if (bodyWidth <= 0) return { min: configuredMin, max: configuredMax };
      const separatorWidth = paneSeparator.getBoundingClientRect().width;
      const treeFloor = Math.min(
        configuredMin,
        Math.max(160, Math.floor(bodyWidth * 0.35)),
      );
      const previewFloor = Math.min(
        360,
        Math.max(180, Math.floor(bodyWidth * 0.42)),
      );
      const treeCeiling = Math.max(
        treeFloor,
        Math.min(
          configuredMax,
          Math.floor(bodyWidth - separatorWidth - previewFloor),
        ),
      );
      return { min: treeFloor, max: treeCeiling };
    };

    const applySplitSize = (value, { updatePreferred = true } = {}) => {
      const bounds = splitterBounds();
      const nextSize = Math.round(Math.min(bounds.max, Math.max(bounds.min, value)));
      if (updatePreferred) preferredSize = nextSize;
      explorerBody.style.setProperty("--context-tree-width", `${nextSize}px`);
      paneSeparator.setAttribute("aria-valuemin", String(bounds.min));
      paneSeparator.setAttribute("aria-valuemax", String(bounds.max));
      paneSeparator.setAttribute("aria-valuenow", String(nextSize));
      paneSeparator.setAttribute("aria-valuetext", `Source tree ${nextSize} pixels`);
      return nextSize;
    };

    const finishPointerResize = () => {
      if (activePointer === null) return;
      const pointerId = activePointer;
      activePointer = null;
      contextExplorer.classList.remove("is-resizing");
      if (paneSeparator.hasPointerCapture(pointerId)) {
        paneSeparator.releasePointerCapture(pointerId);
      }
    };

    const syncSplitterMode = () => {
      if (compactSplit.matches) {
        finishPointerResize();
        explorerBody.style.removeProperty("--context-tree-width");
        paneSeparator.tabIndex = -1;
        paneSeparator.setAttribute("aria-hidden", "true");
        paneSeparator.setAttribute("aria-disabled", "true");
        return;
      }
      paneSeparator.tabIndex = 0;
      paneSeparator.removeAttribute("aria-hidden");
      paneSeparator.removeAttribute("aria-disabled");
      applySplitSize(preferredSize, { updatePreferred: false });
    };

    paneSeparator.addEventListener("pointerdown", (event) => {
      if (compactSplit.matches || event.button !== 0) return;
      event.preventDefault();
      activePointer = event.pointerId;
      pointerStart = event.clientX;
      sizeStart = Number(paneSeparator.getAttribute("aria-valuenow")) || preferredSize;
      paneSeparator.setPointerCapture(event.pointerId);
      contextExplorer.classList.add("is-resizing");
    });

    paneSeparator.addEventListener("pointermove", (event) => {
      if (event.pointerId !== activePointer) return;
      event.preventDefault();
      applySplitSize(sizeStart + event.clientX - pointerStart);
    });

    paneSeparator.addEventListener("pointerup", (event) => {
      if (event.pointerId !== activePointer) return;
      finishPointerResize();
    });
    paneSeparator.addEventListener("pointercancel", finishPointerResize);
    paneSeparator.addEventListener("lostpointercapture", finishPointerResize);

    paneSeparator.addEventListener("keydown", (event) => {
      if (compactSplit.matches || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const current = Number(paneSeparator.getAttribute("aria-valuenow")) || preferredSize;
      applySplitSize(current + (event.key === "ArrowRight" ? keyboardStep : -keyboardStep));
    });

    compactSplit.addEventListener("change", syncSplitterMode);
    window.addEventListener("resize", () => {
      if (!compactSplit.matches) applySplitSize(preferredSize, { updatePreferred: false });
    });
    syncSplitterMode();
  }

  const documentLinks = () => [
    ...treePane.querySelectorAll("[data-context-document-link]"),
  ];

  const destinationKey = (destination) => {
    const url = new URL(destination, window.location.href);
    return [url.searchParams.get("root"), url.searchParams.get("document")].join(":");
  };

  const revealDocumentLink = (link) => {
    let ancestor = link.parentElement.closest("details");
    while (ancestor && treePane.contains(ancestor)) {
      ancestor.open = true;
      ancestor = ancestor.parentElement.closest("details");
    }

    const paneBounds = treePane.getBoundingClientRect();
    const linkBounds = link.getBoundingClientRect();
    if (linkBounds.top < paneBounds.top) {
      treePane.scrollTop -= paneBounds.top - linkBounds.top;
    } else if (linkBounds.bottom > paneBounds.bottom) {
      treePane.scrollTop += linkBounds.bottom - paneBounds.bottom;
    }
  };

  const selectDocumentLink = (destination, fallbackLink = null) => {
    const key = destinationKey(destination);
    const selected = documentLinks().find((link) => destinationKey(link.href) === key)
      || fallbackLink;

    documentLinks().forEach((link) => {
      const isSelected = link === selected;
      link.classList.toggle("active", isSelected);
      if (isSelected) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (selected) revealDocumentLink(selected);
    return selected;
  };

  const destinationUsesCurrentSource = (destination) => {
    const root = destination.searchParams.get("root") || sourceId;
    return root === sourceId;
  };

  const scrollPreviewFragment = (destination) => {
    if (!destination.hash) return;
    let anchorId = destination.hash.slice(1);
    try {
      anchorId = decodeURIComponent(anchorId);
    } catch (_error) {
      return;
    }
    window.requestAnimationFrame(() => {
      const preview = contextExplorer.querySelector("[data-context-preview]");
      const target = preview?.querySelector(`#${CSS.escape(anchorId)}`);
      const heading = preview?.querySelector(".context-preview-heading");
      if (!preview || !target) return;
      const previewBounds = preview.getBoundingClientRect();
      const targetBounds = target.getBoundingClientRect();
      preview.scrollTop += targetBounds.top - previewBounds.top - (heading?.offsetHeight || 0);
    });
  };

  const loadDocumentPreview = async (
    destination,
    { pushHistory = false, focusSelection = false } = {},
  ) => {
    window.LocalBrainNavigation?.pending();
    previewRequest?.abort();
    const controller = new AbortController();
    previewRequest = controller;
    const currentPreview = contextExplorer.querySelector("[data-context-preview]");
    currentPreview.setAttribute("aria-busy", "true");

    try {
      const response = await fetch(destination.href, {
        credentials: "same-origin",
        headers: { "X-Requested-With": "LocalBrain-Context-Preview" },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const parsed = new DOMParser().parseFromString(await response.text(), "text/html");
      const incomingPreview = parsed.querySelector("[data-context-preview]");
      if (!incomingPreview) throw new Error("미리보기 영역을 찾을 수 없습니다.");

      const incomingSelected = parsed.querySelector("[data-context-document-link].active");
      const selectedDestination = incomingSelected?.href || destination.href;
      const adoptedPreview = document.importNode(incomingPreview, true);
      adoptedPreview.setAttribute("aria-busy", "false");
      currentPreview.replaceWith(adoptedPreview);
      const selectedLink = selectDocumentLink(selectedDestination);
      if (focusSelection && selectedLink) selectedLink.focus({ preventScroll: true });

      if (pushHistory) {
        viewHistory.pushState({ contextDocument: true }, "", destination.href);
      }
      scrollPreviewFragment(destination);

      const title = adoptedPreview.querySelector(".context-preview-heading h2")?.textContent.trim();
      previewStatus.textContent = title
        ? `${title} 문서를 미리보기에 표시했습니다.`
        : "선택된 문서가 없습니다.";
    } catch (error) {
      if (error.name === "AbortError") return;
      window.location.assign(destination.href);
    } finally {
      if (previewRequest === controller) {
        previewRequest = null;
        contextExplorer.querySelector("[data-context-preview]")?.setAttribute("aria-busy", "false");
        window.LocalBrainNavigation?.settled();
      }
    }
  };

  treePane.addEventListener("click", (event) => {
    const link = event.target.closest("[data-context-document-link]");
    if (
      !link
      || event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) return;

    const destination = new URL(link.href, window.location.href);
    if (!destinationUsesCurrentSource(destination)) return;
    event.preventDefault();
    if (destination.href === window.location.href) return;
    loadDocumentPreview(destination, { pushHistory: true });
  });

  contextExplorer.addEventListener("click", (event) => {
    const reference = event.target.closest(
      "[data-context-preview] a.markdown-reference-internal[href^='/documents/']",
    );
    if (
      !reference
      || event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) return;

    const referenceDestination = new URL(reference.href, window.location.href);
    const match = referenceDestination.pathname.match(/^\/documents\/(\d+)$/);
    if (!match) return;
    const targetLink = documentLinks().find((link) => {
      const candidate = new URL(link.href, window.location.href);
      return candidate.searchParams.get("document") === match[1];
    });
    if (!targetLink) return;

    event.preventDefault();
    const destination = new URL(targetLink.href, window.location.href);
    destination.hash = referenceDestination.hash;
    if (destinationKey(destination) === destinationKey(window.location.href)) {
      selectDocumentLink(destination, targetLink);
      if (destination.href !== window.location.href) {
        viewHistory.pushState({ contextDocument: true }, "", destination.href);
      }
      scrollPreviewFragment(destination);
      return;
    }
    loadDocumentPreview(destination, { pushHistory: true, focusSelection: true });
  });

  window.addEventListener("popstate", () => {
    const destination = new URL(window.location.href);
    if (!destinationUsesCurrentSource(destination)) {
      window.location.reload();
      return;
    }
    loadDocumentPreview(destination, { focusSelection: true });
  });

  const initialSelection = treePane.querySelector("[data-context-document-link].active");
  if (initialSelection) selectDocumentLink(initialSelection.href, initialSelection);
  scrollPreviewFragment(new URL(window.location.href));
}

const documentReader = document.querySelector("[data-document-reader]");

if (documentReader) {
  const treePane = documentReader.querySelector("[data-document-reader-tree]");
  const returnLink = documentReader.querySelector("[data-document-reader-return]");
  const readerStatus = documentReader.querySelector("[data-document-reader-status]");
  let readerRequest = null;
  window.addEventListener("pagehide", () => readerRequest?.abort());

  if (treePane) {
    const documentLinks = () => [
      ...treePane.querySelectorAll("[data-document-reader-link]"),
    ];

    const documentId = (destination) => {
      const url = new URL(destination, window.location.href);
      return url.pathname.match(/^\/documents\/(\d+)$/)?.[1] || null;
    };

    const revealDocumentLink = (link) => {
      let ancestor = link.parentElement.closest("details");
      while (ancestor && treePane.contains(ancestor)) {
        ancestor.open = true;
        ancestor = ancestor.parentElement.closest("details");
      }

      const paneBounds = treePane.getBoundingClientRect();
      const linkBounds = link.getBoundingClientRect();
      if (linkBounds.top < paneBounds.top) {
        treePane.scrollTop -= paneBounds.top - linkBounds.top;
      } else if (linkBounds.bottom > paneBounds.bottom) {
        treePane.scrollTop += linkBounds.bottom - paneBounds.bottom;
      }
    };

    const selectDocumentLink = (destination, fallbackLink = null) => {
      const selectedId = documentId(destination);
      const selected = documentLinks().find((link) => documentId(link.href) === selectedId)
        || fallbackLink;

      documentLinks().forEach((link) => {
        const isSelected = link === selected;
        link.classList.toggle("active", isSelected);
        if (isSelected) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      if (selected) {
        revealDocumentLink(selected);
        if (returnLink && selected.dataset.contextHref) {
          returnLink.href = selected.dataset.contextHref;
        }
      }
      return selected;
    };

    const scrollReaderDestination = (destination) => {
      window.requestAnimationFrame(() => {
        const content = documentReader.querySelector("[data-document-reader-content]");
        if (!content) return;
        if (!destination.hash) {
          content.scrollIntoView({ block: "start" });
          return;
        }
        let anchorId = destination.hash.slice(1);
        try {
          anchorId = decodeURIComponent(anchorId);
        } catch (_error) {
          return;
        }
        content.querySelector(`#${CSS.escape(anchorId)}`)?.scrollIntoView({ block: "start" });
      });
    };

    const loadDocumentReader = async (
      destination,
      { pushHistory = false, focusSelection = false } = {},
    ) => {
      window.LocalBrainNavigation?.pending();
      readerRequest?.abort();
      const controller = new AbortController();
      readerRequest = controller;
      const currentContent = documentReader.querySelector("[data-document-reader-content]");
      currentContent.setAttribute("aria-busy", "true");

      try {
        const response = await fetch(destination.href, {
          credentials: "same-origin",
          headers: { "X-Requested-With": "LocalBrain-Document-Reader" },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const parsed = new DOMParser().parseFromString(await response.text(), "text/html");
        const incomingContent = parsed.querySelector("[data-document-reader-content]");
        if (!incomingContent) throw new Error("문서 읽기 영역을 찾을 수 없습니다.");

        const incomingSelected = parsed.querySelector(
          "[data-document-reader-link][aria-current='page']",
        );
        const selectedDestination = incomingSelected?.href || destination.href;
        const adoptedContent = document.importNode(incomingContent, true);
        adoptedContent.setAttribute("aria-busy", "false");
        currentContent.replaceWith(adoptedContent);
        const selectedLink = selectDocumentLink(selectedDestination);
        if (focusSelection && selectedLink) selectedLink.focus({ preventScroll: true });

        if (pushHistory) {
          viewHistory.pushState({ documentReader: true }, "", destination.href);
        }
        document.title = parsed.title;
        scrollReaderDestination(destination);

        const title = adoptedContent.querySelector(".document-heading h1")?.textContent.trim();
        readerStatus.textContent = title
          ? `${title} 문서를 전체 읽기에 표시했습니다.`
          : "문서를 전체 읽기에 표시했습니다.";
      } catch (error) {
        if (error.name === "AbortError") return;
        window.location.assign(destination.href);
      } finally {
        if (readerRequest === controller) {
          readerRequest = null;
          documentReader.querySelector("[data-document-reader-content]")
            ?.setAttribute("aria-busy", "false");
          window.LocalBrainNavigation?.settled();
        }
      }
    };

    treePane.addEventListener("click", (event) => {
      const link = event.target.closest("[data-document-reader-link]");
      if (
        !link
        || event.defaultPrevented
        || event.button !== 0
        || event.metaKey
        || event.ctrlKey
        || event.shiftKey
        || event.altKey
      ) return;

      const destination = new URL(link.href, window.location.href);
      if (!documentId(destination)) return;
      event.preventDefault();
      if (destination.href === window.location.href) return;
      loadDocumentReader(destination, { pushHistory: true });
    });

    documentReader.addEventListener("click", (event) => {
      const reference = event.target.closest(
        "[data-document-reader-content] a.markdown-reference-internal[href^='/documents/']",
      );
      if (
        !reference
        || event.defaultPrevented
        || event.button !== 0
        || event.metaKey
        || event.ctrlKey
        || event.shiftKey
        || event.altKey
      ) return;

      const referenceDestination = new URL(reference.href, window.location.href);
      const targetLink = documentLinks().find(
        (link) => documentId(link.href) === documentId(referenceDestination),
      );
      if (!targetLink) return;

      event.preventDefault();
      const destination = new URL(targetLink.href, window.location.href);
      destination.hash = referenceDestination.hash;
      if (documentId(destination) === documentId(window.location.href)) {
        selectDocumentLink(destination, targetLink);
        if (destination.href !== window.location.href) {
          viewHistory.pushState({ documentReader: true }, "", destination.href);
        }
        scrollReaderDestination(destination);
        return;
      }
      loadDocumentReader(destination, { pushHistory: true, focusSelection: true });
    });

    window.addEventListener("popstate", () => {
      const destination = new URL(window.location.href);
      const targetLink = documentLinks().find(
        (link) => documentId(link.href) === documentId(destination),
      );
      if (!targetLink) {
        window.location.reload();
        return;
      }
      loadDocumentReader(destination, { focusSelection: true });
    });

    const initialSelection = treePane.querySelector(
      "[data-document-reader-link][aria-current='page']",
    );
    if (initialSelection) selectDocumentLink(initialSelection.href, initialSelection);
    scrollReaderDestination(new URL(window.location.href));
  }
}

document.querySelectorAll("[data-task-run-form]").forEach((form) => {
  const taskSelect = form.querySelector("[data-runner-task-select]");
  const baseRequest = form.querySelector("[data-runner-base-request-text]");
  if (!taskSelect || !baseRequest) return;

  const syncBaseRequest = () => {
    baseRequest.textContent = taskSelect.selectedOptions[0]?.dataset.baseRequest || "";
  };
  taskSelect.addEventListener("change", syncBaseRequest);
  syncBaseRequest();
});

document.querySelectorAll("[data-api-form]").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector("button[type='submit']");
    const result = form.querySelector("[data-form-result]");
    const payload = Object.fromEntries(new FormData(form).entries());

    if (form.hasAttribute("data-split-entity")) {
      [payload.scope_type, payload.scope_id] = splitReference(payload.scope_ref || "");
      [payload.entity_type, payload.entity_id] = splitReference(payload.entity_ref || "");
      delete payload.scope_ref;
      delete payload.entity_ref;
    } else if (form.hasAttribute("data-split-scope")) {
      [payload.scope_type, payload.scope_id] = splitReference(payload.scope_ref || "");
      delete payload.scope_ref;
    }

    submitButton.disabled = true;
    if (result) result.hidden = true;
    try {
      const data = await requestJson(form.dataset.endpoint, {
        method: form.dataset.method || "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (data.redirect) {
        window.location.assign(data.redirect);
        return;
      }
      if (result) {
        result.textContent = "저장했습니다.";
        result.className = "form-result success";
        result.setAttribute("role", "status");
        result.hidden = false;
      }
      window.setTimeout(() => window.location.reload(), 350);
    } catch (error) {
      if (result) {
        result.textContent = error.message;
        result.className = "form-result error";
        result.setAttribute("role", "alert");
        result.hidden = false;
      }
      submitButton.disabled = false;
    }
  });
});

document.querySelectorAll("[data-delete-link]").forEach((button) => {
  button.addEventListener("click", async () => {
    if (!window.confirm("이 연결을 제거할까요?")) return;
    button.disabled = true;
    try {
      await requestJson(button.dataset.deleteLink, { method: "DELETE" });
      window.location.reload();
    } catch (error) {
      showNotice(error.message);
      button.disabled = false;
    }
  });
});

document.querySelectorAll("[data-delete-context-root], [data-delete-context-source]").forEach((button) => {
  button.addEventListener("click", () => {
    window.dispatchEvent(new CustomEvent("localbrain:remove-context", {detail: {
      source: {id: Number(button.dataset.deleteContextSource || button.dataset.deleteContextRoot), label: button.dataset.contextLabel},
      trigger: button,
    }}));
  });
});

document.querySelectorAll("[data-suggestion-run]").forEach((button) => {
  button.addEventListener("click", async () => {
    button.disabled = true;
    const original = button.textContent;
    button.textContent = "분석 중";
    try {
      const data = await requestJson(
        `/api/workstreams/${button.dataset.suggestionRun}/suggestions`,
        { method: "POST" },
      );
      button.textContent = `${data.created}개 제안`;
      window.setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      showNotice(error.message);
      button.disabled = false;
      button.textContent = original;
    }
  });
});

document.querySelectorAll("[data-suggestion-action]").forEach((button) => {
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      await requestJson(button.dataset.suggestionAction, { method: "POST" });
      window.location.reload();
    } catch (error) {
      showNotice(error.message);
      button.disabled = false;
    }
  });
});

const runConsole = document.querySelector("[data-run-console]");

if (runConsole) {
  const runId = runConsole.dataset.runId;
  const output = runConsole.querySelector("[data-run-output]");
  const status = document.querySelector("[data-run-status]");
  const pid = document.querySelector("[data-run-pid]");
  const suggestions = document.querySelector("[data-run-suggestions]");
  const mcpCalls = document.querySelector("[data-run-mcp]");
  const updated = runConsole.querySelector("[data-run-updated]");
  const errorPanel = runConsole.querySelector("[data-run-error]");
  const cancelButton = document.querySelector("[data-cancel-run]");
  const activeStatuses = new Set(["queued", "running", "cancelling"]);

  const refreshRun = async () => {
    try {
      const data = await requestJson(`/api/runs/${runId}`);
      const current = data.run;
      status.textContent = current.status_label;
      status.className = `run-status large ${current.status}`;
      pid.textContent = current.pid || "-";
      if (suggestions) suggestions.textContent = current.suggestions_created || 0;
      if (mcpCalls) {
        mcpCalls.textContent = `${current.mcp_calls_used || 0} / ${current.mcp_call_budget}`;
        mcpCalls.classList.toggle("missing", Boolean(current.mcp_budget_exceeded));
      }
      updated.textContent = formatLocalTime(current.updated_at);
      if (current.output) {
        output.textContent = current.output;
        output.dataset.outputEmpty = 'false';
      } else if (output.dataset.outputEmpty === 'true') {
        output.textContent = current.output_placeholder || '표시할 실행 출력이 없습니다.';
      }
      if (current.error) {
        errorPanel.textContent = current.error;
        errorPanel.hidden = false;
      }
      cancelButton.hidden = !activeStatuses.has(current.status);
      if (activeStatuses.has(current.status)) {
        window.setTimeout(refreshRun, 1000);
      }
    } catch (error) {
      errorPanel.textContent = error.message;
      errorPanel.hidden = false;
    }
  };

  if (activeStatuses.has(runConsole.dataset.runStatus)) {
    window.setTimeout(refreshRun, 500);
  }

  cancelButton.addEventListener("click", async () => {
    cancelButton.disabled = true;
    try {
      await requestJson(`/api/runs/${runId}/cancel`, { method: "POST" });
      status.textContent = "cancelling";
      status.className = "run-status large cancelling";
      window.setTimeout(refreshRun, 300);
    } catch (error) {
      errorPanel.textContent = error.message;
      errorPanel.hidden = false;
      cancelButton.disabled = false;
    }
  });
}

const activeInsightRun = document.querySelector("[data-insight-active-run-id]");

if (activeInsightRun) {
  const runId = activeInsightRun.dataset.insightActiveRunId;
  const refreshInsightRun = async () => {
    try {
      const current = await requestJson(`/api/insight-runs/${runId}`, { cache: "no-store" });
      if (["queued", "running"].includes(current.status)) {
        window.setTimeout(refreshInsightRun, 2000);
      } else {
        window.location.reload();
      }
    } catch (_error) {
      window.setTimeout(refreshInsightRun, 5000);
    }
  };
  window.setTimeout(refreshInsightRun, 1200);
}
