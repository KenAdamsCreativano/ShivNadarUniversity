// School switcher in the school-page header: the school name opens a list of all five schools.
(function () {
  var root = document.querySelector("[data-school-switch]");
  if (!root) return;
  var btn = root.querySelector("button");
  var menu = root.querySelector(".school-switch__menu");
  var links = [].slice.call(menu.querySelectorAll("a"));

  function open(focusFirst) {
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    root.classList.add("is-open");
    if (focusFirst) (menu.querySelector("[aria-current]") || links[0]).focus();
  }
  function close(refocus) {
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    root.classList.remove("is-open");
    if (refocus) btn.focus();
  }

  btn.addEventListener("click", function () { menu.hidden ? open(false) : close(false); });
  btn.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); open(true); }
  });
  menu.addEventListener("keydown", function (e) {
    var i = links.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); links[(i + 1) % links.length].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) close(true); });
  document.addEventListener("click", function (e) { if (!root.contains(e.target)) close(false); });
  root.addEventListener("focusout", function (e) { if (e.relatedTarget && !root.contains(e.relatedTarget)) close(false); });
})();
