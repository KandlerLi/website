(function () {
  // from/to are MM-DD, inclusive; a range may wrap the new year. First match wins.
  var SEASONS = [
    { id: "snow", from: "12-01", to: "01-06", icon: "❄️", glyphs: ["❄", "❄", "*"], max: 80, tint: true },
    { id: "spring", from: "03-20", to: "05-31", icon: "🌸", glyphs: ["🌸"], max: 30, spin: true },
    { id: "summer", from: "06-01", to: "08-31", icon: "🦋", glyphs: ["🦋"], max: 15, rise: true },
    { id: "halloween", from: "10-25", to: "11-01", icon: "🎃", glyphs: ["👻", "🦇", "🎃"], max: 25, rise: true },
    { id: "autumn", from: "09-22", to: "11-15", icon: "🍁", glyphs: ["🍂", "🍁"], max: 30, spin: true }
  ];
  var KEY = "site-effect";

  var btn = document.getElementById("effect-toggle");
  if (!btn || !window.requestAnimationFrame) return;

  function currentSeason() {
    var forced = new URLSearchParams(window.location.search).get("effect");
    var now = new Date();
    var md = ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
    for (var i = 0; i < SEASONS.length; i++) {
      var s = SEASONS[i];
      if (forced) {
        if (s.id === forced) return s;
        continue;
      }
      if (s.from <= s.to ? md >= s.from && md <= s.to : md >= s.from || md <= s.to) return s;
    }
    return null;
  }

  var season = currentSeason();
  if (!season) return;

  var canvas = null;
  var ctx = null;
  var particles = [];
  var frame = 0;
  var color = "#fff";

  function readColor() {
    color = getComputedStyle(document.documentElement).getPropertyValue("--snow").trim() || "#fff";
  }

  function makeParticle(anywhere) {
    var h = window.innerHeight;
    return {
      x: Math.random() * window.innerWidth,
      y: anywhere ? Math.random() * h : season.rise ? h + 20 : -20,
      size: (season.tint ? 8 : 14) + Math.random() * 14,
      speed: 0.4 + Math.random() * 1.2,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.005 + Math.random() * 0.015,
      angle: Math.random() * Math.PI * 2,
      glyph: season.glyphs[Math.floor(Math.random() * season.glyphs.length)]
    };
  }

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
  }

  function tick() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.y += season.rise ? -p.speed : p.speed;
      p.sway += p.swaySpeed;
      if (p.y > h + 20 || p.y < -20) {
        particles[i] = makeParticle(false);
        continue;
      }
      ctx.save();
      ctx.translate(p.x + Math.sin(p.sway) * 20, p.y);
      if (season.spin) ctx.rotate(p.angle + Math.sin(p.sway) * 0.8);
      ctx.font = p.size + "px sans-serif";
      ctx.fillText(p.glyph, 0, 0);
      ctx.restore();
    }
    frame = window.requestAnimationFrame(tick);
  }

  function start() {
    canvas = document.createElement("canvas");
    canvas.className = "effect";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    readColor();
    resize();
    window.addEventListener("resize", resize);
    var count = Math.min(season.max, Math.round(window.innerWidth / 15));
    particles = [];
    for (var i = 0; i < count; i++) particles.push(makeParticle(true));
    tick();
  }

  function stop() {
    window.cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    canvas.remove();
    canvas = null;
  }

  function set(on) {
    if (on === !!canvas) return;
    if (on) start();
    else stop();
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    try {
      if (on) localStorage.setItem(KEY, season.id);
      else localStorage.removeItem(KEY);
    } catch (e) {
      /* ignore -- the choice just won't persist across visits */
    }
  }

  btn.querySelector(".theme-icon").textContent = season.icon;
  btn.hidden = false;
  btn.addEventListener("click", function () {
    set(!canvas);
  });

  // Stored per season, so turning snow on in December doesn't switch on leaves in autumn.
  try {
    if (localStorage.getItem(KEY) === season.id) set(true);
  } catch (e) {
    /* localStorage unavailable -- start off */
  }

  // The snow color comes from the theme, so pick it up again when the theme toggle flips it.
  new MutationObserver(function () {
    if (canvas) readColor();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
