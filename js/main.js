(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Reveal on scroll */
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      reveal.unobserve(e.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal]').forEach((el) => reveal.observe(el));

  /* About statement: words light up as they scroll through the viewport */
  const statement = $('.statement');
  const words = statement.textContent.trim().split(/\s+/).map((w) => {
    const s = document.createElement('span');
    s.textContent = w;
    return s;
  });
  statement.replaceChildren(...words.flatMap((s) => [s, ' ']));

  /* Everything driven by scroll shares one frame */
  const nav = $('.nav');
  const progress = $('.progress');
  const sections = $$('section[data-title]');
  const links = $$('.nav li a');
  const baseTitle = document.title;
  let active = null;
  let queued = false;

  const update = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    nav.classList.toggle('is-stuck', scrollY > 24);

    const r = statement.getBoundingClientRect();
    const p = (innerHeight * 0.85 - r.top) / (innerHeight * 0.45 + r.height);
    const lit = Math.ceil(p * words.length);
    words.forEach((s, i) => s.classList.toggle('lit', i < lit));

    // Active section is the last one whose top passed 40% of the viewport.
    // The page bottom always counts as the final section.
    const atEnd = max > 0 && scrollY >= max - 2;
    const now = atEnd ? sections.at(-1)
      : sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.4).at(-1) || sections[0];
    if (now !== active) {
      active = now;
      links.forEach((a) => {
        if (a.hash === `#${now.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      document.title = now.id === 'top' ? baseTitle : `${now.dataset.title} — ${baseTitle}`;
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();

  /* Copy email */
  const copy = $('#copy');
  const status = $('#status');
  if (navigator.clipboard) {
    const idle = copy.textContent;
    let timer;
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      let message = 'Copied';
      try { await navigator.clipboard.writeText(copy.dataset.copy); }
      catch { message = 'Copy failed'; }
      copy.textContent = message;
      status.textContent = message === 'Copied' ? 'Email address copied' : 'Could not copy the email address';
      clearTimeout(timer);
      timer = setTimeout(() => { copy.textContent = idle; status.textContent = ''; }, 2000);
    });
  }

  /* Mumbai clock */
  const clock = $('.clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tick = () => { clock.textContent = `${fmt.format(new Date())} IST`; };
  tick();
  setInterval(tick, 1000);

  if (!finePointer || reduce) return;

  /* Magnetic buttons */
  $$('[data-mag]').forEach((el) => {
    const strength = parseFloat(el.dataset.mag);
    let box;
    // Measured on entry: measuring while moving would chase the element's own offset.
    el.addEventListener('mouseenter', () => { box = el.getBoundingClientRect(); });
    el.addEventListener('mousemove', (e) => {
      if (!box) return;
      const x = (e.clientX - box.left - box.width / 2) * strength;
      const y = (e.clientY - box.top - box.height / 2) * strength;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  /* Custom cursor: the ring trails the dot, and the loop stops once it catches up */
  const dot = $('.cursor-dot');
  const ring = $('.cursor-ring');
  let mx = 0, my = 0, rx = 0, ry = 0, running = false;
  const follow = () => {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    running = Math.abs(mx - rx) + Math.abs(my - ry) > 0.2;
    if (running) requestAnimationFrame(follow);
  };
  addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    if (!root.classList.contains('has-cursor')) {
      rx = mx; ry = my;
      root.classList.add('has-cursor');
    }
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    ring.classList.toggle('is-active', !!e.target.closest?.('a, button'));
    if (!running) { running = true; requestAnimationFrame(follow); }
  }, { passive: true });
  root.addEventListener('mouseleave', () => root.classList.remove('has-cursor'));
})();
