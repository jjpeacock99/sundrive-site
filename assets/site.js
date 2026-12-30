// Beta sign-up. Posts to the Kit form in the background and shows the result here.
{
  for (const form of document.querySelectorAll('form.beta')) {
    const input = form.querySelector('input[type=email]'), msg = form.querySelector('.msg'), note = msg.textContent;
    form.noValidate = true;
    form.addEventListener('submit', e => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
        e.preventDefault();
        input.setAttribute('aria-invalid', 'true');
        msg.textContent = 'Enter a full email address, like name@example.com.';
        input.focus();
        return;
      }
      form.classList.add('sent');
      msg.textContent = 'Check your inbox and click the link to confirm. If nothing arrives in a few minutes, look in spam or email help@driventechnologies.co.';
    });
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid')) { input.removeAttribute('aria-invalid'); msg.textContent = note; }
    });
  }
}

// Hero. The logo is the slider handle: broken pavement on the left, smooth on the right.
{
  const scene = document.querySelector('.scene');
  if (scene) {
    const svg = scene.querySelector('svg'), range = scene.querySelector('input'), $ = s => svg.querySelector(s);
    const HALF = 55; // half the slider handle, so the logo sits under the pointer
    let W = 0, H = 0, base = 0;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
    // pavement height at x: heaves and potholes that fade out toward the right
    const road = x => {
      const rough = Math.pow(1 - smooth((x / W - .04) / .66), 1.35);
      const heave = Math.sin(x * .031) * 7 + Math.sin(x * .083 + 1) * 6 + Math.sin(x * .19 + 2) * 4;
      let hole = 0;
      for (const [c, w, d] of [[.09, 26, 24], [.2, 34, 30], [.31, 22, 19], [.43, 28, 17]]) {
        const u = Math.abs(x - c * W) / w; if (u < 1) hole += d * Math.pow(1 - u * u, .6);
      }
      return base + rough * heave + hole * Math.min(1, rough * 1.9);
    };
    const hill = (y, a, f, o) => { let d = `M0 ${H}`; for (let x = 0; x <= W + 20; x += 20) d += `L${x} ${(y - a * Math.sin(x * f + o) - a * .5 * Math.sin(x * f * 2.3 + o)).toFixed(1)}`; return d + `L${W + 20} ${H}Z`; };
    const place = () => {
      const p = range.value / 1000, x = HALF + p * (W - 2 * HALF), y = road(x);
      const tilt = clamp(Math.atan((road(x + 9) - road(x - 9)) / 18) * 40, -22, 22), k = Math.min(.2, H / 1750);
      $('#car').setAttribute('transform', `translate(${x} ${y - 3}) rotate(${tilt}) scale(${k}) translate(-512 -922)`);
      $('#glow').setAttribute('cx', x); $('#glow').setAttribute('cy', y - 60);
      $('#glow').setAttribute('r', Math.min(H * (.8 + p * .8), W * .5 + 60)); $('#glow').style.opacity = .45 + p * .55;
      range.setAttribute('aria-valuetext', p < .35 ? 'Broken pavement' : p < .7 ? 'Getting smoother' : 'Smooth road');
    };
    const draw = () => {
      W = scene.clientWidth; H = scene.clientHeight; base = H * .69;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      let d = ''; for (let x = 0; x <= W + 4; x += 4) d += (x ? 'L' : 'M') + x + ' ' + road(x).toFixed(1);
      $('#line').setAttribute('d', d); $('#ground').setAttribute('d', d + `L${W + 4} ${H + 2}L0 ${H + 2}Z`);
      $('#far').setAttribute('d', hill(H * .5, 20, .0052, 1)); $('#near').setAttribute('d', hill(H * .62, 15, .0078, 3.4));
      place();
    };
    let auto = 0;
    const stop = () => cancelAnimationFrame(auto);
    range.addEventListener('input', () => { stop(); place(); });
    range.addEventListener('pointerdown', stop);
    const watch = new ResizeObserver(draw); watch.observe(scene);
    draw();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // one drive from rough to smooth on load, then it stays put
      const t0 = performance.now() + 500, go = t => {
        const u = clamp((t - t0) / 5200, 0, 1);
        range.value = 60 + 740 * (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2); place();
        if (u < 1) auto = requestAnimationFrame(go);
      };
      range.value = 60; place(); auto = requestAnimationFrame(go);
    }
  }
}
