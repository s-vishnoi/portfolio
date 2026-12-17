(() => {
  const list = document.querySelector('.portfolio-tabs');
  const tabs = Array.from(list.querySelectorAll('button'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

  function select(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  }

  function fromLocation() {
    const target = document.getElementById(location.hash.slice(1));
    const index = panels.findIndex(panel => panel.contains(target));
    select(Math.max(0, index));
    if (index >= 0 && target === panels[index]) list.scrollIntoView({block: 'start'});
  }

  function activate(index) {
    const sticky = list.getBoundingClientRect().top <= 0;
    select(index);
    tabs[index].focus({ preventScroll: true });
    const hash = '#' + panels[index].id;
    if (location.hash !== hash) history.pushState(null, '', hash);
    if (sticky) list.scrollIntoView({block: 'start'});
  }

  tabs.forEach((tab, i) => {
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener('click', () => activate(i));
    tab.addEventListener('keydown', event => {
      const next = {
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      activate(next);
    });
  });
  const roles = document.querySelectorAll('.career-plot .appointment');
  function showWork(selected) {
    roles.forEach(role => {
      const active = role === selected;
      role.setAttribute('aria-pressed', String(active));
      document.getElementById(role.getAttribute('aria-controls')).hidden = !active;
    });
  }
  roles.forEach(role => role.addEventListener('click', () => showWork(role)));
  showWork(roles[0]);

  list.hidden = false;
  fromLocation();
  window.addEventListener('hashchange', fromLocation);
})();
