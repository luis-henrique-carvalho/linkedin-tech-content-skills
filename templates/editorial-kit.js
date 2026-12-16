/**
 * Editorial Chrome + Deterministic SVG Motion Deep Module for linkedin-tech-content-skills.
 * Owns:
 *  - Dynamic SVG badge measurement via getBBox() + getComputedTextLength()
 *  - Canonical footer rendering across 800x1000 infographics and 1080x1350 carousels
 *  - Deterministic dashed tracks, halo packets, node pulses, and arrival ripples
 */
(function (global) {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const AUTHOR_NAME = "Seu Nome";
  const AUTHOR_ROLE = "• Engenharia de Software";

  function alignInlineBadges(doc = document) {
    const badges = doc.querySelectorAll("[data-badge-after]");
    for (const bg of badges) {
      const targetId = bg.getAttribute("data-badge-after");
      const textId = bg.getAttribute("data-badge-text");
      const target = targetId ? doc.getElementById(targetId) : null;
      const txt = textId ? doc.getElementById(textId) : null;
      if (!target || !txt || typeof target.getBBox !== "function") continue;

      const centerWidth = Number(bg.getAttribute("data-badge-center") || 0);
      const padX = Number(bg.getAttribute("data-badge-pad") || 12);
      const gap = Number(bg.getAttribute("data-badge-gap") || 10);
      const pBox = target.getBBox();
      const tLen = txt.getComputedTextLength();
      const badgeW = Math.ceil(tLen + padX * 2);
      if (centerWidth > 0 && target.getAttribute("text-anchor") !== "middle") {
        const totalW = pBox.width + gap + badgeW;
        const startX = Math.round((centerWidth - totalW) / 2);
        target.setAttribute("x", String(startX));
      }
      const nextBox = target.getBBox();
      const badgeX = Math.round(nextBox.x + nextBox.width + gap);

      bg.setAttribute("x", String(badgeX));
      bg.setAttribute("width", String(badgeW));
      txt.setAttribute("x", String(badgeX + badgeW / 2));
    }
  }

  function mountSvgFooter(doc = document) {
    const host = doc.getElementById("editorial-footer");
    if (!host) return;
    const tag = host.getAttribute("data-tag") || "ENGENHARIA";
    const authorName = host.getAttribute("data-author") || AUTHOR_NAME;
    const authorRole = host.getAttribute("data-role") || AUTHOR_ROLE;
    const themeAttr = host.getAttribute("data-theme") || "";
    const isObsidian = themeAttr === "terminal" || themeAttr === "obsidian";
    const isEmerald = themeAttr === "terminal-emerald";
    while (host.firstChild) host.removeChild(host.firstChild);

    const rect = doc.createElementNS(SVG_NS, "rect");
    rect.setAttribute("x", "0");
    rect.setAttribute("y", "950");
    rect.setAttribute("width", "800");
    rect.setAttribute("height", "50");
    rect.setAttribute("fill", isObsidian ? "#0b0c0f" : isEmerald ? "#080b0a" : "#191b23");

    const line = doc.createElementNS(SVG_NS, "line");
    line.setAttribute("x1", "0");
    line.setAttribute("y1", "950");
    line.setAttribute("x2", "800");
    line.setAttribute("y2", "950");
    line.setAttribute("stroke", isObsidian ? "#222632" : isEmerald ? "#1d2925" : "#313444");
    line.setAttribute("stroke-width", "1.5");

    const brand = doc.createElementNS(SVG_NS, "text");
    brand.setAttribute("x", "36");
    brand.setAttribute("y", "981");
    brand.setAttribute("font-size", "15");

    const nameSpan = doc.createElementNS(SVG_NS, "tspan");
    nameSpan.setAttribute("font-weight", "700");
    nameSpan.setAttribute("fill", isObsidian ? "#f8fafc" : isEmerald ? "#f4f7f5" : "#f8f8f2");
    nameSpan.textContent = authorName + " ";

    const roleSpan = doc.createElementNS(SVG_NS, "tspan");
    roleSpan.setAttribute("font-weight", "400");
    roleSpan.setAttribute("fill", isObsidian ? "#94a3b8" : isEmerald ? "#8ca39a" : "#8be9fd");
    roleSpan.textContent = authorRole;

    brand.appendChild(nameSpan);
    brand.appendChild(roleSpan);

    const tagEl = doc.createElementNS(SVG_NS, "text");
    tagEl.setAttribute("x", "764");
    tagEl.setAttribute("y", "981");
    tagEl.setAttribute("text-anchor", "end");
    tagEl.setAttribute("font-size", "14.5");
    tagEl.setAttribute("font-weight", "600");
    tagEl.setAttribute("fill", isObsidian ? "#f97316" : isEmerald ? "#34d399" : "#bd93f9");
    tagEl.setAttribute("class", "mono");
    tagEl.textContent = tag;

    host.appendChild(rect);
    host.appendChild(line);
    host.appendChild(brand);
    host.appendChild(tagEl);
  }

  function mountCarouselFooters(doc = document) {
    const slides = Array.from(doc.querySelectorAll("section.slide"));
    const total = slides.length;
    if (!total) return;

    slides.forEach((slide, idx) => {
      let footer = slide.querySelector(".footer");
      if (!footer) {
        footer = doc.createElement("div");
        footer.className = "footer";
        slide.appendChild(footer);
      }
      const pageLabel = footer.getAttribute("data-page") || `${idx + 1}/${total}`;
      const authorName = footer.getAttribute("data-author") || AUTHOR_NAME;
      const authorRole = footer.getAttribute("data-role") || AUTHOR_ROLE;
      footer.innerHTML = "";

      const brand = doc.createElement("div");
      brand.className = "footer-brand";
      brand.textContent = `${authorName} `;

      const span = doc.createElement("span");
      span.textContent = authorRole;
      brand.appendChild(span);

      const page = doc.createElement("div");
      page.className = "footer-page";
      page.textContent = pageLabel;

      footer.appendChild(brand);
      footer.appendChild(page);
    });
  }

  function mountCanonicalFooters(doc = document) {
    mountSvgFooter(doc);
    mountCarouselFooters(doc);
  }

  function initPacketEngine(tracks, options) {
    mountCanonicalFooters(document);
    alignInlineBadges(document);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => alignInlineBadges(document));
    }

    const opts = Object.assign(
      {
        containerId: "packets",
        strokeColor: "#1c1e27",
        strokeWidth: 1.8,
        durationMs: 4500,
        dashCycle: 22,
      },
      options || {}
    );

    const packetsLayer = document.getElementById(opts.containerId);
    if (!packetsLayer || !Array.isArray(tracks) || tracks.length === 0) return;
    while (packetsLayer.firstChild) packetsLayer.removeChild(packetsLayer.firstChild);

    const dots = [];
    const dashPaths = [];
    const ripples = [];
    const nodeHighlights = [];

    for (const track of tracks) {
      const pathEl = document.getElementById(track.id);
      if (!pathEl) continue;

      const totalLength = pathEl.getTotalLength();
      const count = track.count || 2;
      const offset = track.offset || 0;
      const radius = track.r || 6;
      const dashSpeed = track.dashSpeed !== undefined ? track.dashSpeed : 2;

      if (dashSpeed !== 0) {
        dashPaths.push({ pathEl, dashSpeed, dashCycle: track.dashCycle || opts.dashCycle });
      }

      for (let i = 0; i < count; i++) {
        const phase = (offset + i / count) % 1;

        const halo = document.createElementNS(SVG_NS, "circle");
        halo.setAttribute("r", String(radius + 4.5));
        halo.setAttribute("fill", track.color);
        halo.setAttribute("opacity", "0.22");
        packetsLayer.appendChild(halo);

        const circle = document.createElementNS(SVG_NS, "circle");
        circle.setAttribute("r", String(radius));
        circle.setAttribute("fill", track.color);
        circle.setAttribute("stroke", track.stroke || opts.strokeColor);
        circle.setAttribute("stroke-width", String(track.strokeWidth || opts.strokeWidth));
        packetsLayer.appendChild(circle);

        dots.push({ pathEl, totalLength, circle, halo, phase });
      }
    }

    if (Array.isArray(opts.nodes)) {
      for (const n of opts.nodes) {
        const el = document.getElementById(n.id);
        if (!el) continue;
        nodeHighlights.push({
          el,
          at: n.at || 0.5,
          width: n.width || 0.22,
          baseStrokeOpacity: parseFloat(el.getAttribute("stroke-opacity") || "1"),
          baseStrokeWidth: parseFloat(el.getAttribute("stroke-width") || "1.6"),
        });
      }
    }

    if (Array.isArray(opts.ripples)) {
      for (const rp of opts.ripples) {
        const ring = document.createElementNS(SVG_NS, "circle");
        ring.setAttribute("cx", String(rp.cx));
        ring.setAttribute("cy", String(rp.cy));
        ring.setAttribute("fill", "none");
        ring.setAttribute("stroke", rp.color || "#50fa7b");
        ring.setAttribute("stroke-width", "2.2");
        packetsLayer.appendChild(ring);
        ripples.push({
          ring,
          at: rp.at || 0.5,
          span: rp.span || 0.35,
          minR: rp.minR || 10,
          maxR: rp.maxR || 32,
        });
      }
    }

    function wrapDist(a, b) {
      const d = Math.abs(a - b);
      return Math.min(d, 1 - d);
    }

    global.renderAt = function renderAt(t) {
      const norm = ((t % 1) + 1) % 1;

      for (const dp of dashPaths) {
        dp.pathEl.setAttribute("stroke-dashoffset", (-norm * dp.dashCycle * dp.dashSpeed).toFixed(2));
      }

      for (const d of dots) {
        const u = (norm + d.phase) % 1;
        const pt = d.pathEl.getPointAtLength(u * d.totalLength);
        d.circle.setAttribute("cx", pt.x.toFixed(2));
        d.circle.setAttribute("cy", pt.y.toFixed(2));
        d.halo.setAttribute("cx", pt.x.toFixed(2));
        d.halo.setAttribute("cy", pt.y.toFixed(2));
        const edge = Math.min(u, 1 - u) * 6;
        const op = Math.min(1, Math.max(0.15, edge));
        d.circle.setAttribute("opacity", op.toFixed(2));
        d.halo.setAttribute("opacity", (op * 0.28).toFixed(2));
      }

      for (const nh of nodeHighlights) {
        const dist = wrapDist(norm, nh.at);
        const pulse = Math.max(0, 1 - dist / nh.width);
        nh.el.setAttribute("stroke-opacity", Math.min(1, nh.baseStrokeOpacity + pulse * 0.55).toFixed(2));
        nh.el.setAttribute("stroke-width", (nh.baseStrokeWidth + pulse * 1.6).toFixed(2));
      }

      for (const rp of ripples) {
        const elapsed = (norm - rp.at + 1) % 1;
        if (elapsed <= rp.span) {
          const p = elapsed / rp.span;
          rp.ring.setAttribute("r", (rp.minR + (rp.maxR - rp.minR) * p).toFixed(2));
          rp.ring.setAttribute("opacity", ((1 - p) * 0.8).toFixed(2));
        } else {
          rp.ring.setAttribute("opacity", "0");
        }
      }
    };

    global.renderAt(0.18);

    if (typeof navigator !== "undefined" && !navigator.webdriver && typeof requestAnimationFrame === "function") {
      let start = null;
      function tick(ts) {
        if (start === null) start = ts;
        global.renderAt(((ts - start) % opts.durationMs) / opts.durationMs);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  }

  function initEditorialScene(config = {}) {
    mountCanonicalFooters(document);
    alignInlineBadges(document);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => alignInlineBadges(document));
    }
    if (config.tracks) {
      initPacketEngine(config.tracks, config.options);
    }
  }

  function easeInOutCubic(u) {
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  function placeOnPath(el, path, rawU, options = {}) {
    if (!el || !path || rawU < 0 || rawU > 1) {
      if (el) el.setAttribute("opacity", "0");
      return;
    }
    const eased = options.eased !== false;
    const rotate = options.rotate !== false;
    const u = eased ? easeInOutCubic(rawU) : rawU;
    const len = path.getTotalLength();
    const pt = path.getPointAtLength(u * len);
    let transform = `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)})`;
    if (rotate) {
      const pt2 = path.getPointAtLength(Math.min(len, u * len + 2));
      const angle = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * (180 / Math.PI);
      transform += ` rotate(${angle.toFixed(1)})`;
    }
    const fade = Math.min(1, rawU * 7, (1 - rawU) * 7);
    el.setAttribute("transform", transform);
    el.setAttribute("opacity", fade.toFixed(3));
  }

  global.EditorialKit = {
    AUTHOR_NAME,
    AUTHOR_ROLE,
    alignInlineBadges,
    mountCanonicalFooters,
    initEditorialScene,
    initPacketEngine,
    easeInOutCubic,
    placeOnPath,
  };
  global.initEditorialScene = initEditorialScene;
  global.initPacketEngine = initPacketEngine;

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        mountCanonicalFooters(document);
        alignInlineBadges(document);
      });
    } else {
      mountCanonicalFooters(document);
      alignInlineBadges(document);
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
