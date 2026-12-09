// Header announcement ticker: slides in from the side on auto-advance, arrows and dots.
(function () {
  document.querySelectorAll("[data-ticker]").forEach(function (root) {
    var slides = Array.prototype.slice.call(root.querySelectorAll(".ticker__slide"));
    var dotsWrap = root.querySelector("[data-ticker-dots]");
    var i = 0, timer;
    var dots = slides.map(function (_, n) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Announcement " + (n + 1));
      b.addEventListener("click", function () { go(n, n < i ? -1 : 1); });
      dotsWrap && dotsWrap.appendChild(b);
      return b;
    });

    function go(n, dir) {
      var next = (n + slides.length) % slides.length;
      if (next !== i) {
        var incoming = slides[next], outgoing = slides[i];
        // Park the incoming slide on the side it enters from, then let both slide.
        incoming.style.transition = "none";
        incoming.style.transform = "translateX(" + (dir * 100) + "%)";
        void incoming.offsetWidth;
        incoming.style.transition = incoming.style.transform = "";
        incoming.classList.add("is-active");
        outgoing.classList.remove("is-active");
        outgoing.style.transform = "translateX(" + (-dir * 100) + "%)";
        i = next;
      }
      dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); });
      clearInterval(timer);
      timer = setInterval(function () { go(i + 1, 1); }, 5000);
    }

    root.querySelector("[data-ticker-prev]").addEventListener("click", function () { go(i - 1, -1); });
    root.querySelector("[data-ticker-next]").addEventListener("click", function () { go(i + 1, 1); });
    root.addEventListener("mouseenter", function () { clearInterval(timer); });
    root.addEventListener("mouseleave", function () { go(i, 1); });
    go(0, 1);
  });
})();
