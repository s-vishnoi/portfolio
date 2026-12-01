(() => {
  const key = 'portfolio-art-palette';
  const palettes = [
    ['warm-ink', 'Warm Ink'],
    ['graphite', 'Graphite'],
    ['blue-steel', 'Blue Steel'],
    ['midnight', 'Midnight'],
    ['brass', 'Brass'],
    ['oxide', 'Oxide'],
    ['forest', 'Forest'],
    ['petrol', 'Petrol'],
    ['plum', 'Plum'],
    ['ember', 'Ember'],
  ];

  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const root = document.documentElement;
  root.dataset.artTheme = palettes.some(([id]) => id === saved) ? saved : palettes[0][0];

  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('.signal-nav');
    if (!nav) return;

    const picker = document.createElement('details');
    picker.className = 'art-theme-picker';
    const toggle = document.createElement('summary');
    toggle.textContent = 'palette';
    const options = document.createElement('div');
    options.className = 'art-theme-options';
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', 'Background and title palettes');
    picker.append(toggle, options);
    nav.append(picker);

    const buttons = palettes.map(([id, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.artTheme = id;
      button.textContent = label;
      button.addEventListener('click', () => {
        root.dataset.artTheme = id;
        try { localStorage.setItem(key, id); } catch {}
        syncChoice();
      });
      options.append(button);
      return button;
    });

    function syncChoice() {
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(button.dataset.artTheme === root.dataset.artTheme));
      }
    }

    syncChoice();
    document.addEventListener('click', event => {
      if (picker.open && !picker.contains(event.target)) picker.open = false;
    });
    picker.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !picker.open) return;
      picker.open = false;
      toggle.focus();
    });
  });
})();
