document.getElementById('year').textContent = new Date().getFullYear();
var REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* Theme toggle */
(function () {
  var root = document.documentElement;
  var btn = document.getElementById('theme-toggle');
  var path = document.getElementById('theme-path');
  var moon = 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z';
  var sun = 'M12 4V2m0 20v-2M4 12H2m20 0h-2M5.6 5.6 4.2 4.2m15.6 15.6-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z';
  function sync() {
    var dark = root.dataset.theme === 'dark';
    path.setAttribute('d', dark ? sun : moon);
    btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0A0524' : '#F3F8F7');
  }
  sync();
  btn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
  });
})();

/* Mobile menu */
(function () {
  var btn = document.getElementById('menu-btn');
  var nav = document.getElementById('nav');
  function set(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
  }
  btn.addEventListener('click', function () { set(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
})();

/* Current section in the nav */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('#nav a'));
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        if (map[en.target.id]) map[en.target.id].setAttribute('aria-current', 'true');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();

/* Hero name: split into letters; weight and width follow the pointer */
(function () {
  var lines = document.querySelectorAll('.hero h1 [data-split]');
  var letters = [];
  var i = 0;
  lines.forEach(function (line) {
    var text = line.getAttribute('data-split');
    line.textContent = '';
    text.split('').forEach(function (c) {
      var s = document.createElement('span');
      s.className = 'ch';
      s.style.setProperty('--i', i++);
      s.textContent = c;
      line.appendChild(s);
      letters.push(s);
    });
  });
  var hero = document.querySelector('.hero');
  var frame = null, px = 0, py = 0;
  function apply() {
    frame = null;
    letters.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2);
      var t = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 320);
      el.style.fontVariationSettings = '"wdth" ' + Math.round(88 + t * 12) + ', "wght" ' + Math.round(700 + t * 100) + ', "opsz" 96';
    });
  }
  if (!REDUCE && FINE) {
    hero.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (!frame) frame = requestAnimationFrame(apply); });
    hero.addEventListener('pointerleave', function () { letters.forEach(function (el) { el.style.fontVariationSettings = ''; }); });
  }
})();

/* Portrait: fall back to the initials when the photo is missing */
(function () {
  var img = document.getElementById('portrait-img');
  if (!img) return;
  function drop() { img.remove(); }
  if (img.complete && img.naturalWidth === 0) drop();
  else img.addEventListener('error', drop);
})();

/* Contact form */
(function () {
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'status';
    if (!form.checkValidity()) {
      status.className = 'status err';
      status.textContent = 'Fill in your name, a valid email, a subject and a message, then send again.';
      var bad = form.querySelector(':invalid'); if (bad) bad.focus();
      return;
    }
    if (form.elements.website && form.elements.website.value) { form.reset(); status.textContent = "Message sent. Thank you, I'll reply soon."; return; }
    status.textContent = 'Sending...';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) {
        if (t.trim() !== 'OK') throw new Error(t);
        form.reset();
        status.textContent = "Message sent. Thank you, I'll reply soon.";
      })
      .catch(function () {
        status.className = 'status err';
        status.textContent = "Your message didn't send. Email Harishdanial1997@gmail.com directly instead.";
      });
  });
})();

/* Role switcher: one choice drives the constellation, the intro text, the skills and the projects */
(function () {
  var ROLES = {
    all: {
      name: 'all',
      text: 'I build software, test it, and add AI where it helps. Pick a role to see that side of my work.'
    },
    dev: {
      name: 'developer',
      text: 'I build backend and full-stack systems in Java, Python and Spring Boot, with REST APIs, SQL databases and CI/CD pipelines behind them.'
    },
    test: {
      name: 'tester',
      text: 'I come from quality engineering and test automation, and I build tools that catch problems early, like an accessibility checker for web apps.'
    },
    ai: {
      name: 'AI engineer',
      text: "I'm studying AI, machine learning and NLP at UNT, and I build computer vision projects with YOLOv8, DeepSORT and OpenCV."
    }
  };
  var hero = document.querySelector('.hero');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.role-tab'));
  var panel = document.getElementById('role-panel');
  var text = document.getElementById('role-text');
  function setRole(key) {
    var d = ROLES[key];
    hero.dataset.role = key;
    tabs.forEach(function (t) {
      var on = t.dataset.role === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', 'tab-' + key);
    text.classList.remove('swap'); void text.offsetWidth;
    text.textContent = d.text;
    text.classList.add('swap');
    document.querySelectorAll('.skill-row').forEach(function (el) {
      el.classList.toggle('dim', key !== 'all' && el.dataset.role !== key);
    });
    document.querySelectorAll('.project').forEach(function (el) {
      el.classList.toggle('dim', key !== 'all' && (' ' + el.dataset.roles + ' ').indexOf(' ' + key + ' ') === -1);
    });
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setRole(t.dataset.role); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (i + tabs.length - 1) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n === null) return;
      e.preventDefault(); tabs[n].focus(); setRole(tabs[n].dataset.role);
    });
  });
  setRole('all');

  /* Projects open to show their details, one at a time */
  var projects = Array.prototype.slice.call(document.querySelectorAll('.project'));
  function toggle(p, open) {
    var btn = p.querySelector('.project-head button');
    var body = p.querySelector('.project-body');
    p.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    if ('inert' in body) body.inert = !open;
  }
  projects.forEach(function (p) {
    toggle(p, false);
    p.querySelector('.project-head button').addEventListener('click', function () {
      var willOpen = !p.classList.contains('open');
      projects.forEach(function (o) { if (o !== p) toggle(o, false); });
      toggle(p, willOpen);
    });
  });
})();

/* Futuristic motion. Everything here is skipped when the visitor prefers reduced motion. */
(function () {
  if (REDUCE) return;

  /* Live star field. In the hero the stars join up into a constellation that reacts to the cursor and the chosen role. */
  var COLORS = {
    dark:  { all: [255, 255, 255], dev: [176, 150, 255], test: [46, 230, 184], ai: [120, 210, 255] },
    light: { all: [91, 47, 214], dev: [91, 47, 214], test: [10, 122, 105], ai: [20, 110, 200] }
  };
  document.querySelectorAll('.sky').forEach(function (sky, idx) {
    var isHero = sky.classList.contains('hero');
    var c = document.createElement('canvas');
    c.className = 'stars-canvas';
    c.setAttribute('aria-hidden', 'true');
    sky.insertBefore(c, sky.firstChild);
    var ctx = c.getContext('2d');
    if (!ctx) return;
    sky.classList.add('stars-live');
    var w = 0, h = 0, stars = [], shoot = null, nextShoot = 2500 + idx * 3000, maxD = 130;
    var visible = true, raf = 0, last = 0, ptr = null;

    function size() {
      var r = sky.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      maxD = Math.max(80, Math.min(140, w * 0.11));
      var n = Math.min(isHero ? 130 : 110, Math.round(w * h / (isHero ? 7500 : 9000)));
      stars = [];
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * w, y: Math.random() * h,
          r: Math.random() * 1.3 + 0.4, a: Math.random() * 0.5 + 0.4,
          s: Math.random() * 1.6 + 0.4, p: Math.random() * 6.28,
          d: Math.random() * 3 + 1, mint: Math.random() < 0.18
        });
      }
    }

    function frame(t) {
      raf = 0;
      if (!visible || document.hidden) return;
      var dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      var sec = t / 1000;
      var theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      var P = theme === 'light' ? { star: '91,47,214', mint: '10,122,105' } : { star: '255,255,255', mint: '120,255,220' };
      ctx.clearRect(0, 0, w, h);
      var n = stars.length, X = new Array(n), Y = new Array(n);
      for (var i = 0; i < n; i++) {
        var s = stars[i];
        X[i] = s.x; Y[i] = (s.y + sec * s.d) % h;
        var a = s.a * (0.55 + 0.45 * Math.sin(sec * s.s + s.p));
        ctx.fillStyle = s.mint ? 'rgba(' + P.mint + ',' + a + ')' : 'rgba(' + P.star + ',' + a + ')';
        ctx.beginPath(); ctx.arc(X[i], Y[i], s.r, 0, 6.283); ctx.fill();
      }

      if (isHero) {
        var role = sky.dataset.role || 'all';
        var col = COLORS[theme][role] || COLORS[theme].all;
        var rgb = col[0] + ',' + col[1] + ',' + col[2];
        var k = 0;
        ctx.lineWidth = 1;
        for (var a1 = 0; a1 < n; a1++) {
          for (var b1 = a1 + 1; b1 < n; b1++) {
            var dx = X[a1] - X[b1];
            if (dx > maxD || dx < -maxD) continue;
            var dy = Y[a1] - Y[b1];
            var dd = Math.sqrt(dx * dx + dy * dy);
            if (dd > maxD) continue;
            ctx.strokeStyle = 'rgba(' + rgb + ',' + ((1 - dd / maxD) * 0.45) + ')';
            ctx.beginPath(); ctx.moveTo(X[a1], Y[a1]); ctx.lineTo(X[b1], Y[b1]); ctx.stroke();
            if (role === 'ai' && (k++ % 4 === 0)) {
              var f = (sec * 0.7 + k * 0.37) % 1;
              ctx.fillStyle = 'rgba(' + rgb + ',0.95)';
              ctx.beginPath(); ctx.arc(X[a1] + (X[b1] - X[a1]) * f, Y[a1] + (Y[b1] - Y[a1]) * f, 1.8, 0, 6.283); ctx.fill();
            }
          }
        }
        if (ptr) {
          var reach = maxD * 1.5;
          for (var j = 0; j < n; j++) {
            var px = X[j] - ptr.x, py = Y[j] - ptr.y;
            var pd = Math.sqrt(px * px + py * py);
            if (pd < reach) {
              ctx.strokeStyle = 'rgba(' + rgb + ',' + ((1 - pd / reach) * 0.8) + ')';
              ctx.beginPath(); ctx.moveTo(ptr.x, ptr.y); ctx.lineTo(X[j], Y[j]); ctx.stroke();
            }
          }
          ctx.fillStyle = 'rgba(' + rgb + ',0.9)';
          ctx.beginPath(); ctx.arc(ptr.x, ptr.y, 3, 0, 6.283); ctx.fill();
        }
      }

      if (!shoot && t > nextShoot) {
        shoot = { x: w * (0.4 + Math.random() * 0.6), y: h * Math.random() * 0.35, vx: -520, vy: 260, life: 0 };
      }
      if (shoot) {
        shoot.life += dt; shoot.x += shoot.vx * dt; shoot.y += shoot.vy * dt;
        var al = Math.max(0, 1 - shoot.life / 0.9);
        var tx = shoot.x - shoot.vx * 0.14, ty = shoot.y - shoot.vy * 0.14;
        var g = ctx.createLinearGradient(shoot.x, shoot.y, tx, ty);
        g.addColorStop(0, 'rgba(' + P.star + ',' + al + ')');
        g.addColorStop(1, 'rgba(' + P.mint + ',0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(tx, ty); ctx.stroke();
        if (shoot.life > 0.9) { shoot = null; nextShoot = t + 4500 + Math.random() * 5000; }
      }
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }

    size();
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(sky);
    else window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; start(); }).observe(sky);
    }
    if (isHero && FINE) {
      sky.addEventListener('pointermove', function (e) {
        var r = sky.getBoundingClientRect();
        ptr = { x: e.clientX - r.left, y: e.clientY - r.top };
      });
      sky.addEventListener('pointerleave', function () { ptr = null; });
    }
    document.addEventListener('visibilitychange', start);
    start();
  });

  /* Decode effect on the role line. Screen readers get the real text from the start. */
  (function () {
    var el = document.querySelector('.hero .role');
    if (!el) return;
    var finalText = el.textContent;
    var sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = finalText;
    var vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    el.textContent = ''; el.appendChild(sr); el.appendChild(vis);
    el.style.minHeight = el.offsetHeight + 'px';
    var pool = 'abcdefghijklmnopqrstuvwxyz';
    var t0 = null, lastTick = 0, delay = 500, dur = 1500;
    function scramble(from) {
      var out = finalText.slice(0, from);
      for (var i = from; i < finalText.length; i++) {
        var ch = finalText.charAt(i);
        out += (ch === ' ' || ch === '.') ? ch : pool.charAt(Math.floor(Math.random() * 26));
      }
      return out;
    }
    vis.textContent = scramble(0);
    function tick(t) {
      if (t0 === null) t0 = t;
      if (t - lastTick > 45) {
        lastTick = t;
        var p = Math.min(1, Math.max(0, (t - t0 - delay) / dur));
        vis.textContent = p >= 1 ? finalText : scramble(Math.floor(p * finalText.length));
        if (p >= 1) { el.style.minHeight = ''; return; }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  })();

  if ('IntersectionObserver' in window) {
    /* Section divider lines draw in as each section arrives */
    document.documentElement.classList.add('motion');
    var lineIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('drawn'); lineIO.unobserve(e.target); }
      });
    }, { threshold: 0.05 });
    document.querySelectorAll('.section').forEach(function (s) { lineIO.observe(s); });

    /* Scroll reveal */
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('in');
        io.unobserve(el);
        var d = parseInt(el.style.getPropertyValue('--d'), 10) || 0;
        setTimeout(function () { el.classList.remove('reveal', 'in'); el.style.removeProperty('--d'); }, 1100 + d);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    var mark = function (sel, step) {
      document.querySelectorAll(sel).forEach(function (el, i) {
        el.classList.add('reveal');
        el.style.setProperty('--d', (i * step) + 'ms');
        io.observe(el);
      });
    };
    mark('.section-head', 0);
    mark('.contact h2', 0);
    mark('.about-grid > div:last-child > p, .facts', 90);
    mark('.skill-row', 70);
    mark('.project', 90);
    mark('.contact .lead, .contact-grid > *', 110);
  }

  /* Scroll progress */
  (function () {
    var bar = document.getElementById('progress');
    var ticking = false;
    function update() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  })();
})();
