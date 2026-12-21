(() => {
  const stack = document.querySelector('.stack');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!stack || motion.matches || !window.IntersectionObserver) return;

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .2) return;
    observer.disconnect();
    assemble();
  }, { threshold: .2 });
  observer.observe(stack);

  function assemble() {
    const rows = [...stack.querySelectorAll('dd')];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx || motion.matches) return;
    canvas.setAttribute('aria-hidden', 'true');
    const box = stack.getBoundingClientRect();
    canvas.width = Math.ceil(box.width);
    canvas.height = Math.ceil(box.height);
    const particles = [];

    // Use the browser's line breaks so the particles land on wrapped text too.
    rows.forEach((row, index) => {
      const style = getComputedStyle(row);
      ctx.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
      const node = document.createTreeWalker(row, NodeFilter.SHOW_TEXT).nextNode();
      const range = document.createRange();
      const lines = new Map();
      for (let i = 0; i < node.length; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getBoundingClientRect();
        if (!lines.has(rect.top)) lines.set(rect.top, { rect, text: '' });
        lines.get(rect.top).text += node.data[i];
      }
      ctx.textBaseline = 'middle';
      for (const { rect, text } of lines.values()) {
        ctx.fillText(text, rect.left - box.left, rect.top - box.top + rect.height / 2);
      }
      const y0 = Math.floor(row.getBoundingClientRect().top - box.top);
      const height = row.offsetHeight;
      const mask = ctx.getImageData(0, y0, canvas.width, height).data;
      for (let y = 0; y < height; y += 2) {
        for (let x = 0; x < canvas.width; x += 2) {
          if (mask[(y * canvas.width + x) * 4 + 3] < 70) continue;
          particles.push({
            x, y: y + y0, dx: Math.random() * 150 - 75, dy: Math.random() * 64 - 32,
            delay: index * 85 + Math.random() * 200 + x / canvas.width * 100,
            color: ['#a7c8ed', '#b4d8c1', '#e4e5df'][Math.floor(Math.random() * 3)]
          });
        }
      }
    });
    if (!particles.length) return;
    stack.append(canvas);
    const start = performance.now();
    function draw(now) {
      const time = now - start;
      if (time >= 1280 || motion.matches || stack.clientWidth !== Math.round(box.width)) {
        canvas.remove();
        rows.forEach(row => row.style.removeProperty('opacity'));
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        const t = Math.min(1, Math.max(0, (time - p.delay) / 550));
        const spread = (1 - t) ** 3;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = (.2 + .8 * t) * Math.min(1, (1280 - time) / 270);
        ctx.fillRect(p.x + p.dx * spread, p.y + p.dy * spread, 1.6, 1.6);
      }
      rows.forEach((row, i) => {
        row.style.opacity = Math.max(0, Math.min(1, (time - 680 - i * 85) / 260));
      });
      requestAnimationFrame(draw);
    }
    draw(start);
  }
})();
