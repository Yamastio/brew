(() => {
  if (!window.isSecureContext || !('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const tools = document.querySelector('.app-tools');
  const button = document.getElementById('installApp');
  const status = document.getElementById('offlineStatus');
  const help = document.getElementById('installHelp');
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let promptEvent, ready = false;

  function update() {
    const id = document.documentElement.lang === 'id';
    tools.hidden = !ready;
    status.textContent = id ? 'Siap digunakan offline' : 'Ready for offline use';
    button.hidden = installed || (!ios && !promptEvent);
    button.textContent = id ? 'Pasang Mr. Brew' : 'Install Mr. Brew';
    help.textContent = id ? 'Di Safari, ketuk Bagikan, pilih Tambah ke Layar Utama, lalu ketuk Tambah.' : 'In Safari, tap Share, choose Add to Home Screen, then tap Add.';
    if (button.hidden) help.hidden = true;
  }
  new MutationObserver(update).observe(document.documentElement, {attributeFilter:['lang']});
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); promptEvent = event; update();
  });
  window.addEventListener('appinstalled', () => { installed = true; update(); });
  button.onclick = async () => {
    if (!promptEvent) { help.hidden = !help.hidden; return; }
    const request = promptEvent;
    promptEvent = null;
    update();
    await request.prompt();
  };
  navigator.serviceWorker.register('./sw.js').then(async () => {
    await navigator.serviceWorker.ready;
    ready = true; update();
  }).catch(error => console.warn('Mr. Brew offline:', error));
})();
