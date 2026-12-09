// Campus map: category filters, zoom buttons, drag-to-pan when zoomed, N resets.
// Desktop zooms with a transform; mobile (under 768px) scrolls the map natively.
(function () {
  var map = document.querySelector("[data-map]");
  if (!map) return;
  var stage = map.querySelector("[data-map-stage]");
  var pins = map.querySelectorAll(".pin");
  var filters = map.querySelectorAll("[data-filter]");
  var scroller = map.querySelector("[data-map-scroller]");
  var mq = matchMedia("(max-width: 767px)");
  var scale = 1, x = 0, y = 0, MIN = 1, MAX = 2.5, baseH = 0;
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
  }
  map.querySelectorAll("[data-map-zoom]").forEach(function (b) {
    b.addEventListener("click", function () {
      scale = Math.max(MIN, Math.min(MAX, scale + Number(b.dataset.mapZoom) * 0.5));
      apply();
    });
  });
  map.querySelector("[data-map-reset]").addEventListener("click", function () {
    scale = 1; x = y = 0; apply();
    if (scrolling()) centre();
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
    scale = 1; x = y = 0;
    stage.style.transform = stage.style.height = map.style.cursor = "";
    if (scroller) scroller.style.overflowY = "";
    if (!scrolling()) return;
    baseH = map.clientHeight;
    var img = stage.querySelector("img");
    if (img.complete) centre(); else img.addEventListener("load", centre, { once: true });
  }
  setMode();
  mq.addEventListener("change", setMode);
  if (scroller) scroller.addEventListener("scroll", function () { map.classList.add("is-scrolled"); }, { once: true });

  // Desktop: drag to pan while zoomed.
  var drag = null;
  stage.addEventListener("pointerdown", function (e) {
    if (scrolling() || scale === 1 || e.target.closest(".pin")) return;
    drag = { sx: e.clientX - x, sy: e.clientY - y };
    stage.setPointerCapture(e.pointerId);
    stage.style.transition = "none";
  });
  stage.addEventListener("pointermove", function (e) {
    if (!drag) return;
    x = e.clientX - drag.sx; y = e.clientY - drag.sy; apply();
  });
  function end() { drag = null; stage.style.transition = ""; }
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("dragstart", function (e) { e.preventDefault(); });
})();
