(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const burger = $('#burger'), menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMenu(false); closeLightbox(); } });

  const nameEl = $('#name');
  if (nameEl) {
    const text = nameEl.textContent.trim();
    nameEl.textContent = '';
    let i = 0;
    text.split(' ').forEach((w) => {
      const word = document.createElement('span');
      word.className = 'word';
      word.setAttribute('aria-hidden', 'true');
      [...w].forEach((c) => {
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = c;
        s.style.setProperty('--i', i++);
        word.appendChild(s);
      });
      nameEl.appendChild(word);
    });
    const paint = () => {
      const n = nameEl.getBoundingClientRect();
      $$('.ch', nameEl).forEach((c) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--w', Math.ceil(n.width) + 'px');
        c.style.setProperty('--x', -(r.left - n.left) + 'px');
      });
    };
    paint();
    addEventListener('resize', paint);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
  }

  const roleEl = $('#role');
  if (roleEl) {
    const roles = ['Full-Stack Developer', 'AI Product Builder', 'Startup Founder', 'Hackathon Winner'];
    if (reduce) roleEl.textContent = roles[0];
    else {
      let r = 0, k = 0, del = false;
      const tick = () => {
        const cur = roles[r];
        k += del ? -1 : 1;
        roleEl.textContent = cur.slice(0, k);
        let wait = del ? 35 : 80;
        if (!del && k === cur.length) { del = true; wait = 1400; }
        else if (del && k === 0) { del = false; r = (r + 1) % roles.length; wait = 350; }
        setTimeout(tick, wait);
      };
      tick();
    }
  }

  $$('.flip').forEach((f) => {
    f.addEventListener('click', () => f.classList.toggle('on'));
    f.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.classList.toggle('on'); }
    });
  });

  const countUp = (el) => {
    const end = +el.dataset.count;
    if (reduce) { el.textContent = end; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-count]', en.target).forEach(countUp);
      io.unobserve(en.target);
    });
  }, { threshold: 0.12 });
  $$('.rv-left, .rv-right, .rv-up').forEach((el) => io.observe(el));

  const lb = $('#lb');
  let lastBtn = null;
  function closeLightbox() {
    if (lb && !lb.hidden) {
      lb.hidden = true;
      if (lastBtn) lastBtn.focus();
    }
  }
  if (lb) {
    const lbimg = $('#lbimg'), lbcap = $('#lbcap');
    $$('.g').forEach((b) => b.addEventListener('click', () => {
      const cs = getComputedStyle(b);
      lbimg.style.setProperty('--c1', cs.getPropertyValue('--c1'));
      lbimg.style.setProperty('--c2', cs.getPropertyValue('--c2'));
      lbcap.textContent = b.dataset.cap;
      lastBtn = b;
      lb.hidden = false;
      $('#lbx').focus();
    }));
    $('#lbx').addEventListener('click', closeLightbox);
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
  }

  const form = $('#form');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const body = `${d.get('msg')}\n\nFrom: ${d.get('name')} (${d.get('email')})`;
    location.href = `mailto:hello@example.com?subject=${encodeURIComponent('Message from ' + d.get('name'))}&body=${encodeURIComponent(body)}`;
  });
})();
