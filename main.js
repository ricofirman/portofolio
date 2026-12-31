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
