(() => {
  const root = document.documentElement;
  const settings = [
    {
      property: 'artTheme',
      key: 'portfolio-art-palette',
      label: 'palette',
      groupLabel: 'Background and title palettes',
      choices: [
        ['warm-ink', 'Warm Ink'], ['graphite', 'Graphite'],
        ['blue-steel', 'Blue Steel'], ['midnight', 'Midnight'],
        ['brass', 'Brass'], ['oxide', 'Oxide'], ['forest', 'Forest'],
        ['petrol', 'Petrol'], ['plum', 'Plum'], ['ember', 'Ember'],
      ],
    },
    {
      property: 'artFont',
      key: 'portfolio-art-font',
      label: 'font',
      groupLabel: 'Page fonts',
      choices: [
        ['code', 'Code'], ['terminal', 'Terminal'], ['typewriter', 'Typewriter'],
        ['system', 'System Sans'], ['grotesk', 'Grotesk'], ['editorial', 'Editorial Serif'],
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
      toggle.textContent = label;
      const options = document.createElement('div');
      options.className = 'art-theme-options';
      options.setAttribute('role', 'group');
      options.setAttribute('aria-label', groupLabel);
      picker.append(toggle, options);
      nav.append(picker);

      const buttons = choices.map(([id, choice]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset[property] = id;
        button.textContent = choice;
        button.addEventListener('click', () => {
          root.dataset[property] = id;
          try { localStorage.setItem(key, id); } catch {}
          syncChoice();
        });
        options.append(button);
        return button;
      });

      function syncChoice() {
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
