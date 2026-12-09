// News & events filter chips. On desktop, visible cards are re-flowed across the columns so a filter leaves no gaps.
(function () {
  var root = document.querySelector("[data-news]");
  if (!root) return;
  var chips = root.querySelectorAll("[data-filter]");
  var cols = Array.prototype.slice.call(root.querySelectorAll(".news__col"));
  var empty = root.querySelector("[data-news-empty]");

  // Reading order is row by row across the columns.
  var cards = [];
  var rows = Math.max.apply(null, cols.map(function (c) { return c.children.length; }));
  for (var r = 0; r < rows; r++) cols.forEach(function (c) { if (c.children[r]) cards.push(c.children[r]); });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.dataset.filter, shown = 0;
      var reflow = cols.length > 1 && !document.body.classList.contains("is-mobile");
      chips.forEach(function (c) {
        c.classList.toggle("is-active", c === chip);
        c.setAttribute("aria-pressed", String(c === chip));
      });
      cards.forEach(function (card) {
        var hide = f !== "all" && card.dataset.type !== f;
        card.classList.toggle("is-hidden", hide);
        if (reflow && !hide) cols[shown % cols.length].appendChild(card);
        if (!hide) shown++;
      });
      if (reflow) {
        cards.forEach(function (card) { if (card.classList.contains("is-hidden")) cols[0].insertBefore(card, cols[0].firstChild); });
        cols.forEach(function (c) { c.classList.toggle("is-empty", !c.querySelector(".news-card:not(.is-hidden)")); });
      }
      if (empty) empty.hidden = shown > 0;
    });
  });
})();
