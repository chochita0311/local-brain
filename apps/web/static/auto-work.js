(() => {
  const form = document.querySelector('[data-auto-work-refresh]');
  if (!form) return;
  const button = form.querySelector('[data-auto-work-refresh-button]');
  const progress = form.querySelector('[data-auto-work-progress]');
  form.addEventListener('submit', (event) => {
    if (button.disabled) {
      event.preventDefault();
      return;
    }
    button.disabled = true;
    button.textContent = '분석 중…';
    progress.hidden = false;
    form.setAttribute('aria-busy', 'true');
  });
  window.addEventListener('pageshow', () => {
    button.disabled = false;
    button.textContent = '결과 갱신';
    progress.hidden = true;
    form.removeAttribute('aria-busy');
  });
})();
