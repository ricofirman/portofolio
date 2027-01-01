const copy = document.querySelector('#contact button');
const email = document.querySelector('#email');
const statusLine = document.querySelector('[role="status"]');
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.textContent);
      statusLine.textContent = 'Alamat email disalin.';
    } catch {
      statusLine.textContent = 'Pilih alamat email di atas untuk menyalinnya secara manual.';
    }
  });
}

// Keep the current location in sync with scrolling and browser history.
const home = document.querySelector('nav a[href="#home"]');
const projects = document.querySelector('nav a[href="#work"]');
const contact = document.querySelector('nav a[href="#contact"]');
const workSection = document.querySelector('#work');
const contactSection = document.querySelector('#contact');
let current = home;

function updateLocation() {
  const work = workSection.getBoundingClientRect();
  const marker = Math.min(innerHeight / 3, 180);
  const inContact = contactSection.getBoundingClientRect().top <= marker ||
    scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  const next = inContact ? contact : work.top <= marker && work.bottom > marker ? projects : home;
  if (next === current) return;
  current.removeAttribute('aria-current');
  next.setAttribute('aria-current', next === home ? 'page' : 'location');
  current = next;
}
window.addEventListener('scroll', updateLocation, { passive: true });
window.addEventListener('resize', updateLocation);
window.addEventListener('pageshow', updateLocation);

const list = document.querySelector('#project-list');
const slides = Array.from(list.children);
const tools = document.querySelector('.gallery-tools');
const mode = tools.querySelector('#view-mode');
const controls = tools.querySelector('.slide-tools');
const announcement = tools.querySelector('.announcement');
const number = value => String(value).padStart(2, '0');
let selected = 0;
let showAll = false;

function renderProjects(direction = 0) {
  list.classList.toggle('slider', !showAll);
  slides.forEach((slide, index) => {
    slide.hidden = !showAll && index !== selected;
    slide.classList.toggle('entering', direction !== 0 && index === selected);
  });
  list.style.setProperty('--exit', direction < 0 ? '100%' : '-100%');
  controls.hidden = showAll;
  mode.querySelector('span').textContent = showAll ? 'Satu per satu' : 'Lihat semua';
  const count = (selected + 1) + ' dari ' + slides.length;
  tools.querySelector('.position').textContent = number(selected + 1) + ' / ' + number(slides.length);
  tools.querySelector('.progress').style.setProperty('--progress', (selected + 1) / slides.length * 100 + '%');
  const title = slides[selected].querySelector('h3').textContent.trim();
  announcement.textContent = showAll ? 'Semua proyek ditampilkan' : count + ', ' + title;
  updateLocation();
}

function advance(direction) {
  const previous = slides[selected].querySelector('img');
  list.style.setProperty('--previous', 'url("' + previous.src + '")');
  selected = (selected + direction + slides.length) % slides.length;
  renderProjects(direction);
}

mode.addEventListener('click', () => {
  showAll = !showAll;
  renderProjects();
});
tools.querySelector('#previous').addEventListener('click', () => advance(-1));
tools.querySelector('#next').addEventListener('click', () => advance(1));
workSection.addEventListener('keydown', event => {
  if (showAll || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const direction = event.key === 'ArrowRight' ? 1 : -1;
  if (list.contains(event.target)) tools.querySelector(direction > 0 ? '#next' : '#previous').focus({ preventScroll: true });
  advance(direction);
});

let gesture;
list.addEventListener('pointerdown', event => {
  if (!showAll && event.isPrimary && event.pointerType !== 'mouse') {
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }
});
list.addEventListener('pointercancel', () => { gesture = null; });
list.addEventListener('pointerup', event => {
  if (!gesture || gesture.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  gesture = null;
  if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) advance(dx < 0 ? 1 : -1);
});

tools.hidden = false;
renderProjects();
