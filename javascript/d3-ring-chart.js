// ---------------------------------------------------------------------------
// Interactive D3 ring map — adapted from JusGu/uwatering (MIT).
// ---------------------------------------------------------------------------
(function () {
  "use strict";

  const DESKTOP_BP = 821;
  const charts = new Map();

  const COLORS = {
    bg: "#F8F7F5",
    node: "#B8B6B4",
    highlight: "#C10841",
    edge: "#E2DFDC",
    label: "#17376A",
    statsBg: "#17376A",
  };

  function matchesSite(site, term) {
    if (!term) return true;
    const t = term.toLowerCase();
    return (
      String(site.name).toLowerCase().includes(t) ||
      String(site.year).toLowerCase().includes(t) ||
      fuzzyMatch(t, site.website)
    );
  }

  function makeGraph(containerId) {
    if (charts.has(containerId)) return charts.get(containerId);

    const container = document.getElementById(containerId);
    if (!container || !window.d3 || typeof webringData === "undefined") return null;

    const rawSites = webringData.sites || [];
    if (!rawSites.length) return null;

    const sites = rawSites.map((site, index) => ({
      ...site,
      id: `node-${index}`,
    }));

    let width = Math.max(container.clientWidth, 260);
    let height = Math.max(container.clientHeight, 180);
    const nodeRadius = 8;

    // Seed nodes along a tilted infinity / ribbon curve so the ring settles
    // into an organic, dynamic loop that fills the wider rectangle naturally.
    const rx = width * 0.4;
    const ry = height * 0.34;
    const tilt = -0.14;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    sites.forEach((site, index) => {
      const t = (index / sites.length) * Math.PI * 2;
      const denom = 1 + Math.sin(t) * Math.sin(t);
      const px = (rx * Math.cos(t)) / denom;
      const py = (ry * Math.sin(t) * Math.cos(t)) / denom + Math.sin(t * 2) * ry * 0.28;
      // Rotate slightly for a natural flowing diagonal feel.
      site.x = width / 2 + px * cosT - py * sinT;
      site.y = height / 2 + px * sinT + py * cosT;
      site.vx = 0;
      site.vy = 0;
    });

    const linkDistance = Math.max(
      76,
      Math.min(115, (width + height) / Math.max(sites.length * 0.72, 1))
    );

    const svg = d3
      .select(container)
      .html("")
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .style("background-color", COLORS.bg)
      .style("display", "block")
      .style("cursor", "move");

    const g = svg.append("g");

    const zoom = d3
      .zoom()
      .scaleExtent([0.2, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    const links = sites.map((site, index) => ({
      source: site.id,
      target: sites[(index + 1) % sites.length].id,
    }));

    const link = g
      .append("g")
      .selectAll("line")
      .data(links)
      .enter()
      .append("line")
      .attr("stroke", COLORS.edge)
      .attr("stroke-width", 1.2);

    const node = g
      .append("g")
      .selectAll("g")
      .data(sites)
      .enter()
      .append("g")
      .style("cursor", "pointer")
      .call(
        d3
          .drag()
          .on("start", dragstarted)
          .on("drag", dragged)
          .on("end", dragended)
      );

    node
      .append("circle")
      .attr("r", nodeRadius)
      .attr("fill", COLORS.node)
      .on("mouseover", function () {
        d3.select(this).attr("fill", COLORS.highlight);
        svg.style("cursor", "pointer");
      })
      .on("mouseout", function (event, d) {
        const term = currentTerm();
        const active = term && matchesSite(d, term);
        d3.select(this).attr("fill", active ? COLORS.highlight : COLORS.node);
        svg.style("cursor", "move");
      })
      .on("click", (event, d) => {
        window.location.href = resolveSiteHref(d.website);
      });

    node.append("title").text((d) => `${d.name} (${d.year}) — ${formatUrl(d.website)}`);

    node
      .append("text")
      .attr("dx", 12)
      .attr("dy", 4)
      .text((d) => formatUrl(d.website))
      .attr("fill", COLORS.label)
      .attr("font-family", '"latin-mono-cond-oblique", "latin-mono-regular", ui-monospace, monospace')
      .attr("font-style", "italic")
      .attr("font-size", "11.5px")
      .attr("pointer-events", "none");

    const simulation = d3
      .forceSimulation(sites)
      .force(
        "link",
        d3
          .forceLink(links)
          .id((d) => d.id)
          .distance(linkDistance)
          .strength(0.75)
      )
      .force("charge", d3.forceManyBody().strength(-110))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(nodeRadius * 2.6))
      .alphaDecay(0.025)
      .velocityDecay(0.42);

    simulation.on("tick", () => {
      link
        .attr("x1", (d) => d.source.x)
        .attr("y1", (d) => d.source.y)
        .attr("x2", (d) => d.target.x)
        .attr("y2", (d) => d.target.y);
      node.attr("transform", (d) => `translate(${d.x},${d.y})`);
    });

    const statsBackground = svg
      .append("rect")
      .attr("fill", COLORS.statsBg)
      .attr("opacity", 0.55)
      .attr("x", 8)
      .attr("y", 8)
      .attr("rx", 4)
      .attr("ry", 4);

    const statsDisplay = svg
      .append("text")
      .attr("x", 16)
      .attr("y", 25)
      .attr("fill", "#FFFFFF")
      .attr("font-family", '"latin-mono-cond-oblique", "latin-mono-regular", ui-monospace, monospace')
      .attr("font-style", "italic")
      .attr("font-size", "14px");

    function currentTerm() {
      const input = document.getElementById("search") || document.getElementById("search-mobile");
      return (input ? input.value : "").trim().toLowerCase();
    }

    function updateStats(term) {
      const total = sites.length;
      const count = term ? sites.filter((site) => matchesSite(site, term)).length : 0;
      const label = term ? `Sites: ${total}  |  Highlighted: ${count}` : `Sites: ${total}`;
      statsDisplay.text(label);
      // getBBox is more accurate than getComputedTextLength for mixed fonts
      let textWidth;
      try {
        textWidth = statsDisplay.node().getBBox().width;
      } catch (e) {
        textWidth = statsDisplay.node().getComputedTextLength();
      }
      statsBackground
        .attr("width", Math.ceil(textWidth) + 20)
        .attr("height", 24);
    }

    function fitToView() {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      node.each((d) => {
        if (typeof d.x !== "number" || typeof d.y !== "number") return;
        minX = Math.min(minX, d.x - 40);
        minY = Math.min(minY, d.y - 30);
        maxX = Math.max(maxX, d.x + 120);
        maxY = Math.max(maxY, d.y + 30);
      });

      if (!isFinite(minX)) return;

      const spanX = Math.max(maxX - minX, 1);
      const spanY = Math.max(maxY - minY, 1);
      const scale = Math.max(0.25, Math.min(1.3, Math.min(width / spanX, height / spanY) * 0.88));
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      svg
        .transition()
        .duration(600)
        .call(
          zoom.transform,
          d3.zoomIdentity
            .translate(width / 2, height / 2)
            .scale(scale)
            .translate(-centerX, -centerY)
        );
    }

    function highlight(term) {
      const t = (term || "").trim().toLowerCase();
      node.selectAll("circle").attr("fill", (d) => {
        if (!t) return COLORS.node;
        return matchesSite(d, t) ? COLORS.highlight : COLORS.node;
      });
      updateStats(t);

      if (!t) {
        fitToView();
        return;
      }

      const matching = node.filter((d) => matchesSite(d, t));
      if (matching.empty()) return;

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      matching.each((d) => {
        if (typeof d.x !== "number" || typeof d.y !== "number") return;
        minX = Math.min(minX, d.x - 60);
        minY = Math.min(minY, d.y - 40);
        maxX = Math.max(maxX, d.x + 140);
        maxY = Math.max(maxY, d.y + 40);
      });
      if (!isFinite(minX)) return;

      const spanX = Math.max(maxX - minX, 1);
      const spanY = Math.max(maxY - minY, 1);
      const scale = Math.max(0.35, Math.min(1.4, Math.min(width / spanX, height / spanY) * 0.85));
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      svg
        .transition()
        .duration(550)
        .call(
          zoom.transform,
          d3.zoomIdentity
            .translate(width / 2, height / 2)
            .scale(scale)
            .translate(-centerX, -centerY)
        );
    }

    function dragstarted(event, d) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      svg.style("cursor", "grabbing");
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event, d) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      svg.style("cursor", "move");
      d.fx = null;
      d.fy = null;
    }

    let fitted = false;
    simulation.on("end", () => {
      if (!fitted) {
        fitted = true;
        fitToView();
      }
    });

    setTimeout(() => {
      if (!fitted) {
        fitted = true;
        fitToView();
      }
    }, 1500);

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const nextW = Math.max(container.clientWidth, 240);
        const nextH = Math.max(container.clientHeight, 160);
        if (nextW === width && nextH === height) return;
        width = nextW;
        height = nextH;
        svg.attr("viewBox", `0 0 ${width} ${height}`);
        updateStats(currentTerm());
        simulation.force("center", d3.forceCenter(width / 2, height / 2));
        simulation.alpha(0.25).restart();
        fitToView();
      }, 160);
    });

    updateStats(currentTerm());
    const chart = { highlight, fitToView };
    charts.set(containerId, chart);

    // If a search term was already applied before this chart was built, sync it now.
    const existingTerm = currentTerm();
    if (existingTerm) highlight(existingTerm);

    return chart;
  }

  function initDesktop() {
    if (window.innerWidth >= DESKTOP_BP) makeGraph("chart-container");
  }

  function initMobile() {
    makeGraph("chart-container-mobile");
  }

  function update(term) {
    charts.forEach((chart) => chart.highlight(term));
  }

  window.NEDRing = { initDesktop, initMobile, update };
})();
