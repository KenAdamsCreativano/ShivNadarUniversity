// Campus map: filters, zoom (buttons, ⌘/Ctrl + scroll, pinch, double-click), drag to pan, N resets.
// Desktop zooms with a transform; mobile (under 768px) scrolls the map natively.
// A spot (the clock tower) tilts the map into 3D and raises its photos from the ground.
(function () {
  var map = document.querySelector("[data-map]");
  if (!map) return;
  var stage = map.querySelector("[data-map-stage]");
  var pins = map.querySelectorAll(".pin");
  var filters = map.querySelectorAll("[data-filter]");
  var scroller = map.querySelector("[data-map-scroller]");
  var wheelHint = map.querySelector(".map__wheel-hint");
  var mq = matchMedia("(max-width: 767px)");
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  var scale = 1, x = 0, y = 0, MIN = 1, MAX = 3, baseH = 0;
  function scrolling() { return !!scroller && mq.matches; }

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.dataset.filter;
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      pins.forEach(function (p) {
        var cats = (p.dataset.cat || "").split(" ");
        p.classList.toggle("is-hidden", cat !== "all" && cats.indexOf(cat) === -1);
      });
    });
  });

  function clamp() {
    var maxX = (map.clientWidth * (scale - 1)) / 2, maxY = (map.clientHeight * (scale - 1)) / 2;
    x = Math.max(-maxX, Math.min(maxX, x));
    y = Math.max(-maxY, Math.min(maxY, y));
  }
  function apply() {
    if (scrolling()) return applyScroll();
    clamp();
    stage.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
    map.style.cursor = scale > 1 ? "grab" : "";
    map.classList.toggle("is-zoomed", scale > 1);
  }
  // Zoom keeping the point (cx, cy), in map pixels, under the cursor or fingers.
  function zoomAt(next, cx, cy) {
    next = Math.max(MIN, Math.min(MAX, next));
    if (scrolling()) { scale = next; return apply(); }
    var px = cx - map.clientWidth / 2, py = cy - map.clientHeight / 2;
    x = px - (next * (px - x)) / scale;
    y = py - (next * (py - y)) / scale;
    scale = next;
    apply();
  }
  function local(e) {
    var r = map.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  map.querySelectorAll("[data-map-zoom]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (spot.open) closeSpot(true);
      zoomAt(scale + Number(b.dataset.mapZoom) * 0.5, map.clientWidth / 2, map.clientHeight / 2);
    });
  });
  map.querySelector("[data-map-reset]").addEventListener("click", function () {
    if (spot.open) return closeSpot();
    scale = 1; x = y = 0; apply();
    if (scrolling()) centre();
  });

  // ⌘/Ctrl + scroll and trackpad pinch zoom; a plain scroll keeps scrolling the page.
  var hintTimer;
  if (wheelHint) wheelHint.textContent = "Use " + (isMac ? "⌘" : "Ctrl") + " + scroll to zoom the map";
  map.addEventListener("wheel", function (e) {
    if (scrolling() || spot.open) return;
    if (!e.ctrlKey && !e.metaKey) {
      if (!wheelHint) return;
      map.classList.add("is-wheel-hint");
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () { map.classList.remove("is-wheel-hint"); }, 1400);
      return;
    }
    e.preventDefault();
    var p = local(e);
    stage.style.transition = "none";
    zoomAt(scale * Math.exp(-e.deltaY * 0.01), p[0], p[1]);
    clearTimeout(zoomEnd);
    zoomEnd = setTimeout(function () { stage.style.transition = ""; }, 120);
  }, { passive: false });
  var zoomEnd;

  map.addEventListener("dblclick", function (e) {
    if (scrolling() || spot.open || e.target.closest(".pin, .spot-view, .map__filters, .map__controls")) return;
    var p = local(e);
    zoomAt(scale >= MAX ? 1 : scale + 0.75, p[0], p[1]);
  });

  // Mobile: zoom grows the map height and keeps the centre in view.
  function centre() { scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2; }
  function applyScroll() {
    var mid = (scroller.scrollLeft + scroller.clientWidth / 2) / scroller.scrollWidth;
    var midY = (scroller.scrollTop + scroller.clientHeight / 2) / (scroller.scrollHeight || 1);
    stage.style.height = (baseH * scale) + "px";
    scroller.style.overflowY = scale > 1 ? "auto" : "hidden";
    scroller.scrollLeft = mid * scroller.scrollWidth - scroller.clientWidth / 2;
    scroller.scrollTop = midY * scroller.scrollHeight - scroller.clientHeight / 2;
  }

  // Reset zoom and switch mode when the layout crosses the breakpoint.
  function setMode() {
    if (spot.open) closeSpot(true);
    scale = 1; x = y = 0;
    stage.style.transform = stage.style.height = map.style.cursor = "";
    map.classList.remove("is-zoomed");
    if (scroller) scroller.style.overflowY = "";
    if (!scrolling()) return;
    baseH = map.clientHeight;
    var img = stage.querySelector("img");
    if (img.complete) centre(); else img.addEventListener("load", centre, { once: true });
  }

  // Desktop: drag to pan while zoomed; two fingers pinch to zoom on tablets.
  var drag = null, touches = {}, pinch = null;
  stage.addEventListener("pointerdown", function (e) {
    if (scrolling() || spot.open || e.target.closest(".pin, .spot-view")) return;
    touches[e.pointerId] = local(e);
    var ids = Object.keys(touches);
    if (ids.length === 2) {
      var a = touches[ids[0]], b = touches[ids[1]];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: scale };
      drag = null;
    } else if (scale > 1) {
      drag = { sx: e.clientX - x, sy: e.clientY - y };
    }
    stage.setPointerCapture(e.pointerId);
    stage.style.transition = "none";
  });
  stage.addEventListener("pointermove", function (e) {
    if (!touches[e.pointerId]) return;
    touches[e.pointerId] = local(e);
    var ids = Object.keys(touches);
    if (pinch && ids.length === 2) {
      var a = touches[ids[0]], b = touches[ids[1]];
      zoomAt(pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    } else if (drag) {
      x = e.clientX - drag.sx; y = e.clientY - drag.sy; apply();
    }
  });
  function end(e) {
    delete touches[e.pointerId];
    if (Object.keys(touches).length < 2) pinch = null;
    drag = null; stage.style.transition = "";
  }
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("dragstart", function (e) { e.preventDefault(); });

  /* ---------- Spots: zoom in, tilt the ground, raise the photos ---------- */
  var spot = { open: null };
  var TILT = 54, TILT_EASE = "transform .9s cubic-bezier(.6, .05, .25, 1)";

  function stageTransform(t) {
    return "translate(" + t.tx + "px," + t.ty + "px) rotateX(" + t.rx + "deg) rotateZ(" + t.rz + "deg) scale(" + t.s + ")";
  }
  function boardTransform(t, risen) {
    return "scale(" + ((risen ? 1 : 0.35) / t.s) + ") rotateZ(" + -t.rz + "deg) rotateX(" + (risen ? -t.rx : 0) + "deg)";
  }
  function setPhoto(view, i) {
    var imgs = view.querySelectorAll(".spot-view__photos img"), n = imgs.length;
    view._i = (i + n) % n;
    imgs.forEach(function (img, k) {
      var d = (k - view._i + n) % n;
      img.classList.toggle("is-on", d === 0);
      img.style.setProperty("--d", d);
    });
    view.querySelector("[data-spot-count]").textContent = view._i + 1;
  }

  function openSpot(btn) {
    var view = document.getElementById(btn.dataset.spot);
    var ground = btn.nextElementSibling;
    var W = map.clientWidth, H = map.clientHeight;
    var P = [btn.offsetLeft, btn.offsetTop];
    var from;
    // Restate the current view about the spot, so tilting starts without a jump.
    if (scrolling()) {
      from = { tx: -scroller.scrollLeft, ty: -scroller.scrollTop };
      spot.scroll = [scroller.scrollLeft, scroller.scrollTop];
      scroller.classList.add("is-3d");
      scroller.scrollLeft = scroller.scrollTop = 0;
    } else {
      from = { tx: x + (scale - 1) * (P[0] - W / 2), ty: y + (scale - 1) * (P[1] - H / 2) };
    }
    var s0 = scrolling() ? 1 : scale;
    stage.style.transition = "none";
    stage.style.transformOrigin = P[0] + "px " + P[1] + "px";
    stage.style.transform = stageTransform({ tx: from.tx, ty: from.ty, rx: 0, rz: 0, s: s0 });

    var w = Math.round(Math.min(Math.min(430, H * 0.66) * 0.8, W - 72)), h = Math.round(w / 0.8);
    view.style.width = w + "px"; view.style.height = h + "px";
    view.style.marginLeft = -w / 2 + "px"; view.style.marginTop = -h + "px";
    view.hidden = false;
    setPhoto(view, 0);

    var target = { tx: W / 2 - P[0], ty: H * 0.86 - P[1], rx: TILT, rz: 0, s: scrolling() ? 1.5 : 2.1 };
    // Spots near the image edge: shift sideways so the tilted map still fills the frame
    var sw = stage.offsetWidth, pad = W * 0.12, edge = w / 2 + 24;
    target.tx = Math.min(target.tx, (target.s - 1) * P[0] - pad);
    target.tx = Math.max(target.tx, W - P[0] - target.s * (sw - P[0]) + pad);
    target.tx = Math.min(Math.max(target.tx, edge - P[0]), W - edge - P[0]);   // the photo card stays whole
    view.style.transition = "none";
    view.style.transform = boardTransform(target, false);
    stage.offsetWidth; // apply the start state before animating
    map.classList.add("is-3d");
    btn.setAttribute("aria-expanded", "true");
    stage.style.transition = still.matches ? "none" : TILT_EASE;
    view.style.transition = still.matches ? "none" : "";
    stage.style.transform = stageTransform(target);
    view.style.transform = boardTransform(target, true);

    spot.open = { btn: btn, view: view, ground: ground, target: target, cur: { rx: TILT, rz: 0 }, aim: { rx: TILT, rz: 0 }, from: from, s0: s0 };
    clearTimeout(spot.timer);
    spot.timer = setTimeout(function () {
      if (!spot.open || still.matches) return;
      stage.style.transition = view.style.transition = "none";
      spot.t0 = performance.now();
      spot.raf = requestAnimationFrame(orbit);
    }, 1500);
    setTimeout(function () { var c = view.querySelector("[data-spot-close]"); if (spot.open) c.focus({ preventScroll: true }); }, 400);
  }

  // Follow the pointer around the tower, with a slow sway when idle.
  function orbit(now) {
    var o = spot.open;
    if (!o) return;
    var sway = Math.sin((now - spot.t0) / 2600) * 3;
    o.cur.rx += (o.aim.rx - o.cur.rx) * 0.08;
    o.cur.rz += (o.aim.rz + sway - o.cur.rz) * 0.08;
    var t = { tx: o.target.tx, ty: o.target.ty, rx: o.cur.rx, rz: o.cur.rz, s: o.target.s };
    stage.style.transform = stageTransform(t);
    o.view.style.transform = boardTransform(t, true);
    spot.raf = requestAnimationFrame(orbit);
  }
  map.addEventListener("pointermove", function (e) {
    if (!spot.open) return;
    var p = local(e), nx = p[0] / map.clientWidth - 0.5, ny = p[1] / map.clientHeight - 0.5;
    spot.open.aim.rz = -nx * 22;
    spot.open.aim.rx = TILT - ny * 12;
  });

  function closeSpot(instant) {
    var o = spot.open;
    if (!o) return;
    spot.open = null;
    cancelAnimationFrame(spot.raf);
    clearTimeout(spot.timer);
    var quick = instant || still.matches;
    var t = { tx: o.target.tx, ty: o.target.ty, rx: o.cur.rx, rz: o.cur.rz, s: o.target.s };
    stage.style.transition = quick ? "none" : TILT_EASE;
    o.view.style.transition = quick ? "none" : "";
    o.view.style.transform = boardTransform(t, false);
    map.classList.remove("is-3d");
    o.btn.setAttribute("aria-expanded", "false");
    var mobile = scroller && scroller.classList.contains("is-3d");
    stage.style.transform = stageTransform({ tx: o.from.tx, ty: o.from.ty, rx: 0, rz: 0, s: o.s0 });
    function done() {
      o.view.hidden = true;
      stage.style.transition = "none";
      stage.style.transformOrigin = "";
      if (mobile) {
        scroller.classList.remove("is-3d");
        stage.style.transform = "";
        scroller.scrollLeft = spot.scroll[0]; scroller.scrollTop = spot.scroll[1];
      } else {
        apply();
      }
      stage.offsetWidth;
      stage.style.transition = "";
      if (!instant) o.btn.focus({ preventScroll: true });
    }
    if (quick) done(); else setTimeout(done, 900);
  }

  map.querySelectorAll("[data-spot]").forEach(function (btn) {
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      if (spot.open) return closeSpot();
      openSpot(btn);
    });
  });
  map.querySelectorAll(".spot-view").forEach(function (view) {
    view.addEventListener("click", function (e) {
      var step = e.target.closest("[data-spot-step]");
      if (step) setPhoto(view, view._i + Number(step.dataset.spotStep));
      else if (e.target.closest("[data-spot-close]")) closeSpot();
      else if (e.target.closest(".spot-view__photos")) setPhoto(view, view._i + 1);
    });
  });
  // A click on the ground (not a drag) closes the view.
  var downAt = null;
  map.addEventListener("pointerdown", function (e) { downAt = [e.clientX, e.clientY]; });
  map.addEventListener("click", function (e) {
    if (!spot.open || e.target.closest(".spot-view, .pin--spot, .map__filters, .map__controls")) return;
    if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    closeSpot();
  });
  document.addEventListener("keydown", function (e) {
    if (!spot.open) return;
    if (e.key === "Escape") closeSpot();
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") setPhoto(spot.open.view, spot.open.view._i + (e.key === "ArrowRight" ? 1 : -1));
  });

  setMode();
  mq.addEventListener("change", setMode);
  if (scroller) scroller.addEventListener("scroll", function () { map.classList.add("is-scrolled"); }, { once: true });
})();
