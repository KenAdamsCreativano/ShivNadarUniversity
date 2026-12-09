// Achievements carousel: progress-bar autoplay (pauses on hover), arrows and swipe.
(function () {
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var slides = root.querySelectorAll(".slide");
    var bar = root.querySelector("[data-progress]");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var i = 0;

    root.style.setProperty("--dur", (Number(root.dataset.interval) || 10000) + "ms");

    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        s.classList.toggle("is-active", k === i);
        s.setAttribute("aria-hidden", k === i ? "false" : "true");
      });
      if (reduced || slides.length < 2) return;
      // Restart the bar; its animationend advances to the next slide.
      bar.classList.remove("is-running");
      void bar.offsetWidth;
      bar.classList.add("is-running");
    }

    bar.addEventListener("animationend", function () { show(i + 1); });
    root.querySelector("[data-prev]").addEventListener("click", function () { show(i - 1); });
    root.querySelector("[data-next]").addEventListener("click", function () { show(i + 1); });

    var sx = null;
    root.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
      sx = null;
    });

    show(0);
  });
})();
