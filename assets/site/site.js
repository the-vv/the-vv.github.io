{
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

  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add('in'));
  }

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
