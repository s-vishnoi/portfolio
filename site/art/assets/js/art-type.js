const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const portrait = document.querySelector('.face-scan');
portrait?.classList.add('has-cursor-reveal');
portrait?.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch') return;
  const bounds = portrait.getBoundingClientRect();
  const step = 12;
  const x = Math.round((event.clientX - bounds.left) / step) * step;
  const y = Math.round((event.clientY - bounds.top) / step) * step;
  portrait.style.setProperty('--cursor-x', `${x}px`);
  portrait.style.setProperty('--cursor-y', `${y}px`);
  portrait.classList.add('is-revealing');
});
portrait?.addEventListener('pointerleave', () => portrait.classList.remove('is-revealing'));

if (!reducedMotion.matches) {
  const pending = new WeakMap();
  const renderBits = (visual, progress = 0) => {
    const original = Array.from(visual.textContent);
    const resolved = Math.floor(progress * original.length);
    visual.dataset.bits = original.map((char, position) =>
      position < resolved || /\s/.test(char) ? char : Math.random() < .5 ? '0' : '1'
    ).join('');
    visual.classList.add('is-decoding');
  };

  const reveal = (visual) => {
    const start = performance.now();
    let lastUpdate = -Infinity;

    function decode(now) {
      const progress = (now - start) / 480;
      if (progress >= 1 || reducedMotion.matches || visual.closest(':focus-visible')) {
        visual.classList.remove('is-decoding');
        delete visual.dataset.bits;
        pending.delete(visual);
        return;
      }
      if (now - lastUpdate >= 38) {
        renderBits(visual, progress);
        lastUpdate = now;
      }
      pending.set(visual, requestAnimationFrame(decode));
    }

    pending.set(visual, requestAnimationFrame(decode));
  };

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      cancelAnimationFrame(pending.get(target));
      pending.delete(target);
      if (isIntersecting) reveal(target);
      else renderBits(target);
    }
  }) : null;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return node.textContent.trim() &&
        node.parentElement.closest('main, nav') &&
        !node.parentElement.closest('script, style, pre, code, svg, .callout summary, [aria-hidden="true"], [id="life-status"]')
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const visual = document.createElement('span');
    visual.className = 'bit-reveal';
    node.before(visual);
    visual.append(node);
    if (observer) {
      renderBits(visual);
      observer.observe(visual);
    }
    else reveal(visual);
  }
}
