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

  const heroTitle = document.querySelector('.hero-copy h1');
  if (heroTitle && !reducedMotion.matches) {
    heroTitle.setAttribute('aria-label', [...heroTitle.children].map((line) => line.textContent.trim()).join(' '));
    let charIndex = 0;
    const walker = document.createTreeWalker(heroTitle, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach((node) => {
      const fragment = document.createDocumentFragment();
      [...node.textContent].forEach((char) => {
        const span = document.createElement('span');
        span.className = 'title-char';
        span.setAttribute('aria-hidden', 'true');
        span.style.setProperty('--i', String(charIndex++));
        span.textContent = char;
        fragment.append(span);
      });
      node.replaceWith(fragment);
    });
    heroTitle.querySelectorAll('.title-char').forEach((char) => {
      char.addEventListener('animationend', () => {
        char.classList.remove('is-hopping');
        char.classList.add('is-ready');
      });
      char.addEventListener('pointerenter', () => {
        if (reducedMotion.matches || !char.classList.contains('is-ready') || char.classList.contains('is-hopping')) return;
        char.style.setProperty('--rot', `${(Math.random() * 24 - 12).toFixed(1)}deg`);
        char.classList.add('is-hopping');
      });
    });
  }

  document.querySelectorAll('.primary-button').forEach((button) => {
    const reset = () => {
      button.classList.remove('is-magnetic');
      button.style.removeProperty('--mx');
      button.style.removeProperty('--my');
    };
    button.addEventListener('pointermove', (event) => {
      if (reducedMotion.matches || !finePointer.matches) return;
      const rect = button.getBoundingClientRect();
      button.classList.add('is-magnetic');
      button.style.setProperty('--mx', `${((event.clientX - rect.left - rect.width / 2) * 0.3).toFixed(1)}px`);
      button.style.setProperty('--my', `${((event.clientY - rect.top - rect.height / 2) * 0.4).toFixed(1)}px`);
    });
    button.addEventListener('pointerleave', reset);
    button.addEventListener('pointercancel', reset);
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
