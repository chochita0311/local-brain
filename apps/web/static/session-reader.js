// Session reader. A long conversation opens with its first messages and loads the rest right after, one
// page at a time while the browser is idle, so the page reaches its full length before it is read and its
// end stops moving away. Past FILL_LIMIT messages the rest loads as the reader nears the end. A question or
// a #event- link that is not loaded yet loads through it first. "Questions" marks the question being
// read, or the one chosen in it until the reader scrolls on; its list scrolls inside the rail, never the page.
(() => {
  const timeline = document.querySelector(".event-timeline");
  if (!timeline) return;
  const FILL_LIMIT = 1000;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const more = () => timeline.querySelector("[data-conversation-more]");
  let loading = null, destination = null;
  // One speaker's messages within the same minute read as one run: the first keeps its header, the rest
  // hide theirs from view (assistive technology still reads each) and lose the hairline between them.
  const groupRuns = () => {
    let previous = null;
    for (const row of timeline.querySelectorAll(".event-row")) {
      const speaker = row.querySelector(".event-header strong")?.textContent.trim() || "";
      const minute = (row.querySelector(".event-header time")?.getAttribute("datetime") || "").slice(0, 16);
      const role = row.classList.contains("user") ? "user" : "other";
      row.classList.toggle("is-continued", Boolean(previous && minute && previous.speaker === speaker && previous.minute === minute && previous.role === role));
      previous = { speaker, minute, role };
    }
  };
  groupRuns();

  function load(until = "") {
    if (loading) return loading.then(loaded => loaded && until && !document.getElementById(until) ? load(until) : loaded);
    const sentinel = more();
    if (!sentinel) return Promise.resolve(false);
    const url = new URL(sentinel.dataset.url, location.href);
    url.searchParams.set("offset", sentinel.dataset.next);
    if (until) url.searchParams.set("until", until.replace(/^event-/, ""));
    const text = sentinel.querySelector(".conversation-more-text");
    const retry = sentinel.querySelector("[data-conversation-retry]");
    text.textContent = "Loading more…";
    retry.hidden = true;
    loading = fetch(url, { headers: { Accept: "text/html" } })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.text();
      })
      .then((html) => {
        const fragment = document.createRange().createContextualFragment(html);
        if (typeof formatLocalTimes === "function") formatLocalTimes(fragment);
        // Messages that arrive while the reader waits at the end settle in (the first eight, staggered) so
        // new content reads as added; ones that arrive out of view simply appear.
        if (sentinel.getBoundingClientRect().top < window.innerHeight) {
          [...fragment.querySelectorAll(".event-row")].slice(0, 8).forEach((row, index) => {
            row.classList.add("is-arriving");
            row.style.setProperty("--arrive-index", index);
          });
        }
        sentinel.replaceWith(fragment);
        if (typeof formatMessageTimes === "function") formatMessageTimes(document);
        groupRuns();
        watch();
        return true;
      })
      .catch(() => {
        text.textContent = "Couldn't load the rest of the conversation.";
        retry.hidden = false;
        return false;
      })
      .finally(() => { loading = null; });
    return loading;
  }

  timeline.addEventListener("click", (event) => {
    if (!event.target.closest("[data-conversation-retry]")) return;
    const retry = destination ? choose(destination.id, destination.start) : load();
    retry.then(() => idle(fill));
  });
  // Background paging must not consume a failed jump before Retry.
  const awaitingRetry = () => !!timeline.querySelector("[data-conversation-retry]:not([hidden])");
  const watcher = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => { if (!awaitingRetry() && entries.some((entry) => entry.isIntersecting)) load(); }, { rootMargin: "1200px 0px" })
    : null;
  function watch() {
    const sentinel = more();
    if (sentinel && watcher) watcher.observe(sentinel);
  }
  watch();
  const idle = (callback) => ("requestIdleCallback" in window ? requestIdleCallback(callback, { timeout: 500 }) : setTimeout(callback, 50));
  const fill = () => {
    if (!more() || awaitingRetry() || timeline.querySelectorAll(".event-row").length >= FILL_LIMIT) return;
    load().then((loaded) => { if (loaded) idle(fill); });
  };
  idle(fill);

  // Locating a message: scroll it under the sticky header and outline it briefly so the eye lands on it.
  async function locate(id, start) {
    const request = { id, start };
    destination = request;
    if (!document.getElementById(id)) await load(id);
    if (destination !== request) return;
    const target = document.getElementById(id);
    if (!target) {
      if (awaitingRetry()) more().scrollIntoView({ block: "nearest" });
      else destination = null;
      return;
    }
    // A target at the current end of the page cannot reach the top; load what follows it first.
    const below = () => document.documentElement.scrollHeight - (target.getBoundingClientRect().top + window.scrollY);
    while (more() && below() < window.innerHeight) {
      if (!(await load())) break;
    }
    if (destination !== request) return;
    destination = null;
    // Bringing Retry into view can make a long jump look like a nearby
    // one. Keep the original distance as well as the remaining distance.
    const top = target.getBoundingClientRect().top;
    const far = Math.max(Math.abs(top), Math.abs(top + window.scrollY - start)) > window.innerHeight * 2;
    target.scrollIntoView({ behavior: reduced() || far ? "auto" : "smooth", block: "start" });
    timeline.querySelector(".is-located")?.classList.remove("is-located");
    void target.offsetWidth;
    target.classList.add("is-located");
    if (location.hash !== "#" + id) (window.LocalBrainNavigation || history).replaceState(history.state, "", "#" + id);
  }

  const nav = document.querySelector("[data-reader-jumps]");
  const list = nav?.querySelector(".reader-jump-list");
  const links = nav ? [...nav.querySelectorAll("a[data-reader-jump]")] : [];
  let current = null;
  let frame = 0;
  // A link from another page and an explicit choice in Questions own the
  // same position. A short conversation can show its last message on
  // arrival even when the reader requested a question in the middle.
  let chosen = null, settling = false, settledAt = null, settleTimer = 0;
  const offset = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--shell-sticky-offset")) || 0;

  const show = (active) => {
    if (!active || active === current) return;
    current?.removeAttribute("aria-current");
    active.setAttribute("aria-current", "location");
    current = active;
    const box = list.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.top < box.top || item.bottom > box.bottom) {
      list.scrollTop += item.top - box.top - (box.height - item.height) / 2;
    }
  };
  const mark = () => {
    if (chosen || !links.length) return;
    // The current question is the last loaded one whose start has passed a reading line near the top;
    // at the end of a fully loaded page it is the last question in view.
    const end = !more() && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const line = end ? window.innerHeight : offset() + window.innerHeight / 4;
    let active = links[0];
    for (const link of links) {
      const target = document.getElementById(link.dataset.readerJump);
      if (!target || target.getBoundingClientRect().top > line) break;
      active = link;
    }
    show(active);
  };
  const release = () => {
    chosen = null;
    timeline.querySelector(".is-located")?.classList.remove("is-located");
  };
  // A reader can interrupt a smooth jump before it settles. Only keep
  // the choice if the page actually stopped at that question.
  const settle = () => {
    settling = true;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      settling = false;
      settledAt = window.scrollY;
      const box = document.getElementById(chosen.dataset.readerJump)?.getBoundingClientRect();
      if (!box || box.bottom <= offset() || box.top >= window.innerHeight) {
        release();
        mark();
      }
    }, 160);
  };
  async function choose(id, start = window.scrollY) {
    chosen = links.find(link => link.dataset.readerJump === id);
    settling = false;
    settledAt = null;
    clearTimeout(settleTimer);
    show(chosen);
    await locate(id, start);
    if (chosen?.dataset.readerJump === id) settle();
  }
  nav?.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-reader-jump]");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    choose(link.dataset.readerJump);
  });
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(mark);
  };
  window.addEventListener("scroll", () => {
    if (chosen && settling) settle();
    else if (chosen && settledAt !== null && Math.abs(window.scrollY - settledAt) > 2) release();
    schedule();
  }, { passive: true });
  window.addEventListener("resize", schedule);
  if (location.hash.startsWith("#event-")) {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); }
    catch { /* A malformed fragment has no message to locate. */ }
    if (id) choose(id);
  }
  mark();
})();

// Reader rail tabs (form-archive tab-strip): "Questions" and "References" share the sticky rail, so the
// second list never waits below the first. Every Session opens on "Questions"; arrow keys, Home and End
// move between tabs. Without this script both lists stay visible one after the other.
(() => {
  const rail = document.querySelector("[data-reader-rail]");
  const tablist = rail?.querySelector("[data-reader-rail-tabs]");
  if (!tablist) return;
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  if (panels.some((panel) => !panel)) return;
  // One underline travels to the chosen tab by transform alone: it takes the new tab's size at once,
  // starts scaled to the old one and settles (taste-skill tab layer); the first placement does not move.
  const indicator = document.createElement("span");
  indicator.className = "reader-rail-indicator";
  indicator.setAttribute("aria-hidden", "true");
  tablist.append(indicator);
  let placed = null;
  const place = (tab) => {
    const next = { left: tab.offsetLeft, width: tab.offsetWidth };
    indicator.style.width = `${next.width}px`;
    indicator.style.transform = `translateX(${next.left}px)`;
    if (placed && (placed.left !== next.left || placed.width !== next.width) && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const styles = getComputedStyle(document.documentElement);
      indicator.animate(
        [{ transform: `translateX(${placed.left}px) scaleX(${placed.width / next.width})` }, { transform: `translateX(${next.left}px)` }],
        { duration: parseFloat(styles.getPropertyValue("--motion-overlay-duration")) || 240, easing: styles.getPropertyValue("--motion-ease-scene").trim() || "ease-in-out" },
      );
    }
    placed = next;
  };
  panels.forEach((panel, index) => {
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tabs[index].id);
    panel.tabIndex = -1;
  });
  function select(tab, { focus = false } = {}) {
    tabs.forEach((candidate, index) => {
      const selected = candidate === tab;
      candidate.setAttribute("aria-selected", String(selected));
      candidate.tabIndex = selected ? 0 : -1;
      panels[index].hidden = !selected;
    });
    place(tab);
    if (focus) tab.focus();
    // A list shown again keeps the question being read in view.
    const current = panels[tabs.indexOf(tab)].querySelector('a[aria-current="location"]');
    const list = current?.closest(".reader-jump-list");
    if (current && list) list.scrollTop = current.offsetTop - list.offsetTop - (list.clientHeight - current.offsetHeight) / 2;
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      const positions = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 };
      if (!(event.key in positions)) return;
      event.preventDefault();
      select(tabs[positions[event.key]], { focus: true });
    });
  });
  rail.classList.add("is-tabbed");
  tablist.hidden = false;
  select(tabs[0]);
  tablist.classList.add("has-indicator");
  window.addEventListener("resize", () => { placed = null; place(tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0]); });
})();

// Find in references: past ten references the list gets one find field above it, outside its scroll, so a
// reader narrows a long list to the few that match instead of scanning it (a filter field, not a dropdown,
// for a long list). It matches each reference's name, place and address; Escape clears it. While a query is
// active "Show N more" stays open, so no match waits behind it, and it closes again once the query clears.
(() => {
  const panel = document.getElementById("reader-panel-related");
  const scroll = panel?.querySelector(".session-related-context-scroll");
  const items = panel ? [...panel.querySelectorAll(".related-material-item")] : [];
  if (!scroll || items.length <= 10) return;
  const haystack = new Map(items.map((item) => [item, [
    item.querySelector(".related-material-name")?.textContent,
    item.querySelector(".related-material-context")?.textContent,
    item.getAttribute("href"),
  ].filter(Boolean).join(" ").toLowerCase()]));
  const field = document.createElement("label");
  field.className = "related-find-field";
  const icon = typeof pixelIcon === "function" ? pixelIcon("manage_search") : null;
  if (icon) field.append(icon);
  const name = document.createElement("span");
  name.className = "sr-only";
  name.textContent = "Find in references";
  const input = document.createElement("input");
  input.type = "search";
  input.placeholder = `Find in ${items.length} references`;
  input.autocomplete = "off";
  input.spellcheck = false;
  field.append(name, input);
  // The status stays in the page while empty so a screen reader hears each new count.
  const status = document.createElement("p");
  status.className = "related-find-status";
  status.setAttribute("role", "status");
  const bar = document.createElement("div");
  bar.className = "related-find";
  bar.append(field, status);
  scroll.before(bar);
  panel.classList.add("has-related-find");
  const disclosures = [...panel.querySelectorAll(".related-material-disclosure")];
  let finding = false;
  const apply = () => {
    const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const active = words.length > 0;
    if (active !== finding) {
      finding = active;
      panel.classList.toggle("is-finding", active);
      disclosures.forEach((details) => {
        if (active) {
          details.dataset.wasOpen = String(details.open);
          details.open = true;
        } else {
          details.open = details.dataset.wasOpen === "true";
          delete details.dataset.wasOpen;
        }
      });
    }
    let shown = 0;
    items.forEach((item) => {
      const match = words.every((word) => haystack.get(item).includes(word));
      item.hidden = !match;
      if (match) shown += 1;
    });
    panel.querySelectorAll(".related-material-kind-section, .related-material-group").forEach((section) => {
      section.hidden = active && !section.querySelector(".related-material-item:not([hidden])");
    });
    status.textContent = !active ? "" : shown ? `${shown} of ${items.length}` : "No references match";
    scroll.scrollTop = 0;
  };
  input.addEventListener("input", apply);
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !input.value) return;
    event.preventDefault();
    event.stopPropagation();
    input.value = "";
    apply();
  });
})();

// A long Subsession list shows its first three rows whole and scrolls within itself past them, so the conversation
// below stays within reach; a list of three or fewer keeps its full height. Where three rows would take more than
// half the window (rows wrap at narrow widths), it shows two. The list's own bottom hairline takes the place of the
// last shown row's, so the edge never doubles. Rows are measured; without script the whole list shows.
(() => {
  const list = document.querySelector(".reader-flat .subsession-list");
  if (!list || list.children.length <= 3) return;
  let fitted = 0;
  const fit = () => {
    const heights = [...list.children].slice(0, 3).map((row) => row.getBoundingClientRect().height);
    const rule = parseFloat(getComputedStyle(list.children[0]).borderBottomWidth) || 0;
    // The list's height includes its own top and bottom hairlines.
    const style = getComputedStyle(list);
    const frame = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
    const through = (rows) => heights.slice(0, rows).reduce((sum, value) => sum + value, 0) - rule + frame;
    let rows = 3;
    while (rows > 2 && through(rows) > window.innerHeight / 2) rows -= 1;
    const height = Math.round(through(rows));
    if (!height || height === fitted) return;
    fitted = height;
    list.style.setProperty("--subsession-fit", `${height}px`);
  };
  list.classList.add("is-bounded");
  fit();
  window.addEventListener("resize", () => requestAnimationFrame(fit));
  document.fonts?.ready.then(fit);
})();

// The sticky rail ends on screen wherever it stands: beside the title it is shorter, once it sticks under the
// header it takes the view's height, so the end of either list never waits below the fold.
// Back to top (NN/g guidelines): one labelled command in the lower right, shown in a Session longer than four
// screens once the reader has gone a screen and a half into it. It returns to the page start and moves focus there, as a command, so
// the browser's Back still leaves the page. Where it shares the rail's column, the rail ends above it.
(() => {
  const rail = document.querySelector("[data-reader-rail]");
  const button = document.querySelector("[data-back-to-top]");
  if (!rail && !button) return;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  let fitted = "";
  const fit = () => {
    if (!rail) return;
    const style = getComputedStyle(rail);
    // Narrow layouts place the rail in the page flow, where it keeps its full length.
    const value = style.position === "sticky" ? (() => {
      const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--space-section")) || 24;
      const box = rail.getBoundingClientRect();
      let end = window.innerHeight - gap;
      if (button && !button.hidden) {
        const command = button.getBoundingClientRect();
        if (command.left < box.right && command.right > box.left) end = Math.min(end, command.top - gap / 2);
      }
      // At the page end the rail is pushed up past its sticky line; it keeps the height it had there.
      return `${Math.max(0, Math.round(end - Math.max(box.top, parseFloat(style.top) || 0)))}px`;
    })() : "";
    if (value === fitted) return;
    fitted = value;
    if (value) rail.style.setProperty("--rail-fit", value);
    else rail.style.removeProperty("--rail-fit");
  };
  // NN/g: worth it on pages longer than four screens; shorter Sessions never show it.
  const toggle = () => {
    const long = document.documentElement.scrollHeight > window.innerHeight * 4;
    const hide = !long || window.scrollY <= window.innerHeight * 1.5;
    if (button && button.hidden !== hide) button.hidden = hide;
  };
  let frame = 0;
  const update = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { toggle(); fit(); });
  };
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  document.fonts?.ready.then(update);
  button?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
    document.getElementById("main-content")?.focus({ preventScroll: true });
  });
  toggle();
  fit();
})();
