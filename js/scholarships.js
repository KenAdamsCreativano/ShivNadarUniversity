// Scholarship finder: story cards feed a live, flippable pass (content from the SNU Chennai scholarship brief).
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var SPORTS = ["Athletics", "Badminton", "Basketball", "Chess", "Cricket", "Squash", "Table Tennis", "Lawn Tennis", "Football"];
  var ARENA = [
    { id: "form4", code: "Form 4", label: "School", sub: "SGFI / CBSE · 1st yr", pct: 14 },
    { id: "form3", code: "Form 3", label: "University", sub: "AIU medal · 2nd yr+", pct: 42 },
    { id: "form2", code: "Form 2", label: "State / UT", sub: "State rep / UT", pct: 71 },
    { id: "form1", code: "Form 1", label: "International", sub: "Full UG waiver", pct: 100 }
  ];
  var CARDS = [
    { id: "walkin", label: "Top-10 Board Ranker", title: "Walk in - Walk out", tab: "Walk-in-Walk-out", icon: "i-medal", pill: "100% Tuition · All 4 Yrs",
      hook: function () { return "Ranked in the Top 10 of my Class 12 State or Central Board."; },
      note: function (st) { return st === "senior" ? "Awarded at Year 1 entry; continues with zero backlogs." : ""; } },
    { id: "merit", label: "Exam Achiever", title: "Merit Scholarship", tab: "Merit", icon: "i-book-check", pill: "All UG Programs",
      hook: function (st) { return st === "first_year" ? "Aiming for top marks in the SNUCEE entrance exam." : "Scored top marks in last year’s university exams."; },
      note: function () { return ""; } },
    { id: "mcm", label: "Need Fee Support", title: "Merit cum means", tab: "Merit-cum-Means", icon: "i-banknote-check", pill: "Up to 100% Full Cover",
      hook: function () { return "Strong academics + need support for Tuition, Hostel, or Transport."; },
      note: function () { return ""; } },
    { id: "sports", label: "Competitive Athlete", title: "Sports Scholarship", tab: "Sports", icon: "i-trophy", pill: "Up to 100% or Cash Grant",
      hook: function () { return "Competed at School, University, State, or International level."; },
      note: function () { return ""; } }
  ];
  var state = { stage: "first_year", selected: ["merit"], active: "merit", flipped: false, sport: "Badminton", other: false, arena: "form1", f2: "waiver", ticks: {} };
  var DESK = "Sports verification with Dr. P. Balaji (+91 94441 39220)";

  function cover(t, h, tr, c) { return { tuition: t, hostel: h, transport: tr, cash: c }; }
  // The pass content for one track, from the official criteria
  function payload(id) {
    var fy = state.stage === "first_year", sp = state.sport;
    if (id === "walkin") return { key: "walkin", track: "Walk-in-Walk-out Scholarship", tag: "Class 12 Top-10 Ranker",
      notice: fy ? "" : "Granted at 1st-year entry; continues across your degree with zero backlogs.",
      benefit: "100% Tuition Fee Waiver", sub: "Covers the full UG program duration", cover: cover(1, 0, 0, 0),
      who: "Top 10 rank holders in any State or Central Board Class 12 exam.", proof: "Official rank certificate issued by the Examination Board.", renew: "Maintain zero backlogs throughout the UG program.",
      checks: ["Official Top-10 rank certificate from the State / Central Board", "Plus Two (Class 12) official marksheet", "Zero academic backlogs maintained every semester"] };
    if (id === "merit") return { key: "merit", track: "Merit Scholarship", tag: fy ? "First-Year SNUCEE Track" : "Senior Academic Track", notice: "",
      benefit: "Merit-Based Tuition Award", sub: "Open to All University UG Programs", cover: cover(1, 0, 0, 0),
      who: fy ? "First-year students based on marks scored in SNUCEE." : "Senior students based on marks in the preceding year’s exams.",
      proof: fy ? "SNU Chennai Entrance Exam (SNUCEE) score record." : "Preceding year’s SNU Chennai exam records.", renew: "Evaluated and granted by the Scholarship Committee.",
      checks: [fy ? "SNUCEE entrance exam scorecard" : "Preceding year university exam transcript", "UG admission / enrolment in any SNU Chennai degree", "Scholarship Committee merit evaluation"] };
    if (id === "mcm") return { key: "mcm", track: "Merit-cum-Means Scholarship", tag: "Academic + Economic Need", notice: "",
      benefit: "Up to 100% Full Fee Waiver", sub: "Covers Tuition, Hostel & Transport charges", cover: cover(1, 1, 1, 0),
      who: "Academically deserving students with demonstrated economic need.", proof: "Academic marks and verified family economic-need documents.", renew: "Zero backlogs; false information draws strict disciplinary action.",
      checks: ["SNUCEE / Class 12 or university academic records", "Verified family economic-need documents", "Signed authenticity declaration (zero backlogs required)"] };
    if (state.other) return { key: "sports_other", track: "Sports Scholarship", tag: "Unlisted sport", sports: true,
      notice: "Only the 9 listed sports are covered. Contact Dr. P. Balaji for special queries.",
      benefit: "Pick an Approved Sport", sub: SPORTS.join(", "), cover: cover(0, 0, 0, 0),
      who: "Competitors in SNU Chennai’s 9 approved sports.", proof: "Official federation / board certificates (Forms 1 to 4).", renew: "Zero backlogs and active university sports play.",
      checks: ["Pick one of the 9 approved sports", "Check your certificate form with Dr. P. Balaji", "Maintain zero academic backlogs"] };
    var base = { track: "Sports Scholarship · " + sp, sports: true, notice: "" };
    if (state.arena === "form1") return Object.assign(base, { key: "sports_f1", tag: sp + " · Form 1 · International",
      benefit: "100% Tuition Fee Waiver", sub: "Full UG duration (International, Form 1)", cover: cover(1, 0, 0, 0),
      who: "International " + sp + " representatives.", proof: "Verified international representation certificate (Form 1).", renew: "Zero backlogs and active sports play throughout the UG program.",
      checks: ["Form 1 international certificate in " + sp, DESK, "Zero backlogs and active university team play"] });
    if (state.arena === "form2") {
      var w = state.f2 === "waiver";
      return Object.assign(base, { key: "sports_f2", tag: sp + " · Form 2 · National / State / UT",
        benefit: w ? "100% 1-Year Tuition Waiver" : "Specified Cash Sum", sub: w ? "Renewable annually (State reps & UT medalists)" : "Official grant for UT representatives (Form 2)",
        cover: cover(w, 0, 0, !w), who: w ? "State representatives and UT medalists in " + sp + "." : "Union Territory representatives in " + sp + ".",
        proof: "Official National / State / UT certificate (Form 2).", renew: "Renewable with zero backlogs and active sports play.",
        checks: ["Form 2 State / UT certificate in " + sp, DESK, "Zero backlogs and active university sports play"] });
    }
    if (state.arena === "form3") return Object.assign(base, { key: "sports_f3", tag: sp + " · Form 3 · University (AIU)",
      notice: fy ? "Form 3 applies from 2nd year onwards, after winning an AIU inter-university medal." : "",
      benefit: "Specified 1-Year Grant", sub: "For AIU inter-university medalists (2nd yr+)", cover: cover(0, 0, 0, 1),
      who: "AIU inter-university medalists in " + sp + " (2nd yr+).", proof: "Official AIU medalist certificate (Form 3).", renew: "1-year grant; needs zero backlogs and active play.",
      checks: ["Form 3 AIU medalist certificate in " + sp, "Endorsement by Physical Director Dr. P. Balaji", "2nd year+ enrolment with zero backlogs"] });
    return Object.assign(base, { key: "sports_f4", tag: sp + " · Form 4 · School (SGFI / CBSE)",
      notice: fy ? "" : "Form 4 is awarded at 1st-year entry, to SGFI reps and CBSE medalists.",
      benefit: "1st-Year Waiver / Cash Award", sub: "For SGFI representatives & CBSE medalists", cover: cover(1, 0, 0, 1),
      who: "SGFI reps and CBSE medalists in " + sp + " (1st yr).", proof: "Official SGFI representation or CBSE medal certificate (Form 4).", renew: "1st-year award; continue via Form 2 / 3 with zero backlogs.",
      checks: ["Form 4 SGFI / CBSE certificate in " + sp, "Verification by Physical Director Dr. P. Balaji", "Zero academic backlogs and active sports play"] });
  }

  var cardsEl = $("[data-cards]"), front = $("[data-front]"), back = $("[data-back]"), flipper = $("[data-flipper]");
  var icon = function (id, w, h) { return '<svg width="' + (w || 20) + '" height="' + (h || w || 20) + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; };

  function renderCards() {
    var fy = state.stage === "first_year";
    $("[data-stage-label]").textContent = fy ? "Incoming First-Year" : "Current 2nd-Year+";
    $("[data-article]").textContent = fy ? "I’m an" : "I’m a";
    $("[data-stage]").setAttribute("aria-label", "Applicant stage: " + (fy ? "Incoming First-Year" : "Current 2nd-Year+") + ". Click to switch");
    cardsEl.innerHTML = CARDS.map(function (c) {
      var on = state.selected.indexOf(c.id) > -1, note = c.note(state.stage);
      // One card at a time: a radio group, with only the checked card in the tab order
      return '<button type="button" class="sch-card" role="radio" data-card="' + c.id + '" aria-checked="' + on + '" tabindex="' + (on || (!state.selected.length && c === CARDS[0]) ? 0 : -1) + '">' +
        '<span class="sch-card__radio">' + icon(on ? "i-radio-on" : "i-radio-off") + '</span>' +
        '<span class="sch-card__k">' + c.label + '</span><span class="sch-card__t">' + c.title + '</span>' +
        '<span class="sch-card__icon">' + icon(c.icon, 24) + '</span>' +
        '<span class="sch-card__q">“' + c.hook(state.stage) + '”</span><span class="sch-card__pill">' + c.pill + '</span>' +
        (note ? '<span class="sch-card__note">' + note + '</span>' : "") + '</button>';
    }).join("");
  }

  function renderSports() {
    var open = state.selected.indexOf("sports") > -1;
    $("[data-sports]").hidden = !open;
    if (!open) return;
    $("[data-sport-pills]").innerHTML = SPORTS.map(function (s) {
      return '<button type="button" class="sch-pill" data-sport="' + s + '" aria-pressed="' + (!state.other && state.sport === s) + '">' + s + '</button>';
    }).join("") + '<button type="button" class="sch-pill sch-pill--other" data-sport="" aria-pressed="' + state.other + '">Other sport?</button>';
    $("[data-other-alert]").hidden = !state.other;
    $("[data-arena]").classList.toggle("is-dim", state.other);
    var cur = ARENA.filter(function (a) { return a.id === state.arena; })[0];
    $("[data-arena-bar]").style.width = cur.pct + "%";
    $("[data-arena-tag]").textContent = cur.code + " · " + cur.label;
    $("[data-arena-nodes]").innerHTML = ARENA.map(function (a) {
      return '<button type="button" class="sch-node' + (a.pct <= cur.pct ? " is-passed" : "") + '" data-arena-id="' + a.id + '" aria-pressed="' + (a.id === state.arena) + '">' +
        '<small>' + a.code + '</small><strong>' + a.label + '</strong><span>' + a.sub + '</span></button>';
    }).join("");
    $("[data-f2]").hidden = state.other || state.arena !== "form2";
    document.querySelectorAll("[data-f2-tier]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.f2Tier === state.f2)); });
  }

  function renderSwitch() {
    var el = $("[data-switch]"), n = state.selected.length;
    el.hidden = n < 2;
    if (n < 2) return;
    var tabs = n > 1 ? '<div class="sch-switch__tabs" role="group" aria-label="Show a match on the pass">' + state.selected.map(function (id, i) {
      var c = CARDS.filter(function (x) { return x.id === id; })[0];
      return '<button type="button" data-tab="' + id + '" aria-pressed="' + (id === state.active) + '">' + (i + 1) + ". " + c.tab + '</button>';
    }).join("") + '</div>' : "<span></span>";
    el.innerHTML = tabs + '<span class="sch-count">' + n + (n > 1 ? " matches" : " match") + ' unlocked</span>';
  }

  function renderPass() {
    flipper.classList.toggle("is-flipped", state.flipped);
    front.inert = state.flipped; back.inert = !state.flipped;
    if (!state.active) {
      front.innerHTML = '<div class="sch-empty"><span class="sch-chip">Awaiting your story</span><h3 style="margin-top:14px">Pick at least one card</h3><p>Choose an academic achievement, a fee-support need or your sports arena to build your live SNU Chennai scholarship pass.</p></div>';
      back.innerHTML = ""; state.flipped = false; flipper.classList.remove("is-flipped"); fit();
      return;
    }
    var d = payload(state.active), ready = 0;
    var meters = [["Tuition", d.cover.tuition], ["Hostel", d.cover.hostel], ["Transport", d.cover.transport], ["Cash Award", d.cover.cash]].map(function (m) {
      return '<li' + (m[1] ? ' class="is-on"' : "") + '>' + m[0] + (m[1] ? " " + icon("i-tick", 10) : "") + '</li>';
    }).join("");
    front.innerHTML = '<header class="sch-pass__head"><div><p class="sch-pass__k">SNU Chennai <b>|</b> ' + d.tag + '</p><h3>' + d.benefit + '</h3><p class="sch-pass__sub">' + d.sub + '</p></div></header>' +
      '<div class="sch-pass__body">' + (d.notice ? '<p class="sch-notice"><b>Note:</b> ' + d.notice + '</p>' : "") +
      '<p class="sch-pass__h">Coverage Breakdown</p><ul class="sch-meters" aria-label="Coverage">' + meters + '</ul>' +
      '<dl class="sch-facts"><div><dt>Who qualifies:</dt><dd>' + d.who + '</dd></div><div><dt>Proof needed:</dt><dd>' + d.proof + '</dd></div><div><dt>To renew:</dt><dd>' + d.renew + '</dd></div></dl>' +
      '<button type="button" class="sch-cta" data-flip="1">Flip Pass for Checklist &amp; Contacts ' + icon("i-rotate") + '</button></div>';
    var checks = d.checks.map(function (c, i) {
      var on = !!state.ticks[d.key + "_" + i]; if (on) ready++;
      return '<li><label><input type="checkbox" data-tick="' + d.key + "_" + i + '"' + (on ? " checked" : "") + '><span>' + c + '</span></label></li>';
    }).join("");
    back.innerHTML = '<header class="sch-pass__head"><div><p class="sch-pass__k">Document readiness</p><h3>Your readiness checklist</h3></div><button type="button" class="sch-pass__back" data-flip="0">← Flip back</button></header>' +
      '<div class="sch-pass__body"><p class="sch-ready"><span>' + d.track + '</span><span class="sch-count" data-ready>' + ready + "/" + d.checks.length + ' ready</span></p>' +
      '<ul class="sch-checks">' + checks + '</ul>' +
      (d.sports ? '<p class="sch-desk"><b>Sports verification desk:</b> Physical Director Dr. P. Balaji, <a href="tel:+919444139220">+91 94441 39220</a></p>'
                : '<p class="sch-desk"><b>Committee review:</b> evaluated and granted by the Scholarship Committee, solely at SNU Chennai’s discretion.</p>') +
      '<div class="sch-actions"><button type="button" data-share>' + (navigator.share && document.body.classList.contains("is-mobile") ? "Share pass summary" : "Copy pass summary") + '</button>' +
      '<a href="https://www.snuchennai.edu.in/admissions/" target="_blank" rel="noopener">Start UG application ↗</a></div></div>';
    fit();
  }

  // The flipper takes the height of the face that is showing, so a short front leaves no gap
  function fit() { flipper.style.height = (state.flipped ? back : front).offsetHeight + "px"; }
  addEventListener("resize", fit);

  function renderAll() {
    renderCards(); renderSports(); renderSwitch(); renderPass(); updateBar();
    // Phones: tells the CSS which card the pass should follow
    var at = CARDS.findIndex(function (c) { return c.id === state.selected[0]; });
    $(".sch-grid").style.setProperty("--at", at < 0 ? CARDS.length : at);
  }

  // Interactions
  $("[data-stage]").addEventListener("click", function () {
    state.stage = state.stage === "first_year" ? "senior" : "first_year";
    if (state.stage === "senior" && state.arena === "form4") state.arena = "form3";
    else if (state.stage === "first_year" && state.arena === "form3") state.arena = "form4";
    renderAll();
  });
  cardsEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-card]"); if (!b) return;
    pick(b.dataset.card);
  });
  // Arrow keys move the choice between cards, as in any radio group
  cardsEl.addEventListener("keydown", function (e) {
    var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step || !e.target.closest("[data-card]")) return;
    e.preventDefault();
    var i = CARDS.findIndex(function (c) { return c.id === e.target.dataset.card; });
    pick(CARDS[(i + step + CARDS.length) % CARDS.length].id);
  });
  function pick(id) {
    if (state.active === id) return;
    state.selected = [id]; state.active = id; state.flipped = false; renderAll();
    var again = cardsEl.querySelector('[data-card="' + id + '"]'), phone = document.body.classList.contains("is-mobile");
    if (again) again.focus({ preventScroll: phone });
    // Phones: the pass moved, so keep the picked card in view
    if (again && phone) again.scrollIntoView({ block: "nearest" });
  }
  $("[data-sports]").addEventListener("click", function (e) {
    var s = e.target.closest("[data-sport]"), a = e.target.closest("[data-arena-id]"), t = e.target.closest("[data-f2-tier]");
    if (s) { state.other = !s.dataset.sport; if (s.dataset.sport) state.sport = s.dataset.sport; }
    else if (a) state.arena = a.dataset.arenaId;
    else if (t) state.f2 = t.dataset.f2Tier;
    else return;
    state.active = "sports"; state.flipped = false;
    var keep = document.activeElement && document.activeElement.dataset, k = keep && (keep.sport !== undefined ? '[data-sport="' + keep.sport + '"]' : keep.arenaId ? '[data-arena-id="' + keep.arenaId + '"]' : "");
    renderSports(); renderSwitch(); renderPass();
    if (k) { var f = document.querySelector(k); if (f) f.focus(); }
  });
  $("[data-switch]").addEventListener("click", function (e) {
    var b = e.target.closest("[data-tab]"); if (!b) return;
    state.active = b.dataset.tab; state.flipped = false; renderSwitch(); renderPass(); updateBar();
  });
  $(".sch-scene").addEventListener("click", function (e) {
    var f = e.target.closest("[data-flip]");
    if (f) {
      state.flipped = f.dataset.flip === "1";
      flipper.classList.toggle("is-flipped", state.flipped); front.inert = state.flipped; back.inert = !state.flipped;
      fit();
      var to = (state.flipped ? back : front).querySelector("[data-flip]"); if (to) to.focus({ preventScroll: true });
    }
    if (e.target.closest("[data-share]")) share();
  });
  back.addEventListener("change", function (e) {
    var k = e.target.dataset.tick; if (!k) return;
    state.ticks[k] = e.target.checked;
    var d = payload(state.active), n = d.checks.filter(function (c, i) { return state.ticks[d.key + "_" + i]; }).length;
    back.querySelector("[data-ready]").textContent = n + "/" + d.checks.length + " ready";
  });

  // Share on phones, copy everywhere else
  function share() {
    var d = payload(state.active); if (!d) return;
    var text = ["SNU Chennai UG Scholarship Pass: " + d.track + " (" + d.tag + ")", "Benefit: " + d.benefit + " (" + d.sub + ")", "Who qualifies: " + d.who, "Proof needed: " + d.proof, "Renewal: " + d.renew, "Checklist:"]
      .concat(d.checks.map(function (c, i) { return "  " + (state.ticks[d.key + "_" + i] ? "[x] " : "[ ] ") + c; }))
      .concat([d.sports ? "Sports queries: Dr. P. Balaji (+91 94441 39220)" : "Governance: SNU Chennai Scholarship Committee"]).join("\n");
    if (navigator.share && document.body.classList.contains("is-mobile")) { navigator.share({ title: "My SNU Chennai scholarship pass", text: text }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast("Pass summary copied"); }, function () { toast("Couldn’t copy. Select and copy the pass instead"); });
  }
  var toastEl = $("[data-toast]"), toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2400); }

  // Phones: a live match bar sits above the dock until the pass scrolls into view
  var bar = $("[data-matchbar]"), passBelow = true;
  function updateBar() {
    var n = state.selected.length, c = CARDS.filter(function (x) { return x.id === state.active; })[0];
    $("[data-matchbar-text]").innerHTML = n ? "<b>" + n + (n > 1 ? " matches" : " match") + "</b> · " + (c ? c.tab : "") : "";
    showBar();
  }
  function showBar() {
    var show = state.selected.length > 0 && passBelow && document.body.classList.contains("is-mobile") && scrollY > 200;
    if (show === !bar.classList.contains("is-off")) return;
    bar.classList.toggle("is-off", !show); bar.tabIndex = show ? 0 : -1; bar.setAttribute("aria-hidden", String(!show));
  }
  new IntersectionObserver(function (en) { passBelow = !en[0].isIntersecting && en[0].boundingClientRect.top > 0; showBar(); }).observe($("#pass"));
  addEventListener("scroll", showBar, { passive: true });

  // Header search button opens the footer search
  $("[data-focus-search]").addEventListener("click", function (e) { e.preventDefault(); var q = $("#foot-q"); q.scrollIntoView({ block: "center" }); q.focus({ preventScroll: true }); });

  // A link like scholarships.html#sports opens the finder on that track
  var hashId = location.hash.slice(1);
  if (CARDS.some(function (c) { return c.id === hashId; })) { state.selected = [hashId]; state.active = hashId; }
  // Phones open on the first card, Walk in - Walk out
  else if (matchMedia("(max-width: 767px)").matches) { state.selected = ["walkin"]; state.active = "walkin"; }
  renderAll();
  if (CARDS.some(function (c) { return c.id === hashId; })) $("#finder").scrollIntoView();
  if (document.fonts) document.fonts.ready.then(fit);
})();
