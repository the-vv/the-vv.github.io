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

// Ask my resume: answers come only from the resume content on this page
(() => {
  const log = document.getElementById('askLog'), chips = document.getElementById('askChips'),
        form = document.getElementById('askForm'), input = document.getElementById('askInput');
  if (!log) return;
  const QA = [
    {q:'How many years of Angular?', k:['year','experience','how long','exp','yrs','angular experience'],
     a:'4+ years building enterprise Angular and TypeScript apps, since 2021. He started as an intern at Idea Elan and is now a Feature Tech Lead.'},
    {q:'Current role?', k:['current','role','now','job','title','position','designation','company','work at','working'],
     a:'Feature Tech Lead at Distinct Infotech Solutions, Kochi (Dec 2025 to now). Before that he was Senior Angular Developer there (Jun to Nov 2025).'},
    {q:'Team leadership?', k:['lead','team','manage','mentor','leadership','people','hire','interview'],
     a:'He leads a 5-member cross-functional team (Angular, backend, Python, QC and BA) that shipped 30+ features and 3+ client releases across 4+ fintech products. He has mentored 5+ team members and interviewed 20+ candidates, leading to 2+ hires.'},
    {q:'Fintech experience?', k:['fintech','remit','bank','payment','domain','loyalty','bizzlink','digiremit','casmex','exchange'],
     a:'He builds fintech remittance products for banks and exchange houses across the GCC: BizzLink (delivered to 3+ clients including Unimoni and Doshi), DigiRemit (online and kiosk), agent remittance, LoyaltyPro loyalty integration and CASMEX core remittance screens.'},
    {q:'Backend and .NET?', k:['.net','dotnet','net core','c#','csharp','backend','back end','node','nest','express','api','python'],
     a:'He builds ASP.NET Core (C#) backend services alongside Angular front ends, using AI coding agents with hands-on review of all code. He also works with Node.js, Express.js, NestJS, REST APIs, Socket.IO and Python.'},
    {q:'DevOps and cloud?', k:['devops','azure','pipeline','ci','cd','deploy','docker','cloud','iis','digitalocean','server'],
     a:'He built and ran 20+ Azure Pipelines to deploy front end and back end apps to Azure App Service and DigitalOcean. He also uses Docker and IIS on Windows Server.'},
    {q:'AI work?', k:['ai','gpt','llm','chatbot','openai','machine','ml'],
     a:'He built a custom AI chatbot with Node.js, Socket.IO and LLM agents that cut user clicks by 80%, and GPT-powered recruitment tools for resume parsing and applicant evaluation.'},
    {q:'Key skills?', k:['skill','stack','tech','technolog','know','frontend','front end','typescript','rxjs','ngrx','tailwind','ionic','database','mongo','sql'],
     a:'Angular, TypeScript, RxJS, NgRx, SCSS and Tailwind CSS on the front end; ASP.NET Core (C#), Node.js and NestJS on the back end; Azure DevOps and Docker; MongoDB, MySQL, Oracle and Firebase; plus OpenAI GPT APIs.'},
    {q:'Side projects?', k:['project','portfolio','side','built','postman2ui','cmdbin','command bin','clipmods','shoutit','own'],
     a:'Live tools he built: <a href="https://postman2ui.thevv.me" target="_blank" rel="noopener">Postman2UI</a>, <a href="https://cmdbin.thevv.me" target="_blank" rel="noopener">Command Bin</a> and <a href="https://clipmods.thevv.me" target="_blank" rel="noopener">ClipMods</a>. He also builds and maintains <a href="https://shoutit.live" target="_blank" rel="noopener">shoutit.live</a>.'},
    {q:'Education?', k:['educat','degree','college','bca','study','qualif','certif','course','publication','paper'],
     a:'Bachelor of Computer Applications (BCA), Santhigiri College of Computer Sciences, Kerala (2019 to 2022). Certified in Angular full stack and Node.js on Coursera, and co-author of a facial expression recognition paper in Engineering Proceedings (MDPI), 2024.'},
    {q:'Awards?', k:['award','recogni','achiev','rising star','prize'],
     a:'Rising Star of the Year 2025 and the Proactive Learner Award at Distinct Infotech Solutions, plus multiple performance awards at Idea Elan.'},
    {q:'Where is he based?', k:['where','location','based','city','kochi','kerala','relocat','remote','onsite','on-site','office','infopark'],
     a:'Kochi, Kerala, India. He is open to Angular roles in Kochi.'},
    {q:'How to contact?', k:['contact','email','mail','reach','linkedin','hire','cv','resume','download','talk','call'],
     a:'Email <a href="mailto:mail@thevv.me">mail@thevv.me</a>, message him on <a href="https://www.linkedin.com/in/thevv01" target="_blank" rel="noopener">LinkedIn</a>, or use the <a href="#contact">contact form</a>. You can also <a href="assets/Vishnu_Vinod_Resume.pdf" target="_blank" rel="noopener">download his CV</a>.'}
  ];
  const FALLBACK = 'I don’t have that in the resume. Please ask Vishnu directly through the <a href="#contact">contact form</a> or at <a href="mailto:mail@thevv.me">mail@thevv.me</a>.';
  const esc = t => t.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const add = (html, who) => {
    const d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = html;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  };
  const match = text => {
    const t = ' ' + text.toLowerCase() + ' ';
    let best = null, score = 0;
    for (const item of QA) {
      let s = 0;
      for (const k of item.k) {
        if (k.length <= 3 ? new RegExp('[^a-z#.]' + k.replace(/[.#+]/g, '\\$&') + '[^a-z]').test(t) : t.includes(k)) s += k.length;
      }
      if (s > score) { score = s; best = item; }
    }
    return best ? best.a : FALLBACK;
  };
  const ask = q => {
    q = q.trim(); if (!q) return;
    add(esc(q), 'me');
    setTimeout(() => add(match(q), 'bot'), 280);
  };
  QA.slice(0, 8).concat(QA.slice(-1)).forEach(item => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = item.q;
    b.addEventListener('click', () => { add(esc(item.q), 'me'); setTimeout(() => add(item.a, 'bot'), 280); });
    chips.appendChild(b);
  });
  form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); input.value = ''; });
})();
