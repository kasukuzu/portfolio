(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const revealElements = document.querySelectorAll('[data-reveal]');

  function resetTilt(element) {
    element.style.removeProperty('--tilt-x');
    element.style.removeProperty('--tilt-y');
  }

  function updateMotion() {
    root.classList.toggle('motion-reduced', reducedMotion.matches);
    if (reducedMotion.matches) {
      revealElements.forEach((element) => element.classList.add('is-visible'));
      document.querySelectorAll('[data-tilt]').forEach(resetTilt);
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealElements.forEach((element) => {
      element.classList.add('reveal-pending');
      observer.observe(element);
    });
  }

  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();

  document.querySelectorAll('[data-tilt]').forEach((element) => {
    const image = element.querySelector('.work-image');
    image?.addEventListener('pointermove', (event) => {
      if (reducedMotion.matches || !finePointer.matches) return;
      const rect = image.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      element.style.setProperty('--tilt-x', `${-y * 4}deg`);
      element.style.setProperty('--tilt-y', `${x * 4}deg`);
    });
    image?.addEventListener('pointerleave', () => resetTilt(element));
    image?.addEventListener('pointercancel', () => resetTilt(element));
  });

  let scrollFrame = 0;
  function updateScroll() {
    const maxScroll = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--scroll-progress', String(maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0));
    scrollFrame = 0;
  }
  window.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }, { passive: true });
  window.addEventListener('resize', updateScroll);
  window.addEventListener('load', updateScroll);
  updateScroll();
})();
