(function () {
  const btn = document.getElementById('scroll-top-btn');
  if (!btn) return;

  let lastY = window.scrollY;
  const showAfter = 300;

  function update() {
    const y = window.scrollY;
    const scrollingDown = y > lastY;
    if (scrollingDown && y > showAfter) {
      btn.classList.remove('hidden');
    } else if (!scrollingDown || y <= showAfter) {
      btn.classList.add('hidden');
    }
    lastY = y;
  }

  window.addEventListener('scroll', update, { passive: true });
})();
