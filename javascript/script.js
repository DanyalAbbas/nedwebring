// ---------------------------------------------------------------------------
// NED CSIT Webring — directory, search, prev/next routing and mobile drawer.
// Adapted from JusGu/uwatering (MIT).
// ---------------------------------------------------------------------------
(function () {
  "use strict";

  const DESKTOP_BP = 821;
  const sites = (typeof webringData !== "undefined" && webringData.sites) || [];

  const els = {
    list: document.getElementById("webring-list"),
    desktopSearch: document.getElementById("search"),
    mobileSearch: document.getElementById("search-mobile"),
    emptyState: document.getElementById("empty-state"),
    emptyQuery: document.getElementById("empty-query"),
    clearSearch: document.getElementById("clear-search"),
    drawer: document.getElementById("mobile-drawer"),
    drawerToggle: document.getElementById("ring-toggle"),
    drawerLabel: document.getElementById("ring-toggle-label"),
    overlay: document.getElementById("redirect-overlay"),
    overlayText: document.getElementById("redirect-text"),
  };

  function siteMatches(site, query) {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      String(site.name).toLowerCase().includes(q) ||
      String(site.year).toLowerCase().includes(q) ||
      fuzzyMatch(q, site.website)
    );
  }

  function renderList(rawQuery) {
    if (!els.list) return;
    els.list.innerHTML = "";

    const query = (rawQuery || "").trim();
    const hasQuery = query.length > 0;
    let matchCount = 0;
    let firstMatchEl = null;

    sites.forEach((site) => {
      const isMatch = hasQuery && siteMatches(site, query);
      if (isMatch) matchCount += 1;

      const row = document.createElement("div");
      row.className = "site-row" + (isMatch ? " is-match" : "");
      row.setAttribute("role", "listitem");

      if (isMatch && !firstMatchEl) firstMatchEl = row;

      const name = document.createElement("span");
      name.className = "site-name";
      name.textContent = site.name;

      const year = document.createElement("span");
      year.className = "site-year";
      year.textContent = site.year;

      const link = document.createElement("a");
      link.className = "site-url";
      link.href = resolveSiteHref(site.website);
      link.textContent = formatUrl(site.website);

      row.append(name, year, link);
      els.list.appendChild(row);
    });

    if (els.emptyState) {
      els.emptyState.hidden = !(hasQuery && matchCount === 0);
      if (els.emptyQuery) els.emptyQuery.textContent = `"${query}"`;
    }

    if (firstMatchEl) {
      window.setTimeout(() => {
        firstMatchEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    }
  }

  function applySearch(rawQuery) {
    const value = rawQuery || "";
    if (els.desktopSearch && els.desktopSearch.value !== value) {
      els.desktopSearch.value = value;
    }
    if (els.mobileSearch && els.mobileSearch.value !== value) {
      els.mobileSearch.value = value;
    }
    renderList(value);
    if (window.NEDRing) window.NEDRing.update(value.trim());
  }

  // --- prev / next navigation ----------------------------------------------

  function showRedirect(message) {
    if (!els.overlay) return;
    if (els.overlayText) els.overlayText.textContent = message;
    els.overlay.hidden = false;
  }

  function navigateWebring() {
    // Supports #your-site?nav=prev or #your-site?nav=next
    const rawHash = window.location.hash.slice(1);
    if (!rawHash) return false;

    let decoded;
    try {
      decoded = decodeURIComponent(rawHash);
    } catch (err) {
      decoded = rawHash;
    }

    const qIndex = decoded.indexOf("?");
    if (qIndex === -1) return false;

    const currentSite = decoded.slice(0, qIndex);
    const params = new URLSearchParams(decoded.slice(qIndex + 1));
    const nav = (params.get("nav") || "").replace(/\/+$/, "").trim().toLowerCase();
    if (nav !== "next" && nav !== "prev") return false;
    if (!sites.length) return false;

    const normalizedCurrent = formatUrl(currentSite).toLowerCase();

    // Exact normalised match first, then fall back to a unique fuzzy match.
    let currIndex = sites.findIndex(
      (site) => formatUrl(site.website).toLowerCase() === normalizedCurrent
    );
    if (currIndex === -1) {
      const fuzzy = sites
        .map((site, index) => ({ site, index }))
        .filter(({ site }) => fuzzyMatch(currentSite, site.website));
      if (fuzzy.length === 1) {
        currIndex = fuzzy[0].index;
      }
    }

    if (currIndex === -1) {
      showRedirect(`site "${formatUrl(currentSite)}" not found in the webring...`);
      window.setTimeout(() => {
        window.location.replace("./");
      }, 1800);
      return true;
    }

    const step = nav === "next" ? 1 : -1;
    const nextIndex = (currIndex + step + sites.length) % sites.length;
    const nextSite = sites[nextIndex];
    if (!nextSite) return false;

    showRedirect("redirecting...");
    window.location.replace(resolveSiteHref(nextSite.website));
    return true;
  }

  // --- hash routing ---------------------------------------------------------

  function handleHash() {
    if (navigateWebring()) return;

    const rawHash = window.location.hash.slice(1);
    if (!rawHash) {
      applySearch("");
      return;
    }

    let decoded;
    try {
      decoded = decodeURIComponent(rawHash);
    } catch (err) {
      decoded = rawHash;
    }

    // Do not treat real in-page anchors (#sites) as search queries.
    if (document.getElementById(decoded)) return;
    if (decoded === "join") return;

    applySearch(decoded);
  }

  // --- mobile drawer --------------------------------------------------------

  function setDrawer(open) {
    if (!els.drawer || !els.drawerToggle) return;
    els.drawer.hidden = !open;
    els.drawerToggle.setAttribute("aria-expanded", String(open));
    if (els.drawerLabel) els.drawerLabel.textContent = open ? "CLOSE" : "MORE INFO";
    const icon = els.drawerToggle.querySelector("img");
    if (icon) {
      icon.src = open ? "./webAssets/icons/close.svg" : "./webAssets/icons/expand.svg";
    }
    if (open && window.NEDRing) window.NEDRing.initMobile();
  }

  // --- events ---------------------------------------------------------------

  function bindEvents() {
    [els.desktopSearch, els.mobileSearch].filter(Boolean).forEach((input) => {
      input.addEventListener("input", (event) => {
        applySearch(event.target.value);
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          applySearch("");
          input.blur();
        }
      });
    });

    if (els.clearSearch) {
      els.clearSearch.addEventListener("click", () => {
        applySearch("");
        const active = window.innerWidth >= DESKTOP_BP ? els.desktopSearch : els.mobileSearch;
        if (active) active.focus();
      });
    }

    if (els.drawerToggle) {
      els.drawerToggle.addEventListener("click", () => {
        setDrawer(els.drawer ? els.drawer.hidden : false);
      });
    }

    document.addEventListener("keydown", (event) => {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

      if (event.key === "/" && !typing) {
        event.preventDefault();
        const active = window.innerWidth >= DESKTOP_BP ? els.desktopSearch : els.mobileSearch;
        if (active) {
          active.focus();
          active.select();
        }
      }

      if (event.key === "Escape" && els.drawer && !els.drawer.hidden) {
        setDrawer(false);
      }
    });

    window.addEventListener("hashchange", handleHash);
    window.addEventListener("pageshow", (event) => {
      if (event.persisted && els.overlay) els.overlay.hidden = true;
    });

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth >= DESKTOP_BP && window.NEDRing) {
          window.NEDRing.initDesktop();
        }
      }, 180);
    });
  }

  function logConsoleMessage() {
    console.log(
      "%c↗ NED CSIT Webring" +
        "\n\n%cBuilt for CSIT students at NEDUET, Karachi. Adapted from JusGu/uwatering.",
      "font-size: 16px; font-weight: bold; color: #b52828;",
      "font-size: 13px; color: #4f587c;"
    );
  }

  function init() {
    if (navigateWebring()) return;

    renderList("");
    bindEvents();
    logConsoleMessage();

    if (window.location.hash) {
      handleHash();
    }

    if (window.NEDRing && window.innerWidth >= DESKTOP_BP) {
      window.NEDRing.initDesktop();
    } else if (window.NEDRing && window.innerWidth < DESKTOP_BP) {
      window.NEDRing.initMobile();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
