// Search boxes: animated placeholder and submit without a page reload.
(function () {
  var words = ["programs", "courses", "hostel", "fees", "faculty"];
  document.querySelectorAll("[data-search]").forEach(function (form) {
    var input = form.querySelector("input");
    var cap = /Programs/.test(input.placeholder);
    var n = 0;
    setInterval(function () {
      if (document.activeElement === input || input.value) return;
      n = (n + 1) % words.length;
      var w = cap ? words[n][0].toUpperCase() + words[n].slice(1) : words[n];
      input.placeholder = "Search “" + w + "”";
    }, 2600);
    // Clicking anywhere on the bar (icon, padding) opens it for typing; Escape closes it.
    form.addEventListener("click", function (e) { if (e.target !== input) input.focus(); });
    input.addEventListener("keydown", function (e) { if (e.key === "Escape") input.blur(); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q) { input.focus(); return; }
      input.blur();
      input.value = "";
      input.placeholder = "Searching for “" + q + "”…";
    });
  });
})();
