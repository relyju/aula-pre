(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  for (const card of document.querySelectorAll(".course-card")) {
    card.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || reduced.matches) return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      card.style.setProperty("--tilt-x", -y * 9 + "deg");
      card.style.setProperty("--tilt-y", x * 10 + "deg");
    });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    });
  }

  const canvas = document.getElementById("constellation");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const hero = canvas.closest(".hero");
  let width, height, dots, frame, visible = false;
  let pointer = null;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(2, devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(65, Math.ceil(width * height / 8200));
    dots = Array.from({length: count}, () => ({
      x: Math.random() * width, y: Math.random() * height, phase: Math.random() * 6.28
    }));
    schedule();
  }
  function draw(now) {
    const time = reduced.matches ? 0 : now / 2800;
    const color = getComputedStyle(canvas).color;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = ctx.strokeStyle = color;
    const points = dots.map(dot => {
      let x = dot.x + Math.cos(time + dot.phase) * 13;
      let y = dot.y + Math.sin(time * .8 + dot.phase) * 16;
      const pull = pointer ? Math.max(0, 1 - Math.hypot(pointer.x-x, pointer.y-y)/175) : 0;
      if (pull) {
        x += (pointer.x - x) * pull * .4;
        y += (pointer.y - y) * pull * .4;
      }
      return {x, y, pull};
    });
    for (const [i, point] of points.entries()) {
      const {x,y,pull} = point;
      ctx.globalAlpha = .32 + pull * .42;
      ctx.beginPath();
      ctx.arc(x, y, 1.45 + pull, 0, Math.PI * 2);
      ctx.fill();
      for (let j = 0; j < i; j++) {
        const other = points[j];
        const distance = Math.hypot(x-other.x, y-other.y);
        if (distance > 134) continue;
        ctx.globalAlpha = (.23 + pull * .35) * (1 - distance / 134);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(other.x, other.y);
        ctx.stroke();
      }
    }
    if (!reduced.matches && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && width) frame = requestAnimationFrame(draw);
  }
  hero.addEventListener("pointermove", e => {
    if (reduced.matches || e.pointerType !== "mouse") return;
    const rect = canvas.getBoundingClientRect();
    pointer = {x:e.clientX-rect.left, y:e.clientY-rect.top};
  });
  hero.addEventListener("pointerleave", () => { pointer = null; });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(hero);
  new MutationObserver(schedule).observe(document.documentElement, {
    attributes:true, attributeFilter:["data-theme"]
  });
  reduced.addEventListener("change", () => { pointer = null; schedule(); });
  document.addEventListener("visibilitychange", schedule);
})();