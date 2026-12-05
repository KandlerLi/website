(function () {
  var btn = document.getElementById("snow-toggle");
  if (!btn || !window.requestAnimationFrame) return;

  var canvas = null;
  var ctx = null;
  var flakes = [];
  var frame = 0;
  var color = "#fff";

  function makeFlake(anywhere) {
    return {
      x: Math.random() * window.innerWidth,
      y: anywhere ? Math.random() * window.innerHeight : -20,
      size: 8 + Math.random() * 14,
      speed: 0.4 + Math.random() * 1.2,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.005 + Math.random() * 0.015,
      glyph: Math.random() < 0.7 ? "❄" : "*"
    };
  }

  function resize() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function tick() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.speed;
      f.sway += f.swaySpeed;
      var x = f.x + Math.sin(f.sway) * 20;
      if (f.y > h + 20) flakes[i] = makeFlake(false);
      ctx.font = f.size + "px sans-serif";
      ctx.fillText(f.glyph, x, f.y);
    }
    frame = window.requestAnimationFrame(tick);
  }

  function start() {
    canvas = document.createElement("canvas");
    canvas.className = "snow";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    color = getComputedStyle(document.documentElement).getPropertyValue("--snow").trim() || "#fff";
    resize();
    window.addEventListener("resize", resize);
    var count = Math.min(80, Math.round(window.innerWidth / 15));
    flakes = [];
    for (var i = 0; i < count; i++) flakes.push(makeFlake(true));
    tick();
  }

  function stop() {
    window.cancelAnimationFrame(frame);
    window.removeEventListener("resize", resize);
    canvas.remove();
    canvas = null;
  }

  btn.addEventListener("click", function () {
    var on = !canvas;
    if (on) start();
    else stop();
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });

  // The flake color comes from the theme, so pick it up again when the theme toggle flips it.
  new MutationObserver(function () {
    if (canvas) color = getComputedStyle(document.documentElement).getPropertyValue("--snow").trim() || "#fff";
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
