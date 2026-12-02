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
    const glider = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
    for (const [originX, originY] of [[5, 4], [18, 12], [33, 6]]) {
        for (const [x, y] of glider) grid[originY + y][originX + x] = true;
    }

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
                ctx.fillStyle = '#ffffff';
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
            }
        }
        if (next.some((row) => row.some(Boolean))) {
            grid = next;
        }
    };

    const setCellFromEvent = (event, value) => {
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor(((event.clientX - rect.left) / rect.width) * cols);
        const y = Math.floor(((event.clientY - rect.top) / rect.height) * rows);
        if (x < 0 || x >= cols || y < 0 || y >= rows) return;
        hoverCell = { x, y };
        grid[y][x] = value;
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
        canvas.focus({ preventScroll: true });
        drawing = true;
        drawValue = event.button !== 2;
        canvas.setPointerCapture(event.pointerId);
        setCellFromEvent(event, drawValue);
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
            grid = Array.from({ length: rows }, () => Array(cols).fill(false));
            updateStatus();
            draw();
        } else if (key === 'v') {
            voidSeedEnabled = !voidSeedEnabled;
            updateStatus();
        }
    });

    const loop = (time) => {
        if (!paused && time - lastStep > 1000 / fps) {
            step();
            lastStep = time;
            updateStatus();
            draw();
        }
        requestAnimationFrame(loop);
    };

    updateStatus();
    draw();
    requestAnimationFrame(loop);
})();
