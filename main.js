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
