(() => {
  const list = document.querySelector('.stack dl');
  if (!list || !window.ResizeObserver) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#a7c8ed', '#dfb289', '#a4d4b7', '#c1b0dd'];
  // Desktop and phone positions keep labels clear without a live force simulation.
  const positions = {
    Python: [285, 157, 153, 211],
    R: [62, 90, 31, 98],
    SQL: [463, 136, 255, 251],
    JavaScript: [543, 215, 264, 366],
    Stan: [147, 51, 86, 42],
    PyMC: [167, 138, 87, 158],
    'scikit-learn': [341, 51, 226, 85],
    XGBoost: [452, 35, 265, 28],
    Llama: [309, 274, 123, 320],
    NumPy: [239, 77, 149, 100],
    SciPy: [250, 22, 172, 26],
    Slurm: [139, 235, 46, 258],
    Linux: [54, 283, 37, 345],
    PostgreSQL: [544, 83, 264, 165],
    FastAPI: [411, 218, 198, 307],
    Docker: [203, 298, 96, 396],
    Git: [492, 294, 259, 443],
    'GitHub Actions': [382, 327, 163, 458]
  };
  const connections = {
    Python: ['Stan', 'PyMC', 'NumPy', 'scikit-learn', 'SQL', 'FastAPI', 'Llama', 'Slurm'],
    NumPy: ['SciPy', 'PyMC', 'scikit-learn'],
    Stan: ['R', 'Slurm'],
    'scikit-learn': ['XGBoost'],
    SQL: ['PostgreSQL', 'FastAPI'],
    FastAPI: ['JavaScript', 'Docker', 'Llama'],
    Linux: ['Slurm', 'Docker'],
    Docker: ['GitHub Actions', 'Llama'],
    Git: ['GitHub Actions']
  };
  function add(parent, tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    parent?.append(el);
    return el;
  }
  const svg = add(null, 'svg', { class: 'constellation', 'aria-hidden': true });
  const lines = add(svg, 'g');
  const nodes = new Map();
  list.querySelectorAll('dd').forEach((row, group) => {
    for (const name of row.textContent.split(', ')) {
      if (!positions[name]) continue;
      const hub = name === 'Python';
      const g = add(svg, 'g', { color: colors[group], class: hub ? 'hub' : '' });
      add(g, 'circle', { r: hub ? 16 : 9, fill: 'currentColor', opacity: .12 });
      add(g, 'circle', { r: hub ? 6 : 3.5, fill: 'currentColor' });
      add(g, 'text', { y: hub ? 28 : 23 }).textContent = name;
      nodes.set(name, { g, pos: positions[name] });
    }
  });
  if (nodes.size !== Object.keys(positions).length) return;
  const edges = Object.entries(connections).flatMap(([name, neighbors]) =>
    neighbors.map(other => ({ a: nodes.get(name), b: nodes.get(other), line: add(lines, 'line') })));
  let pointer, frame;
  function draw() {
    frame = null;
    let nearest, distance = 46, moving = false;
    for (const node of nodes.values()) {
      const { x, y } = node;
      const d = pointer ? Math.hypot(pointer.x - x, pointer.y - y) : Infinity;
      if (d < distance) { distance = d; nearest = node; }
      const pull = motion.matches ? 0 : .24 * Math.max(0, 1 - d / 110);
      for (const axis of ['x', 'y']) {
        const key = axis === 'x' ? 'cx' : 'cy';
        const delta = node[axis] + (pointer ? (pointer[axis] - node[axis]) * pull : 0) - node[key];
        node[key] += Math.abs(delta) < .1 ? delta : delta * .2;
        if (Math.abs(delta) >= .1) moving = true;
      }
      node.g.setAttribute('transform', 'translate(' + node.cx + ' ' + node.cy + ')');
      node.g.classList.remove('lit');
    }
    for (const { a, b, line } of edges) {
      line.setAttribute('x1', a.cx);
      line.setAttribute('y1', a.cy);
      line.setAttribute('x2', b.cx);
      line.setAttribute('y2', b.cy);
      const lit = nearest === a || nearest === b;
      line.classList.toggle('lit', lit);
      if (lit) { a.g.classList.add('lit'); b.g.classList.add('lit'); }
    }
    if (moving) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  svg.addEventListener('pointermove', event => {
    pointer = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    schedule();
  });
  svg.addEventListener('pointerleave', () => { pointer = null; schedule(); });
  list.after(svg);
  list.classList.add('mapped');
  new ResizeObserver(() => {
    const narrow = svg.clientWidth < 460;
    svg.setAttribute('viewBox', narrow ? '0 0 320 496' : '0 0 600 365');
    for (const node of nodes.values()) {
      node.x = node.cx = node.pos[narrow ? 2 : 0];
      node.y = node.cy = node.pos[narrow ? 3 : 1];
    }
    schedule();
  }).observe(svg);
})();
