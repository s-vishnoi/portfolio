(() => {
    const canvas = document.getElementById('life-canvas');
    const toggle = document.getElementById('life-toggle');
    if (!canvas || !toggle) return;

    const ctx = canvas.getContext('2d');
    const cols = 48;
    const rows = 24;
    const cellW = canvas.width / cols;
    const cellH = canvas.height / rows;
    const fps = 10;
    let paused = false;
    let voidSeedEnabled = true;
    let drawing = false;
    let drawValue = true;
    let lastStep = 0;
    let hoverCell = null;
    let grid = Array.from({ length: rows }, () => Array(cols).fill(false));
    let newborns = new Set();
    const figure = [
        [24, 2], [26, 3], [27, 5], [26, 7], [29, 8], [32, 14],
        [30, 15], [27, 11], [27, 15], [29, 21], [26, 22], [24, 17],
        [22, 22], [19, 21], [21, 15], [21, 11], [18, 15], [16, 14],
        [19, 8], [22, 7], [21, 5], [22, 3], [24, 2]
    ];
    const fadeDuration = 1400;
    const holdDuration = 900;
    let introStart = null;
    let introActive = true;
    let outlineOpacity = 1;
    let portraitOutline = null;

    for (let i = 1; i < figure.length; i += 1) {
        const [x, y] = figure[i - 1];
        const [endX, endY] = figure[i];
        const samples = Math.ceil(Math.hypot(endX - x, endY - y) * 4);
        for (let j = 0; j <= samples; j += 1) {
            const t = j / samples;
            grid[Math.floor(y + (endY - y) * t)][Math.floor(x + (endX - x) * t)] = true;
        }
    }

    const portrait = new Image();
    let portraitLoading = true;
    portrait.addEventListener('load', () => {
        portraitLoading = false;
        if (!introActive) return;
        const mask = document.createElement('canvas');
        mask.height = 160;
        mask.width = Math.round(mask.height * portrait.naturalWidth / portrait.naturalHeight);
        const maskContext = mask.getContext('2d');
        maskContext.drawImage(portrait, 0, 0, mask.width, mask.height);
        const { data } = maskContext.getImageData(0, 0, mask.width, mask.height);
        const inside = (x, y) => x >= 0 && x < mask.width && y >= 0 && y < mask.height
            && data[(y * mask.width + x) * 4 + 3] >= 128;
        const scale = 20 / mask.height;
        const left = (cols - mask.width * scale) / 2;
        const outline = [];
        for (let y = 0; y < mask.height; y += 1) {
            for (let x = 0; x < mask.width; x += 1) {
                if (!inside(x, y)) continue;
                if (inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1)) continue;
                outline.push([left + x * scale, 2 + y * scale]);
            }
        }
        if (!outline.length) return;
        portraitOutline = outline;
        grid = Array.from({ length: rows }, () => Array(cols).fill(false));
        for (const [x, y] of outline) grid[Math.floor(y)][Math.floor(x)] = true;
    });
    portrait.addEventListener('error', () => { portraitLoading = false; });
    portrait.src = 'media/home/me-no-bg.png';

    const updateStatus = () => {
        toggle.setAttribute('aria-label', paused ? 'Play Game of Life' : 'Pause Game of Life');
        toggle.classList.toggle('is-playing', !paused);
    };

    const draw = () => {
        ctx.fillStyle = '#020202';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= cols; x += 1) {
            const px = Math.floor(x * cellW) + 0.5;
            ctx.beginPath();
            ctx.moveTo(px, 0);
            ctx.lineTo(px, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y <= rows; y += 1) {
            const py = Math.floor(y * cellH) + 0.5;
            ctx.beginPath();
            ctx.moveTo(0, py);
            ctx.lineTo(canvas.width, py);
            ctx.stroke();
        }

        for (let y = 0; y < rows; y += 1) {
            for (let x = 0; x < cols; x += 1) {
                if (!grid[y][x]) continue;
                const color = newborns.has(y * cols + x) || lastStep === 0 || introActive ? '255, 154, 66' : '255, 255, 255';
                ctx.fillStyle = `rgba(${color}, ${1 - outlineOpacity * 0.8})`;
                ctx.shadowColor = ctx.fillStyle;
                ctx.shadowBlur = 0;
                ctx.fillRect(
                    Math.floor(x * cellW) + 1,
                    Math.floor(y * cellH) + 1,
                    Math.ceil(cellW) - 2,
                    Math.ceil(cellH) - 2
                );
                ctx.shadowBlur = 0;
            }
        }

        if (outlineOpacity > 0 && portraitOutline) {
            ctx.fillStyle = `rgba(255, 255, 255, ${outlineOpacity})`;
            for (const [x, y] of portraitOutline) {
                ctx.fillRect(x * cellW, y * cellH, 3, 3);
            }
        } else if (outlineOpacity > 0) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${outlineOpacity})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo((figure[0][0] + 0.5) * cellW, (figure[0][1] + 0.5) * cellH);
            for (const [x, y] of figure.slice(1)) {
                ctx.lineTo((x + 0.5) * cellW, (y + 0.5) * cellH);
            }
            ctx.stroke();
        }

        if (hoverCell) {
            const { x, y } = hoverCell;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 16;
            ctx.strokeRect(
                Math.floor(x * cellW) + 2,
                Math.floor(y * cellH) + 2,
                Math.ceil(cellW) - 4,
                Math.ceil(cellH) - 4
            );
            if (!grid[y][x]) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
                ctx.fillRect(
                    Math.floor(x * cellW) + 2,
                    Math.floor(y * cellH) + 2,
                    Math.ceil(cellW) - 4,
                    Math.ceil(cellH) - 4
                );
            }
            ctx.shadowBlur = 0;
        }
    };

    const liveCount = () => grid.flat().filter(Boolean).length;

    const step = () => {
        const next = Array.from({ length: rows }, () => Array(cols).fill(false));
        const births = new Set();
        const liveCells = liveCount();
        for (let y = 0; y < rows; y += 1) {
            for (let x = 0; x < cols; x += 1) {
                let neighbors = 0;
                for (let dy = -1; dy <= 1; dy += 1) {
                    for (let dx = -1; dx <= 1; dx += 1) {
                        if (dx === 0 && dy === 0) continue;
                        const nx = (x + dx + cols) % cols;
                        const ny = (y + dy + rows) % rows;
                        if (grid[ny][nx]) neighbors += 1;
                    }
                }

                const born = neighbors === 3;
                const survive = grid[y][x] && (neighbors === 2 || neighbors === 3);
                const seedBirth = voidSeedEnabled && liveCells < 3 && !grid[y][x] && neighbors === 0 && Math.random() < 0.05;
                next[y][x] = born || survive || seedBirth;
                if (next[y][x] && !grid[y][x]) births.add(y * cols + x);
            }
        }
        if (next.some((row) => row.some(Boolean))) {
            grid = next;
        }
        newborns = births;
    };

    const setCellFromEvent = (event, value, radius = 0) => {
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor(((event.clientX - rect.left) / rect.width) * cols);
        const y = Math.floor(((event.clientY - rect.top) / rect.height) * rows);
        if (x < 0 || x >= cols || y < 0 || y >= rows) return;
        hoverCell = { x, y };
        for (let row = Math.max(0, y - radius); row <= Math.min(rows - 1, y + radius); row += 1) {
            for (let col = Math.max(0, x - radius); col <= Math.min(cols - 1, x + radius); col += 1) {
                const cell = row * cols + col;
                if (value && !grid[row][col]) newborns.add(cell);
                if (!value) newborns.delete(cell);
                grid[row][col] = value;
            }
        }
        updateStatus();
        draw();
    };

    const setHoverFromEvent = (event) => {
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor(((event.clientX - rect.left) / rect.width) * cols);
        const y = Math.floor(((event.clientY - rect.top) / rect.height) * rows);
        if (x < 0 || x >= cols || y < 0 || y >= rows) {
            hoverCell = null;
        } else {
            hoverCell = { x, y };
        }
        draw();
    };

    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    canvas.addEventListener('pointerenter', () => {
        document.body.classList.add('life-cursor');
    });
    canvas.addEventListener('pointerdown', (event) => {
        introActive = false;
        outlineOpacity = 0;
        canvas.focus({ preventScroll: true });
        drawing = true;
        drawValue = event.button !== 2;
        canvas.setPointerCapture(event.pointerId);
        setCellFromEvent(event, drawValue, drawValue ? 1 : 0);
    });
    canvas.addEventListener('pointermove', (event) => {
        if (drawing) {
            setCellFromEvent(event, drawValue);
        } else {
            setHoverFromEvent(event);
        }
    });
    canvas.addEventListener('pointerup', (event) => {
        drawing = false;
        if (canvas.hasPointerCapture(event.pointerId)) {
            canvas.releasePointerCapture(event.pointerId);
        }
    });
    canvas.addEventListener('pointerleave', () => {
        drawing = false;
        hoverCell = null;
        document.body.classList.remove('life-cursor');
        draw();
    });

    toggle.addEventListener('click', () => {
        paused = !paused;
        updateStatus();
    });

    canvas.closest('article').addEventListener('keydown', (event) => {
        if (event.target !== canvas) return;
        const key = event.key.toLowerCase();
        if (key === ' ' && !event.repeat) {
            event.preventDefault();
            paused = !paused;
            updateStatus();
        } else if (key === 'c') {
            introActive = false;
            outlineOpacity = 0;
            grid = Array.from({ length: rows }, () => Array(cols).fill(false));
            newborns.clear();
            updateStatus();
            draw();
        } else if (key === 'v') {
            voidSeedEnabled = !voidSeedEnabled;
            updateStatus();
        }
    });

    const loop = (time) => {
        if (introActive && !portraitLoading) {
            introStart ??= time;
            const elapsed = time - introStart;
            outlineOpacity = Math.max(0, 1 - elapsed / fadeDuration);
            lastStep = time;
            draw();
            introActive = elapsed < fadeDuration + holdDuration;
        } else if (!introActive && !paused && time - lastStep > 1000 / fps) {
            step();
            lastStep = time;
            updateStatus();
            draw();
        }
        requestAnimationFrame(loop);
    };

    updateStatus();
    requestAnimationFrame(loop);
})();
