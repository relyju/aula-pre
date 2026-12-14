(() => {
  const hero = document.querySelector(".hero");
  const nav = document.querySelector(".navbar");
  const sections = [...document.querySelectorAll("main > section[id]")];
  const links = [...nav.querySelectorAll(".nav-links a")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.querySelector("#planet");
  const ctx = canvas.getContext("2d");
  const orbit = canvas.parentElement;
  const tau = Math.PI * 2;
  let width, height, frame, active = true;
  let angle = 0, targetX = 0, targetY = 0, tiltX = 0, tiltY = 0;
  let previous = 0;

  function updateNav() {
    nav.classList.toggle("compact", scrollY > 32);
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = atEnd ? sections.at(-1) :
      sections.filter(section => section.getBoundingClientRect().top <= 120).at(-1);
    for (const link of links) {
      if (!hero.hidden && current && link.hash === "#" + current.id) {
        link.setAttribute("aria-current", "location");
      } else link.removeAttribute("aria-current");
    }
  }
  addEventListener("scroll", updateNav, { passive:true });
  addEventListener("hashchange", () => requestAnimationFrame(updateNav));
  addEventListener("load", updateNav);
  updateNav();
  if (!ctx) return;

  // Sample a sphere with staggered latitude rings and depth-dependent highlights.
  const points = [];
  for (let j = 1; j < 61; j++) {
    const lat = j * Math.PI / 61;
    const count = Math.ceil(122 * Math.sin(lat));
    for (let i = 0; i < count; i++) {
      const lon = tau * (i + .5 * (j % 2)) / count;
      points.push([Math.cos(lon) * Math.sin(lat), Math.cos(lat),
        Math.sin(lon) * Math.sin(lat), Math.sin(4 * lon + 6 * lat + Math.cos(5 * lat))]);
    }
  }

  function draw(now) {
    const dt = Math.min(.06, (now - previous) / 1000);
    previous = now;
    if (!reduced.matches) {
      angle += dt * .16;
      tiltX += (targetX - tiltX) * dt * 5;
      tiltY += (targetY - tiltY) * dt * 5;
    }
    const dark = document.documentElement.dataset.theme === "dark";
    const radius = Math.min(width * .255, height * .298);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(radius, radius);
    ctx.rotate(-.24 + tiltX * .1);
    const glow = ctx.createRadialGradient(0,0,.7,0,0,1.46);
    glow.addColorStop(0, dark ? "#3b8dff74" : "#4069fc55");
    glow.addColorStop(1,"#518cff00");
    ctx.fillStyle = glow;
    ctx.fillRect(-1.5,-1.5,3,3);
    function rings(front) {
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate([-.21,.57,-.92][i] + tiltY * .13);
        const a = 1.7 - .105 * i, b = .44 + i * .13;
        ctx.strokeStyle = dark ? ["#70eaff","#aba2ff","#6694ff"][i] :
          ["#2165d8","#7154d6","#0e8ead"][i];
        ctx.lineWidth = .008;
        ctx.globalAlpha = front ? .69 : .33;
        ctx.beginPath();
        ctx.ellipse(0,0,a,b,0,front ? 0 : Math.PI,front ? Math.PI : tau);
        ctx.stroke();
        const phase = (angle * (2+i*.5) + i*2.15 + .35) % tau;
        if ((phase < Math.PI) === front) {
          ctx.fillStyle = ctx.strokeStyle;
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(Math.cos(phase)*a,Math.sin(phase)*b,.032,0,tau);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    rings(false);
    const planet = ctx.createRadialGradient(-.54,-.62,.02,.02,.04,1.11);
    planet.addColorStop(0,"#94f2ff");
    planet.addColorStop(.32,"#3696f8");
    planet.addColorStop(.67,"#294fca");
    planet.addColorStop(.9,"#191862");
    planet.addColorStop(1,"#766af2");
    ctx.fillStyle = planet;
    ctx.beginPath();
    ctx.arc(0,0,1,0,tau);
    ctx.fill();
    const spin = angle + tiltX * .65, lean = .28 + tiltY * .45;
    const c = Math.cos(spin), s = Math.sin(spin);
    const cy = Math.cos(lean), sy = Math.sin(lean);
    ctx.fillStyle = "#d0fcff";
    for (const [x,y,z,band] of points) {
      const horizontal = x*c + z*s, depth = z*c - x*s;
      const vertical = y*cy - depth*sy, facing = depth*cy + y*sy;
      if (facing < 0) continue;
      const size = .006 + .009 * facing + .003*band;
      ctx.globalAlpha = .36 + .27*band + .22*facing;
      ctx.fillRect(horizontal,vertical,size,size);
    }
    ctx.globalAlpha = 1;
    rings(true);
    ctx.restore();
    if (active && !reduced.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    if (active && width && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function resizePlanet() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(2,devicePixelRatio);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    cancelAnimationFrame(frame);
    if (width && height) draw(performance.now());
  }
  resizePlanet();
  new ResizeObserver(resizePlanet).observe(orbit);
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    refresh();
  }).observe(orbit);
  orbit.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    const rect = orbit.getBoundingClientRect();
    targetX = (event.clientX - rect.left) / rect.width - .5;
    targetY = (event.clientY - rect.top) / rect.height - .5;
  });
  orbit.addEventListener("pointerleave", () => { targetX = targetY = 0; });
  reduced.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
  new MutationObserver(refresh).observe(document.documentElement, {
    attributes: true, attributeFilter: ["data-theme"]
  });
})();