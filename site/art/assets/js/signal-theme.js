(() => {
  const root = document.documentElement;
  const settings = [
    {
      property: 'artTheme',
      key: 'portfolio-art-palette',
      label: 'palette',
      groupLabel: 'Background and title palettes',
      choices: [
        ['warm-ink', 'Warm Ink'],
        ['ember', 'Crimson Ember'],
        ['graphite', 'Graphite'],
        ['blue-steel', 'Blue Steel'],
        ['midnight', 'Midnight'],
        ['brass', 'Brass'],
        ['oxide', 'Oxide'],
        ['forest', 'Forest'],
        ['petrol', 'Petrol'],
        ['plum', 'Plum'],
      ],
    },
    {
      property: 'artFont',
      key: 'portfolio-art-font',
      label: 'type',
      groupLabel: 'Typography pairings',
      choices: [
        ['syne', 'Syne Brutalist', { sample: '"Syne", sans-serif', weight: '800', meta: 'Syne + Plex' }],
        ['pixel', 'SYS_ERROR Pixel', { sample: '"Silkscreen", monospace', weight: '700', meta: 'Silkscreen + JetBrains' }],
        ['editorial', 'Editorial Serif', { sample: '"Instrument Serif", serif', style: 'italic', meta: 'Instrument Serif + Plex' }],
        ['grotesk', 'Kinetic Grotesk', { sample: '"Space Grotesk", sans-serif', weight: '700', meta: 'Space Grotesk + Mono' }],
        ['cormorant', 'Poetic Hardware', { sample: '"Cormorant Garamond", serif', style: 'italic', weight: '600', meta: 'Cormorant + Geist' }],
        ['unbounded', 'Synthwave Wide', { sample: '"Unbounded", sans-serif', weight: '700', meta: 'Unbounded + Plex' }],
        ['plex', 'Pure Telemetry', { sample: '"IBM Plex Mono", monospace', weight: '600', meta: 'IBM Plex Mono' }],
      ],
    },
  ];

  for (const { property, key, choices } of settings) {
    let saved;
    try { saved = localStorage.getItem(key); } catch {}
    root.dataset[property] = choices.some(([id]) => id === saved) ? saved : choices[0][0];
  }

  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('.signal-nav');
    if (!nav) return;

    for (const { property, key, label, groupLabel, choices } of settings) {
      const picker = document.createElement('details');
      picker.className = 'art-theme-picker';
      const toggle = document.createElement('summary');
      const options = document.createElement('div');
      options.className = 'art-theme-options';
      options.setAttribute('role', 'group');
      options.setAttribute('aria-label', groupLabel);
      picker.append(toggle, options);
      nav.append(picker);

      const syncLabel = () => {
        const current = choices.find(([id]) => id === root.dataset[property]) || choices[0];
        toggle.textContent = `${label}: ${current[1].toLowerCase()}`;
      };

      const buttons = choices.map(([id, choice, preview]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset[property] = id;

        if (preview) {
          const sample = document.createElement('span');
          sample.className = 'choice-sample';
          sample.textContent = choice;
          sample.style.fontFamily = preview.sample;
          if (preview.weight) sample.style.fontWeight = preview.weight;
          if (preview.style) sample.style.fontStyle = preview.style;
          const meta = document.createElement('span');
          meta.className = 'choice-meta';
          meta.textContent = preview.meta;
          button.append(sample, meta);
        } else {
          button.textContent = choice;
        }

        button.addEventListener('click', () => {
          root.dataset[property] = id;
          try { localStorage.setItem(key, id); } catch {}
          syncChoice();
        });
        options.append(button);
        return button;
      });

      function syncChoice() {
        syncLabel();
        for (const button of buttons) {
          button.setAttribute('aria-pressed', String(button.dataset[property] === root.dataset[property]));
        }
      }

      syncChoice();
      picker.addEventListener('toggle', () => {
        if (!picker.open) return;
        for (const other of nav.querySelectorAll('.art-theme-picker[open]')) {
          if (other !== picker) other.open = false;
        }
      });
      document.addEventListener('click', event => {
        if (picker.open && !picker.contains(event.target)) picker.open = false;
      });
      picker.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !picker.open) return;
        picker.open = false;
        toggle.focus();
      });
    }
  });
})();
