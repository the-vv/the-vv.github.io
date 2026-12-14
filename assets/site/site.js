{
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const root = document.documentElement;

  // mobile menu
  const menu = document.getElementById('menu');
  const links = document.getElementById('links');
  menu.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  links.addEventListener('click', e => {
    if (e.target.tagName === 'A') { links.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // stagger bullet points
  document.querySelectorAll('.job ul').forEach(ul => [...ul.children].forEach((li, i) => li.style.setProperty('--i', i)));

  // count up
  const countUp = el => {
    const end = +el.dataset.count;
    if (calm) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 1400;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };
  setTimeout(() => document.querySelectorAll('[data-count]').forEach(countUp), 800);

  // reveal on scroll
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('in'));
  }

  // typed line
  const typed = document.getElementById('typed');
  const words = ['enterprise Angular apps', 'fintech remittance products', 'ASP.NET Core (C#) services', 'Azure DevOps CI/CD pipelines', 'AI-powered features'];
  if (calm) {
    typed.textContent = words[0];
  } else {
    let w = 0, c = 0, del = false;
    const tick = () => {
      const word = words[w];
      c += del ? -1 : 1;
      typed.textContent = word.slice(0, c);
      let wait = del ? 35 : 70;
      if (!del && c === word.length) { del = true; wait = 1800; }
      else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 350; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 1000);
  }

  // scroll progress and timeline fill
  const lines = document.querySelectorAll('.xp.tl');
  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;
    root.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    lines.forEach(tl => {
      const r = tl.getBoundingClientRect();
      const f = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
      tl.style.setProperty('--fill', f.toFixed(3));
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  if (fine && !calm) {
    // background spotlight follows the cursor
    const spot = document.getElementById('spot');
    addEventListener('pointermove', e => {
      spot.style.setProperty('--sx', e.clientX + 'px');
      spot.style.setProperty('--sy', e.clientY + 'px');
    }, { passive: true });

    // card glow and tilt
    document.querySelectorAll('.glow').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
        if (card.classList.contains('tilt')) {
          card.style.setProperty('--ry', ((x / r.width - 0.5) * 10).toFixed(2) + 'deg');
          card.style.setProperty('--rx', ((0.5 - y / r.height) * 10).toFixed(2) + 'deg');
        }
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // contact form
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.checkValidity()) { note.textContent = 'Please fill in your name, a valid email and a message.'; return; }
    const btn = form.querySelector('button');
    btn.disabled = true;
    note.textContent = 'Sending…';
    try {
      const res = await fetch('https://portfolio-api.thevv.me/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      form.reset();
      note.textContent = 'Thanks, your message is on its way. I will get back to you soon.';
    } catch (err) {
      note.textContent = 'Sorry, the message could not be sent. Please email mail@thevv.me instead.';
    } finally {
      btn.disabled = false;
    }
  });
}
