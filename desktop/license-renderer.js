const form = document.getElementById('form');
const keyInput = document.getElementById('key');
const statusEl = document.getElementById('status');
const button = document.getElementById('submit');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  button.disabled = true; button.textContent = 'جارٍ التحقق...';
  statusEl.textContent = '';
  try {
    const result = await window.ofaqDesktop.activate(keyInput.value);
    statusEl.style.color = '#6ee7b7';
    statusEl.textContent = 'تم التفعيل. أغلق البرنامج وافتحه مرة أخرى.';
  } catch (error) {
    statusEl.style.color = '#fda4af';
    statusEl.textContent = error.message || 'فشل التفعيل.';
  } finally { button.disabled = false; button.textContent = 'تفعيل البرنامج'; }
});
