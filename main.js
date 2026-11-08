(() => {
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = false;
  let scene;
  let anime;
  const activeAnimations = new Set();
  const motionButton = document.querySelector('#motion-toggle');
  const shapeButton = document.querySelector('#change-shape');
  const status = document.querySelector('#scene-status');
  const isPaused = () => userPaused || motionPreference.matches;

  function syncMotion() {
    const paused = isPaused();
    document.body.classList.toggle('motion-paused', paused);
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.querySelector('.motion-label').textContent = paused ? 'Aktifkan motion' : 'Jeda motion';
    motionButton.querySelector('.pause-icon').textContent = paused ? '▷' : 'Ⅱ';
    // The operating system preference takes priority over manual playback.
    motionButton.disabled = motionPreference.matches;
    motionButton.title = motionPreference.matches ? 'Motion dinonaktifkan mengikuti pengaturan perangkat' : '';
    for (const animation of activeAnimations) {
      if (paused) animation.complete();
    }
    activeAnimations.clear();
    scene?.setPaused(paused);
  }
  motionButton.addEventListener('click', () => { userPaused = !userPaused; syncMotion(); });
  motionPreference.addEventListener('change', syncMotion);
  syncMotion();

  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#mobile-nav');
  function closeMenu() {
    menu.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Buka menu');
  }
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    menu.hidden = !open;
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) { closeMenu(); menuButton.focus(); }
  });
  document.addEventListener('click', event => {
    if (!menu.hidden && !menu.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  matchMedia('(min-width: 521px)').addEventListener('change', closeMenu);

  const time = document.querySelector('#local-time');
  function updateClock() {
    time.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()) + ' WIB';
  }
  updateClock();
  const clockInterval = setInterval(updateClock, 60000);
  const progress = document.querySelector('.scroll-progress');
  let scrollScheduled = false;
  function updateProgress() {
    const distance = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${distance > 0 ? Math.min(1, scrollY / distance) : 0})`;
    scrollScheduled = false;
  }
  addEventListener('scroll', () => {
    if (!scrollScheduled) { scrollScheduled = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });
  addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  document.querySelector('#copy-email').addEventListener('click', async () => {
    const feedback = document.querySelector('#copy-status');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText('ricofirmansya250@gmail.com');
      feedback.textContent = 'Email tersalin!';
    } catch {
      feedback.textContent = 'Pilih alamat email untuk menyalinnya.';
      const selection = getSelection();
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('.email-link'));
      selection.removeAllRanges();
      selection.addRange(range);
    }
  });

  async function initMotion() {
    try {
      anime = await import('https://cdn.jsdelivr.net/npm/animejs@4.5.0/dist/bundles/anime.esm.min.js');
      document.body.dataset.animationEngine = 'animejs';
      if (!isPaused()) {
        const intro = anime.animate('.title-line', {
          opacity: [0, 1], y: [35, 0], duration: 950,
          delay: anime.stagger(95), ease: 'outExpo',
          onComplete: self => activeAnimations.delete(self),
        });
        activeAnimations.add(intro);
      }
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          if (isPaused()) return;
          entry.target.classList.add('is-revealing');
          const animation = anime.animate(entry.target, {
            opacity: [0.25, 1], y: [24, 0], duration: 800, ease: 'outExpo',
            onComplete: self => { entry.target.classList.remove('is-revealing'); activeAnimations.delete(self); },
          });
          activeAnimations.add(animation);
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
      addEventListener('pagehide', () => observer.disconnect(), { once: true });
    } catch {
      // CSS retains the complete layout and readable content without the CDN.
      document.body.dataset.animationEngine = 'css-fallback';
    }
  }

  async function initScene() {
    try {
      const { createScene } = await import('./scene.js');
      scene = await createScene(document.querySelector('#scene'), { paused: isPaused() });
      scene.setPaused(isPaused());
      document.querySelector('#hero-art').classList.add('has-webgl');
      document.querySelector('#scene').dataset.state = 'ready';
      shapeButton.disabled = !scene.canChangeShape;
      shapeButton.addEventListener('click', () => {
        const name = scene.nextShape();
        status.textContent = `Bentuk 3D: ${name}.`;
      });
      if (scene.modelLoadFailed) status.textContent = 'Model belum dapat dimuat; menampilkan studi bentuk bawaan.';
    } catch {
      document.querySelector('#scene').dataset.state = 'fallback';
      status.textContent = 'Menampilkan studi bentuk ringan. Tampilan 3D memerlukan WebGL dan koneksi internet.';
    }
  }
  initMotion();
  initScene();
  addEventListener('pagehide', () => { scene?.dispose(); clearInterval(clockInterval); }, { once: true });
})();
