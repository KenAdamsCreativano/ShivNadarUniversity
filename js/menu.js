// Full-screen menu: open/close, section panels (hover on desktop, tap-to-expand on mobile), school accordions.
(function () {
  var menu = document.querySelector("[data-mega]");
  if (!menu) return;
  var openers = document.querySelectorAll("[data-menu-open]");
  var items = Array.prototype.slice.call(menu.querySelectorAll("[data-mega-target]"));
  var mq = matchMedia("(max-width: 767px)");
  function isMobile() { return mq.matches; }
  // Each panel's home on desktop; on mobile a panel moves under its item.
  var homes = items.map(function (it) { var p = document.getElementById(it.dataset.megaTarget); return { panel: p, parent: p.parentNode }; });
  var lastOpener = null;

  function setOpen(open) {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    menu.inert = !open;
    document.body.classList.toggle("no-scroll", open);
    openers.forEach(function (b) { b.setAttribute("aria-expanded", String(open)); });
    if (open) menu.querySelector(".mega__close").focus();
    else if (lastOpener) lastOpener.focus();
  }

  // Show one section panel; on mobile the panel moves under its item and a second tap collapses it.
  function select(item, toggle) {
    var already = item.classList.contains("is-active");
    items.forEach(function (it) {
      var on = it === item && !(toggle && already);
      var panel = document.getElementById(it.dataset.megaTarget);
      it.classList.toggle("is-active", on);
      it.setAttribute("aria-expanded", String(on));
      panel.hidden = !on;
      if (isMobile() && on) it.after(panel);
    });
  }

  items.forEach(function (it) {
    it.addEventListener("click", function () { select(it, isMobile()); });
    it.addEventListener("mouseenter", function () { if (!isMobile()) select(it); });
    it.addEventListener("focus", function () { if (!isMobile()) select(it); });
  });

  // Place panels for the current layout, keeping the active section open.
  function layout() {
    if (!isMobile()) homes.forEach(function (h) { h.parent.appendChild(h.panel); });
    var active = menu.querySelector(".mega__item.is-active") || (!isMobile() && items[0]);
    if (active) select(active);
  }
  if (isMobile()) layout();
  mq.addEventListener("change", layout);

  // One open school at a time inside a panel.
  menu.querySelectorAll("[data-mega-acc]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.closest(".mega__panel").querySelectorAll("[data-mega-acc]").forEach(function (b) {
        var on = b === btn && open;
        b.setAttribute("aria-expanded", String(on));
        document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
      });
    });
  });

  openers.forEach(function (b) {
    b.addEventListener("click", function () { lastOpener = b; setOpen(true); });
  });
  menu.querySelectorAll("[data-menu-close]").forEach(function (b) {
    b.addEventListener("click", function () { setOpen(false); });
  });
  menu.addEventListener("click", function (e) {
    if (e.target.closest(".mega__links a, .mega__explore")) setOpen(false);
  });

  document.addEventListener("keydown", function (e) {
    if (!menu.classList.contains("is-open")) return;
    if (e.key === "Escape") { setOpen(false); return; }
    if (e.key !== "Tab") return;
    // Keep keyboard focus inside the open menu.
    var f = Array.prototype.filter.call(menu.querySelectorAll("a, button"), function (el) { return el.offsetParent !== null; });
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();
