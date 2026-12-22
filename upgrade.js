(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => reduced.matches || document.body.classList.contains('motion-paused');

  // 1. Hero 3D Shape Quick-Selector Chips & Live Telemetry
  const heroArt = document.querySelector('#hero-art');
  if (heroArt) {
    const chipBar = document.createElement('div');
    chipBar.className = 'hero-shape-bar mono';
    chipBar.setAttribute('role', 'group');
    chipBar.setAttribute('aria-label', 'Pilih studi bentuk 3D');
    const shapeLabels = ['01 KNOT', '02 SAT', '03 RINGS', '04 HEXAPOD', '05 VISION'];
    shapeLabels.forEach((label, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shape-chip${index === 0 ? ' is-active' : ''}`;
      btn.textContent = label;
      btn.setAttribute('aria-pressed', String(index === 0));
      btn.addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('rico:select-shape', { detail: { index } }));
      });
      chipBar.append(btn);
    });
    heroArt.append(chipBar);

    const telemetry = document.createElement('div');
    telemetry.className = 'hero-telemetry mono';
    telemetry.setAttribute('aria-hidden', 'true');
    telemetry.textContent = 'SYS.3D // 960 PTS · XY [0.00, 0.00]';
    heroArt.append(telemetry);

    heroArt.addEventListener('pointermove', event => {
      if (paused()) return;
      const rect = heroArt.getBoundingClientRect();
      const nx = (((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1).toFixed(2);
      const ny = (((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1).toFixed(2);
      telemetry.textContent = `SYS.3D // 960 PTS · XY [${nx}, ${ny}]`;
    }, { passive: true });
  }

  // 2. Sticky 3-Chapter Scroll Storytelling with Interactive Pointer Field
  const section = document.createElement('section');
  section.className = 'motion-story';
  section.innerHTML = `<div class="story-stage"><canvas aria-hidden="true"></canvas><div class="story-top mono"><span>THE INTERSECTION OF CODE & POSSIBILITY</span><span class="chapter-count">01 / 03</span></div><div class="story-chapters"><article><p class="eyebrow">01 — OBSERVE</p><h2>Teach machines<br>to <em>see.</em></h2><p>Menemukan pola. Memahami dunia.<br>Computer vision, YOLO & OpenVINO.</p></article><article><p class="eyebrow">02 — CONNECT</p><h2>Turn intelligence<br>into <em>movement.</em></h2><p>Dari persepsi ke aksi.<br>Robotika, ROS2 & sistem otonom.</p></article><article><p class="eyebrow">03 — CREATE</p><h2>Make the complex<br>feel <em>simple.</em></h2><p>Ide yang bisa disentuh dan digunakan.<br>Creative code & pengalaman web.</p></article></div><div class="story-bottom mono"><span>SCROLL / HOVER TO TRANSFORM ↓</span><div class="chapter-lines" role="group" aria-label="Pilih bab cerita"><button type="button" class="chapter-dot" data-chapter="0" aria-label="Bab 1 Observe"><i></i><span>01</span></button><button type="button" class="chapter-dot" data-chapter="1" aria-label="Bab 2 Connect"><i></i><span>02</span></button><button type="button" class="chapter-dot" data-chapter="2" aria-label="Bab 3 Create"><i></i><span>03</span></button></div><span>EXPERIMENT / RF.2026</span></div></div>`;
  document.querySelector('#work').before(section);

  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const articles = [...section.querySelectorAll('article')];
  const stage = section.firstElementChild;
  const points = Array.from({ length: 420 }, (_, i) => {
    const t = i / 420;
    const a = i * 2.399963;
    return { a, t, z: 1 - 2 * t, r: Math.sqrt(1 - (1 - 2 * t) ** 2) };
  });
  let width = 0, height = 0, phase = 0, last = 0, raf = 0, visible = false, lenis;
  const storyPointer = { x: -9999, y: -9999, active: false };

  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    storyPointer.x = e.clientX - r.left;
    storyPointer.y = e.clientY - r.top;
    storyPointer.active = true;
    wake();
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { storyPointer.active = false; });

  section.querySelectorAll('.chapter-dot').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetChapter = Number(btn.dataset.chapter || 0);
      const scrollable = Math.max(1, section.offsetHeight - innerHeight);
      const targetY = section.offsetTop + scrollable * (targetChapter / 2.6 + 0.06);
      window.scrollTo({ top: targetY, behavior: paused() ? 'auto' : 'smooth' });
    });
  });

  function size() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    const d = Math.min(devicePixelRatio, 1.5);
    canvas.width = width * d;
    canvas.height = height * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    render(0);
  }

  function render(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (!paused()) phase += dt * 0.24;
    const rect = section.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, -rect.top / Math.max(1, section.offsetHeight - height)));
    const chapter = Math.min(2, Math.floor(p * 3));
    articles.forEach((el, i) => {
      el.classList.toggle('active', i === chapter);
      el.setAttribute('aria-hidden', String(!reduced.matches && i !== chapter));
    });
    section.querySelector('.chapter-count').textContent = `0${chapter + 1} / 03`;
    section.querySelectorAll('.chapter-lines i').forEach((el, i) => {
      el.style.background = i <= chapter ? '#c1f66b' : '#4a5043';
    });

    ctx.clearRect(0, 0, width, height);
    const radius = Math.min(width * 0.31, height * 0.38);
    const cx = width * (width > 760 ? 0.72 : 0.56);
    const cy = height * (width > 760 ? 0.48 : 0.67);
    const morph = p * 2;
    const projected = points.map(({ a, t, z, r }, i) => {
      const sphere = [Math.cos(a) * r, Math.sin(a) * r, z];
      const angle = t * Math.PI * 18;
      const helix = [Math.cos(angle) * 0.65, (t - 0.5) * 2, Math.sin(angle) * 0.65];
      const torus = [(1 + 0.3 * Math.cos(a)) * Math.cos(t * Math.PI * 2), (1 + 0.3 * Math.cos(a)) * Math.sin(t * Math.PI * 2), 0.3 * Math.sin(a)];
      const from = morph < 1 ? sphere : helix;
      const to = morph < 1 ? helix : torus;
      const f = morph < 1 ? morph : morph - 1;
      const [x, y, q] = from.map((v, k) => v + (to[k] - v) * f);
      const spin = phase + p * 3;
      const rx = x * Math.cos(spin) - q * Math.sin(spin);
      const rz = x * Math.sin(spin) + q * Math.cos(spin);
      const scale = 2.9 / (2.9 + rz);
      let px = cx + rx * radius * scale;
      let py = cy + y * radius * scale;
      if (storyPointer.active && !paused()) {
        const dx = px - storyPointer.x;
        const dy = py - storyPointer.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 19600 && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const push = ((140 - dist) / 140) * 26;
          px += (dx / dist) * push;
          py += (dy / dist) * push;
        }
      }
      return { x: px, y: py, z: rz, s: scale, i };
    }).sort((a, b) => b.z - a.z);

    const rgb = chapter === 1 ? '192,167,246' : chapter === 2 ? '122,235,198' : '193,246,107';
    for (let idx = 0; idx < projected.length; idx++) {
      const dot = projected[idx];
      ctx.fillStyle = `rgba(${rgb},${0.32 + (1 - dot.z) * 0.28})`;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, Math.max(0.8, 2.45 * dot.s), 0, Math.PI * 2);
      ctx.fill();
      if (dot.i % 7 === 0) {
        ctx.strokeStyle = `rgba(${rgb},0.09)`;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(dot.x, dot.y);
        ctx.stroke();
      }
      if (idx > 0 && dot.i % 5 === 0) {
        const prev = projected[idx - 1];
        const d2 = (dot.x - prev.x) ** 2 + (dot.y - prev.y) ** 2;
        if (d2 < 3200) {
          ctx.strokeStyle = `rgba(${rgb},0.16)`;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(dot.x, dot.y);
          ctx.stroke();
        }
      }
    }
  }

  function loop(now) {
    raf = 0;
    if (document.hidden || !visible) return;
    render(now);
    if (!paused()) raf = requestAnimationFrame(loop);
  }
  function wake() {
    last = 0;
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
  }
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; wake(); }).observe(section);
  addEventListener('scroll', () => { if (paused() && visible) render(0); wake(); }, { passive: true });
  document.addEventListener('visibilitychange', wake);

  const grid = document.querySelector('.project-grid');
  const cards = [...grid.children];
  cards.forEach((card, i) => { card.style.setProperty('--card-index', i); });

  async function setupScroll() {
    try {
      const { default: Lenis } = await import('./assets/vendor/lenis.mjs');
      if (!paused()) lenis = new Lenis({ autoRaf: true, lerp: 0.085, smoothWheel: true, anchors: true });
    } catch {}
  }
  const observer = new MutationObserver(() => {
    if (paused()) { lenis?.destroy(); lenis = null; render(0); }
    else { if (!lenis) setupScroll(); wake(); }
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  reduced.addEventListener('change', () => {
    if (reduced.matches) { lenis?.destroy(); lenis = null; }
    else if (!lenis) setupScroll();
    wake();
  });
  setupScroll();
})();

// 3. Project Showcase Carousel + Live Interactive Card Simulations
(() => {
  const grid = document.querySelector('.project-grid');
  const cards = [...grid.querySelectorAll('.project-card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let animations = [];

  // Interactive widgets inside each project poster
  const visionArt = cards[0]?.querySelector('.vision-art');
  if (visionArt) {
    const hud = document.createElement('div');
    hud.className = 'card-sim-hud vision-hud mono';
    hud.innerHTML = `<div class="sim-pills" role="group" aria-label="Mode simulasi vision"><button type="button" class="sim-pill is-active" data-mode="SOBEL ROI">SOBEL ROI</button><button type="button" class="sim-pill" data-mode="YOLO BBOX">YOLO BBOX</button><button type="button" class="sim-pill" data-mode="OPENVINO FP16">OPENVINO</button></div><div class="sim-readout">MODE: SOBEL ROI · GRADIENT [128, 94]</div>`;
    visionArt.append(hud);
    const readout = hud.querySelector('.sim-readout');
    let activeVisionMode = 'SOBEL ROI';
    hud.querySelectorAll('.sim-pill').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        activeVisionMode = btn.dataset.mode;
        hud.querySelectorAll('.sim-pill').forEach(b => b.classList.toggle('is-active', b === btn));
        visionArt.dataset.visionMode = activeVisionMode;
        readout.textContent = `MODE: ${activeVisionMode} · LOCKED`;
      });
    });
    visionArt.addEventListener('pointermove', e => {
      const r = visionArt.getBoundingClientRect();
      const x = Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 255);
      const y = Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 255);
      readout.textContent = `MODE: ${activeVisionMode} · ROI [${x}, ${y}]`;
      const shell = visionArt.querySelector('.optic-shell');
      if (shell && !reduced.matches && !document.body.classList.contains('motion-paused')) {
        const rx = (((e.clientY - r.top) / Math.max(1, r.height)) - 0.5) * -24;
        const ry = (((e.clientX - r.left) / Math.max(1, r.width)) - 0.5) * 28;
        shell.style.transform = `rotateY(${ry - 14}deg) rotateX(${rx + 10}deg)`;
      }
    }, { passive: true });
  }

  const chatArt = cards[1]?.querySelector('.chatbot-art');
  if (chatArt) {
    const msgBox = chatArt.querySelector('.chat-message');
    const promptBar = document.createElement('div');
    promptBar.className = 'card-sim-hud chat-hud mono';
    promptBar.innerHTML = `<div class="sim-pills" role="group" aria-label="Coba prompt chatbot"><button type="button" class="sim-pill is-active" data-reply="hello, possibility">Prompt 01</button><button type="button" class="sim-pill" data-reply="ROS2 + YOLO siap diuji">Prompt 02</button><button type="button" class="sim-pill" data-reply="Streamlit + OpenAI API">Prompt 03</button></div>`;
    chatArt.append(promptBar);
    promptBar.querySelectorAll('.sim-pill').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        promptBar.querySelectorAll('.sim-pill').forEach(b => b.classList.toggle('is-active', b === btn));
        if (msgBox) {
          msgBox.innerHTML = `${btn.dataset.reply}<span>_</span>`;
        }
      });
    });
  }

  const encodeArt = cards[2]?.querySelector('.encode-art');
  if (encodeArt) {
    const encodeHud = document.createElement('div');
    encodeHud.className = 'card-sim-hud encode-hud mono';
    encodeHud.innerHTML = `<div class="sim-pills" role="group" aria-label="Mode arsitektur Encode"><button type="button" class="sim-pill is-active" data-glyph="e" data-tag="ROUTE::GET('/')">BLADE</button><button type="button" class="sim-pill" data-glyph="R" data-tag="ARTISAN SERVE">ROUTE</button><button type="button" class="sim-pill" data-glyph="M" data-tag="MVC CONTROLLER">MVC</button></div><div class="sim-readout">STACK: LARAVEL · ROUTE::GET('/')</div>`;
    encodeArt.append(encodeHud);
    const orbitGlyph = encodeArt.querySelector('.encode-orbit');
    const readout = encodeHud.querySelector('.sim-readout');
    encodeHud.querySelectorAll('.sim-pill').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        encodeHud.querySelectorAll('.sim-pill').forEach(b => b.classList.toggle('is-active', b === btn));
        if (orbitGlyph) orbitGlyph.textContent = btn.dataset.glyph;
        readout.textContent = `STACK: LARAVEL · ${btn.dataset.tag}`;
      });
    });
  }

  const controls = document.createElement('div');
  controls.className = 'showcase-controls';
  controls.innerHTML = '<button class="slide-prev" aria-label="Proyek sebelumnya">←</button><div class="slide-tabs"></div><span class="slide-status sr-only" role="status" aria-live="polite"></span><button class="slide-next" aria-label="Proyek berikutnya">→</button>';
  grid.after(controls);
  const tabs = controls.querySelector('.slide-tabs');

  cards.forEach((card, i) => {
    card.id = `project-slide-${i + 1}`;
    card.classList.remove('reveal');
    const b = document.createElement('button');
    b.textContent = `0${i + 1} / ${card.querySelector('h3').textContent}`;
    b.setAttribute('aria-controls', card.id);
    b.addEventListener('click', () => show(i));
    tabs.append(b);
  });

  function show(next, announce = true) {
    const previous = index;
    index = (next + cards.length) % cards.length;
    animations.forEach(a => a.cancel());
    animations = [];
    cards.forEach((card, i) => {
      card.hidden = i !== index;
      card.inert = i !== index;
    });
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    if (announce) {
      controls.querySelector('.slide-status').textContent = `Proyek ${index + 1} dari ${cards.length}: ${cards[index].querySelector('h3').textContent}`;
    }
    if (announce && !reduced.matches && !document.body.classList.contains('motion-paused')) {
      animations.push(cards[index].querySelector('.project-art').animate(
        [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }],
        { duration: 650, easing: 'cubic-bezier(.25,.46,.45,.94)' }
      ));
    }
    if (!reduced.matches && !document.body.classList.contains('motion-paused') && announce) {
      const direction = next > previous ? 1 : -1;
      const card = cards[index];
      [
        [card.querySelector('.poster-bottom'), 30, 0],
        [card.querySelector('.optic-object,.chat-visual,.encode-visual'), 90, 100],
        [card.querySelector('.project-info'), 20, 140],
      ].forEach(([el, distance, delay]) => {
        if (el) {
          animations.push(el.animate(
            [
              { opacity: 0, transform: `translateX(${direction * distance}px) rotate(${direction * 3}deg)` },
              { opacity: 1, transform: 'translateX(0) rotate(0)' },
            ],
            { duration: 750, delay, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }
          ));
        }
      });
    }
  }

  controls.querySelector('.slide-prev').addEventListener('click', () => show(index - 1));
  controls.querySelector('.slide-next').addEventListener('click', () => show(index + 1));
  grid.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      show(index + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });

  let start = null, suppress = false;
  grid.addEventListener('pointerdown', e => {
    if (e.target.closest('.sim-pill')) return;
    if (e.button === 0) start = { x: e.clientX, y: e.clientY };
  });
  grid.addEventListener('pointerup', e => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      suppress = true;
      show(index + (dx < 0 ? 1 : -1));
      setTimeout(() => (suppress = false), 0);
    }
  });
  grid.addEventListener('pointercancel', () => (start = null));
  grid.addEventListener('click', e => {
    if (suppress) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  grid.addEventListener('dragstart', e => e.preventDefault());
  reduced.addEventListener('change', () => { animations.forEach(a => a.cancel()); });
  show(0, false);
})();

// 4. Interactive Experience Details & Portrait 3D Tilt (#about)
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = document.querySelector('.profile-portrait');
  if (portrait) {
    portrait.addEventListener('pointermove', e => {
      if (reduced.matches || document.body.classList.contains('motion-paused') || e.pointerType === 'touch') return;
      const r = portrait.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      portrait.style.transform = `perspective(900px) rotateX(${(-ny * 7).toFixed(2)}deg) rotateY(${(nx * 9).toFixed(2)}deg)`;
    }, { passive: true });
    portrait.addEventListener('pointerleave', () => {
      portrait.style.transform = '';
    });
  }

  const expDetails = [
    'Mengoordinasikan tim software, hardware, dan mekanik di divisi KRSRI DewoRobotic UNESA, serta mendukung integrasi ROS2, YOLO, dan OpenVINO untuk persepsi robot otonom.',
    'Mengembangkan software dengan Python dan C++, merancang struktur mekanik menggunakan Autodesk Inventor, dan menguji visi komputer pada sistem robot.',
    'Fokus studi pada kecerdasan buatan, robotika otonom, pengolahan citra digital, dan rekayasa perangkat lunak di Universitas Negeri Surabaya.',
  ];
  const expRows = document.querySelectorAll('.experience-list > div');
  expRows.forEach((row, idx) => {
    const detail = document.createElement('p');
    detail.className = 'exp-detail';
    detail.textContent = expDetails[idx] || '';
    detail.hidden = idx !== 0;
    const contentCol = row.querySelector('div');
    if (contentCol) contentCol.append(detail);
    row.classList.toggle('is-open', idx === 0);
    row.tabIndex = 0;
    row.setAttribute('role', 'button');
    row.setAttribute('aria-expanded', String(idx === 0));
    const toggle = () => {
      const open = !detail.hidden;
      detail.hidden = open;
      row.classList.toggle('is-open', !open);
      row.setAttribute('aria-expanded', String(!open));
    };
    row.addEventListener('click', toggle);
    row.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
})();

// 5. Algorithmic Art & Cybernetic Robotics Playground (#lab) + Interactive Skill Inspector
(() => {
  const labSection = document.querySelector('#lab');
  if (!labSection) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => reduced.matches || document.body.classList.contains('motion-paused');

  // Skill tag inspector
  const tagDescriptions = {
    'ROS2': 'ROS2 — Middleware komunikasi node sensor, aktuator, dan navigasi robot otonom di DewoRobotic KRSRI.',
    'Gazebo Sim': 'Gazebo Sim — Simulasi fisika dan kinematika robot sebelum pengujian di perangkat keras.',
    'C++': 'C++ — Pemrograman kontrol sistem berkinerja tinggi, kinematika, dan komunikasi embedded.',
    'Embedded': 'Embedded Systems — Integrasi mikrokontroler, sensor jarak, servo, dan aktuator fisik.',
    'Python': 'Python — Bahasa utama untuk pipeline computer vision, pengolahan citra Sobel, dan eksperimen AI.',
    'YOLO': 'YOLO — Deteksi objek real-time untuk mengenali target dan area objek pada kamera robot.',
    'OpenVINO': 'OpenVINO — Optimasi inferensi model computer vision agar berjalan efisien.',
    'ResNet': 'ResNet — Eksplorasi arsitektur deep learning untuk klasifikasi dan ekstraksi fitur visual.',
    'Laravel': 'Laravel — Framework ekosistem web full-stack pada proyek aplikasi Encode.',
    'JavaScript': 'JavaScript — Pengembangan antarmuka interaktif, visualisasi kanvas 2D, dan WebGL Three.js.',
    'Figma': 'Figma — Perancangan sistem desain, eksplorasi tipografi editorial, dan prototipe UI.',
    'Inventor': 'Autodesk Inventor — Pemodelan CAD 3D untuk sasis dan komponen mekanik robot KRSRI.',
  };

  const toolkitGrid = labSection.querySelector('.toolkit-grid');
  const inspectorBar = document.createElement('div');
  inspectorBar.className = 'toolkit-inspector mono';
  inspectorBar.setAttribute('role', 'status');
  inspectorBar.setAttribute('aria-live', 'polite');
  inspectorBar.innerHTML = `<span class="inspector-badge">INSPECTOR // KLIK TAG ALAT</span><span class="inspector-text">Pilih salah satu tag di atas untuk melihat bagaimana alat tersebut digunakan dalam eksplorasi robotika, AI, dan web.</span>`;
  toolkitGrid.after(inspectorBar);

  const allTags = [...labSection.querySelectorAll('.tags span')];
  allTags.forEach(tagEl => {
    tagEl.tabIndex = 0;
    tagEl.setAttribute('role', 'button');
    const activateTag = () => {
      const name = tagEl.textContent.trim();
      allTags.forEach(t => t.classList.toggle('is-selected', t === tagEl));
      inspectorBar.querySelector('.inspector-badge').textContent = `TOOL // ${name.toUpperCase()}`;
      inspectorBar.querySelector('.inspector-text').textContent = tagDescriptions[name] || `${name} — Bagian dari toolkit eksplorasi teknis Rico Firmansyah.`;
    };
    tagEl.addEventListener('click', activateTag);
    tagEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activateTag(); }
    });
  });

  // Algorithmic Art & Cybernetic Simulation Studio (Algorithmic-Art Skill Pattern)
  const studio = document.createElement('div');
  studio.className = 'cyber-studio';
  studio.innerHTML = `
    <div class="cyber-header">
      <div>
        <p class="eyebrow"><span class="section-index">03.B /</span> ALGORITHMIC ART & CYBERNETIC SANDBOX</p>
        <h3>Cybernetic Emergence — <em>Interactive Generative Lab.</em></h3>
      </div>
      <div class="cyber-modes mono" role="group" aria-label="Pilih algoritma simulasi">
        <button type="button" class="cyber-mode-btn is-active" data-alg="flow" aria-pressed="true">01 / FLOW FIELD</button>
        <button type="button" class="cyber-mode-btn" data-alg="swarm" aria-pressed="false">02 / SWARM BOIDS</button>
        <button type="button" class="cyber-mode-btn" data-alg="sobel" aria-pressed="false">03 / SOBEL WAVE</button>
      </div>
    </div>
    <div class="cyber-body">
      <div class="cyber-canvas-wrap">
        <canvas class="cyber-canvas" aria-label="Kanvas seni algoritmik interaktif"></canvas>
        <div class="cyber-overlay mono">
          <span class="cyber-seed-badge">SEED #12345 · FLOW FIELD</span>
          <span class="cyber-coords">GERAKKAN KURSOR / KLIK KANVAS UNTUK IMPULS</span>
        </div>
      </div>
      <aside class="cyber-controls" aria-label="Kontrol parameter algoritmik">
        <div class="cyber-group">
          <span class="cyber-label mono">SEED NAVIGATION (REPRODUCIBLE)</span>
          <div class="cyber-seed-row">
            <button type="button" class="cyber-btn" data-seed-act="prev" aria-label="Seed sebelumnya">←</button>
            <input type="number" class="cyber-seed-input mono" value="12345" min="1" max="999999" aria-label="Nomor seed">
            <button type="button" class="cyber-btn" data-seed-act="next" aria-label="Seed berikutnya">→</button>
            <button type="button" class="cyber-btn cyber-btn-accent" data-seed-act="random">↻ Acak</button>
          </div>
        </div>
        <div class="cyber-group">
          <label class="cyber-label mono" for="cyber-count">DENSITAS AGEN <span id="cyber-count-val">180</span></label>
          <input id="cyber-count" type="range" min="60" max="320" step="20" value="180">
        </div>
        <div class="cyber-group">
          <label class="cyber-label mono" for="cyber-speed">KECEPATAN MEDAN <span id="cyber-speed-val">1.0</span></label>
          <input id="cyber-speed" type="range" min="0.2" max="2.4" step="0.2" value="1.0">
        </div>
        <div class="cyber-group">
          <label class="cyber-label mono" for="cyber-scale">SKALA HARMONIK <span id="cyber-scale-val">4.0</span></label>
          <input id="cyber-scale" type="range" min="1.0" max="9.0" step="0.5" value="4.0">
        </div>
        <div class="cyber-actions">
          <button type="button" class="cyber-btn" data-cyber-act="pulse">⚡ Impuls</button>
          <button type="button" class="cyber-btn" data-cyber-act="reset">Reset</button>
          <button type="button" class="cyber-btn cyber-btn-accent" data-cyber-act="save">Unduh PNG ↓</button>
        </div>
      </aside>
    </div>
  `;
  const labNote = labSection.querySelector('.lab-note');
  labNote.before(studio);

  const cCanvas = studio.querySelector('.cyber-canvas');
  const cCtx = cCanvas.getContext('2d');
  const seedInput = studio.querySelector('.cyber-seed-input');
  const seedBadge = studio.querySelector('.cyber-seed-badge');
  const coordsBadge = studio.querySelector('.cyber-coords');
  const countSlider = studio.querySelector('#cyber-count');
  const speedSlider = studio.querySelector('#cyber-speed');
  const scaleSlider = studio.querySelector('#cyber-scale');

  let state = {
    seed: 12345,
    mode: 'flow',
    count: 180,
    speed: 1.0,
    scale: 4.0,
    agents: [],
    width: 600,
    height: 360,
    time: 0,
    pointer: { x: 300, y: 180, active: false, pulse: 0 },
    visible: false,
    raf: 0,
  };

  // Deterministic PRNG (Mulberry32) for reproducible seeded algorithmic art
  function mulberry32(a) {
    return function() {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let perm = new Uint8Array(512);
  function initSystem(clearCanvas = true) {
    const rand = mulberry32(state.seed);
    const p = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [p[i], p[j]] = [p[j], p[i]];
    }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

    state.agents = Array.from({ length: state.count }, (_, i) => ({
      x: rand() * state.width,
      y: rand() * state.height,
      vx: (rand() - 0.5) * 2,
      vy: (rand() - 0.5) * 2,
      hue: i % 5 === 0 ? '#7aebc6' : i % 7 === 0 ? '#c0a7f6' : '#c1f66b',
      size: 1.2 + rand() * 1.8,
    }));

    seedBadge.textContent = `SEED #${state.seed} · ${state.mode.toUpperCase()}`;
    if (clearCanvas && state.width > 0) {
      cCtx.fillStyle = '#111410';
      cCtx.fillRect(0, 0, state.width, state.height);
      drawCyberFrame(0.016);
    }
  }

  function noise2D(x, y) {
    const xi = Math.floor(x) & 255;
    const yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const aa = perm[perm[xi] + yi];
    const ab = perm[perm[xi] + yi + 1];
    const ba = perm[perm[xi + 1] + yi];
    const bb = perm[perm[xi + 1] + yi + 1];
    const l1 = aa + u * (ba - aa);
    const l2 = ab + u * (bb - ab);
    return (l1 + v * (l2 - l1)) / 255;
  }

  function resizeCyber() {
    const rect = cCanvas.parentElement.getBoundingClientRect();
    state.width = Math.max(260, Math.floor(rect.width));
    state.height = Math.max(240, Math.floor(rect.height));
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    cCanvas.width = state.width * dpr;
    cCanvas.height = state.height * dpr;
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initSystem(true);
  }

  function drawCyberFrame(dt) {
    const { width, height, mode, speed, scale, agents, pointer } = state;
    state.time += dt * speed;
    pointer.pulse = Math.max(0, pointer.pulse - dt * 2);

    if (mode === 'flow') {
      cCtx.fillStyle = 'rgba(17, 20, 16, 0.14)';
      cCtx.fillRect(0, 0, width, height);
      const sc = scale * 0.0025;
      for (const a of agents) {
        const px = a.x, py = a.y;
        const n = noise2D(a.x * sc + state.time * 0.18, a.y * sc) * Math.PI * 4;
        let vx = Math.cos(n) * (1.4 * speed);
        let vy = Math.sin(n) * (1.4 * speed);
        if (pointer.active || pointer.pulse > 0) {
          const dx = a.x - pointer.x;
          const dy = a.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 18000 && d2 > 4) {
            const d = Math.sqrt(d2);
            const force = (1 + pointer.pulse * 3) * (1 - d / 135);
            vx += (-dy / d + (dx / d) * pointer.pulse) * force * 2.4;
            vy += (dx / d + (dy / d) * pointer.pulse) * force * 2.4;
          }
        }
        a.x += vx;
        a.y += vy;
        cCtx.strokeStyle = a.hue;
        cCtx.lineWidth = a.size;
        cCtx.beginPath();
        cCtx.moveTo(px, py);
        cCtx.lineTo(a.x, a.y);
        cCtx.stroke();
        if (a.x < 0) a.x += width;
        if (a.x > width) a.x -= width;
        if (a.y < 0) a.y += height;
        if (a.y > height) a.y -= height;
      }
    } else if (mode === 'swarm') {
      cCtx.fillStyle = 'rgba(17, 20, 16, 0.28)';
      cCtx.fillRect(0, 0, width, height);
      const targetX = pointer.active ? pointer.x : width * 0.5 + Math.cos(state.time * 0.8) * (width * 0.22);
      const targetY = pointer.active ? pointer.y : height * 0.5 + Math.sin(state.time * 1.1) * (height * 0.22);

      // Draw beacon target
      cCtx.strokeStyle = 'rgba(193, 246, 107, 0.28)';
      cCtx.lineWidth = 1;
      cCtx.beginPath();
      cCtx.arc(targetX, targetY, 22 + Math.sin(state.time * 3) * 6, 0, Math.PI * 2);
      cCtx.stroke();

      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];
        const dx = targetX - a.x;
        const dy = targetY - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        // Orbit + seek behavior
        const orbitAngle = Math.atan2(dy, dx) + (dist < 75 ? Math.PI * 0.65 : 0.28);
        a.vx = a.vx * 0.92 + Math.cos(orbitAngle) * 0.28 * speed;
        a.vy = a.vy * 0.92 + Math.sin(orbitAngle) * 0.28 * speed;
        if (pointer.pulse > 0.05 && dist < 180) {
          a.vx -= (dx / dist) * pointer.pulse * 4;
          a.vy -= (dy / dist) * pointer.pulse * 4;
        }
        a.x = (a.x + a.vx + width) % width;
        a.y = (a.y + a.vy + height) % height;

        const heading = Math.atan2(a.vy, a.vx);
        cCtx.save();
        cCtx.translate(a.x, a.y);
        cCtx.rotate(heading);
        cCtx.fillStyle = a.hue;
        cCtx.beginPath();
        cCtx.moveTo(6, 0);
        cCtx.lineTo(-4, 3.2);
        cCtx.lineTo(-2, 0);
        cCtx.lineTo(-4, -3.2);
        cCtx.closePath();
        cCtx.fill();
        cCtx.restore();

        if (i % 6 === 0 && dist < 130) {
          cCtx.strokeStyle = 'rgba(193, 246, 107, 0.12)';
          cCtx.beginPath();
          cCtx.moveTo(a.x, a.y);
          cCtx.lineTo(targetX, targetY);
          cCtx.stroke();
        }
      }
    } else {
      // Sobel Wave Interference Grid
      cCtx.fillStyle = '#111410';
      cCtx.fillRect(0, 0, width, height);
      const step = Math.max(18, Math.round(36 - scale * 1.8));
      const px = pointer.active ? pointer.x : width * 0.5;
      const py = pointer.active ? pointer.y : height * 0.5;
      for (let y = step / 2; y < height; y += step) {
        for (let x = step / 2; x < width; x += step) {
          const dx = x - px;
          const dy = y - py;
          const d = Math.hypot(dx, dy);
          const wave = Math.sin(d * 0.045 - state.time * 2.4 + (state.seed % 17));
          const angle = Math.atan2(dy, dx) + wave * 1.2;
          const len = (step * 0.42) * (0.55 + 0.45 * Math.abs(wave));
          cCtx.strokeStyle = wave > 0.2 ? '#c1f66b' : wave < -0.2 ? '#7aebc6' : '#46523d';
          cCtx.lineWidth = wave > 0.4 ? 1.8 : 1;
          cCtx.beginPath();
          cCtx.moveTo(x - Math.cos(angle) * len, y - Math.sin(angle) * len);
          cCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
          cCtx.stroke();
        }
      }
    }
  }

  function cyberLoop() {
    state.raf = 0;
    if (!state.visible || document.hidden) return;
    drawCyberFrame(0.016);
    if (!paused()) state.raf = requestAnimationFrame(cyberLoop);
  }

  function wakeCyber() {
    if (!state.raf && state.visible && !document.hidden && !paused()) {
      state.raf = requestAnimationFrame(cyberLoop);
    }
  }

  new ResizeObserver(resizeCyber).observe(cCanvas.parentElement);
  new IntersectionObserver(entries => {
    state.visible = entries[0].isIntersecting;
    if (state.visible) {
      drawCyberFrame(0.016);
      wakeCyber();
    }
  }).observe(studio);

  cCanvas.parentElement.addEventListener('pointermove', e => {
    const r = cCanvas.getBoundingClientRect();
    state.pointer.x = e.clientX - r.left;
    state.pointer.y = e.clientY - r.top;
    state.pointer.active = true;
    coordsBadge.textContent = `XY [${Math.round(state.pointer.x)}, ${Math.round(state.pointer.y)}] · INTERAKTIF`;
    if (paused()) drawCyberFrame(0.016);
    else wakeCyber();
  }, { passive: true });

  cCanvas.parentElement.addEventListener('pointerdown', () => {
    state.pointer.pulse = 1;
    if (paused()) drawCyberFrame(0.016);
    else wakeCyber();
  });

  cCanvas.parentElement.addEventListener('pointerleave', () => {
    state.pointer.active = false;
    coordsBadge.textContent = 'GERAKKAN KURSOR / KLIK KANVAS UNTUK IMPULS';
  });

  studio.querySelectorAll('.cyber-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.alg;
      studio.querySelectorAll('.cyber-mode-btn').forEach(b => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      initSystem(true);
      wakeCyber();
    });
  });

  studio.querySelectorAll('[data-seed-act]').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.seedAct;
      if (act === 'prev') state.seed = Math.max(1, state.seed - 1);
      else if (act === 'next') state.seed += 1;
      else state.seed = Math.floor(Math.random() * 900000) + 10000;
      seedInput.value = String(state.seed);
      initSystem(true);
      wakeCyber();
    });
  });

  seedInput.addEventListener('change', () => {
    const val = parseInt(seedInput.value, 10);
    if (Number.isFinite(val) && val > 0) {
      state.seed = val;
      initSystem(true);
      wakeCyber();
    } else {
      seedInput.value = String(state.seed);
    }
  });

  countSlider.addEventListener('input', () => {
    state.count = Number(countSlider.value);
    studio.querySelector('#cyber-count-val').textContent = String(state.count);
    initSystem(false);
    if (paused()) drawCyberFrame(0.016);
  });

  speedSlider.addEventListener('input', () => {
    state.speed = Number(speedSlider.value);
    studio.querySelector('#cyber-speed-val').textContent = state.speed.toFixed(1);
  });

  scaleSlider.addEventListener('input', () => {
    state.scale = Number(scaleSlider.value);
    studio.querySelector('#cyber-scale-val').textContent = state.scale.toFixed(1);
    if (paused()) drawCyberFrame(0.016);
  });

  studio.querySelectorAll('[data-cyber-act]').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.cyberAct;
      if (act === 'pulse') {
        state.pointer.pulse = 1.2;
        drawCyberFrame(0.016);
        wakeCyber();
      } else if (act === 'reset') {
        state.seed = 12345;
        state.count = 180;
        state.speed = 1.0;
        state.scale = 4.0;
        seedInput.value = '12345';
        countSlider.value = '180';
        speedSlider.value = '1.0';
        scaleSlider.value = '4.0';
        studio.querySelector('#cyber-count-val').textContent = '180';
        studio.querySelector('#cyber-speed-val').textContent = '1.0';
        studio.querySelector('#cyber-scale-val').textContent = '4.0';
        initSystem(true);
        wakeCyber();
      } else if (act === 'save') {
        const link = document.createElement('a');
        link.download = `rico-cybernetic-seed-${state.seed}.png`;
        link.href = cCanvas.toDataURL('image/png');
        link.click();
      }
    });
  });
})();

// 6. Desktop Magnetic Cursor Ring & Button Micro-Interactions
(() => {
  const finePointer = matchMedia('(pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!finePointer.matches) return;

  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  document.body.append(cursor);

  let cx = -100, cy = -100, tx = -100, ty = -100, raf = 0;
  function renderCursor() {
    raf = 0;
    if (reduced.matches || document.body.classList.contains('motion-paused')) {
      cursor.style.opacity = '0';
      return;
    }
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    if (Math.hypot(tx - cx, ty - cy) > 0.4) {
      raf = requestAnimationFrame(renderCursor);
    }
  }

  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || reduced.matches || document.body.classList.contains('motion-paused')) return;
    tx = e.clientX;
    ty = e.clientY;
    cursor.style.opacity = '1';
    const interactive = e.target.closest('a, button, input, .project-card, .experience-list > div, .tags span');
    cursor.classList.toggle('is-hover', Boolean(interactive));
    if (!raf) raf = requestAnimationFrame(renderCursor);
  }, { passive: true });

  addEventListener('pointerleave', () => { cursor.style.opacity = '0'; });
})();
