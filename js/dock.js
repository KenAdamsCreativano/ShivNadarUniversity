// Quick-action dock: fixed 20px above the visible bottom edge; hidden while the footer (or a [data-dock-stop] section) is on screen.
(function () {
  var dock = document.querySelector("[data-dock]");
  var footer = document.querySelector(".footer, [data-dock-stop]");
  if (!dock) return;

  // Mobile browser bars can make the fixed containing block taller than the visible area; offset by the difference.
  // Skipped while pinch-zoomed (that shrinks the visible area, not the layout) and for sub-2px zoom rounding.
  function place() {
    dock.style.bottom = "";
    var vv = window.visualViewport;
    if (vv && Math.abs(vv.scale - 1) > 0.01) return;
    var gap = parseFloat(getComputedStyle(dock).bottom) || 0;
    var visible = vv ? vv.height : document.documentElement.clientHeight;
    dock.style.bottom = "0px";
    var extra = dock.getBoundingClientRect().bottom - visible;
    dock.style.bottom = Math.abs(extra) < 2 ? "" : (gap + extra) + "px";
  }
  place();
  window.addEventListener("resize", place);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", place);

  if (footer && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      dock.classList.toggle("is-hidden", entries[0].isIntersecting);
    }).observe(footer);
  }
})();
