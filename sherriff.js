
/* Sherriff Studio: local dashboard preferences only. No fake account connection. */
(() => {
  const target = document.getElementById('shDailyTarget');
  const batch = document.getElementById('videoCount');
  if (!target) return;
  const saved = localStorage.getItem('sh_daily_target') || '50';
  target.value = saved;
  target.addEventListener('change', () => {
    localStorage.setItem('sh_daily_target', target.value);
    if (batch) batch.value = target.value;
    if (batch) batch.dispatchEvent(new Event('change'));
  });
  if (batch) {
    batch.value = target.value;
    batch.addEventListener('change', () => {
      target.value = batch.value;
      localStorage.setItem('sh_daily_target', batch.value);
    });
  }
})();
