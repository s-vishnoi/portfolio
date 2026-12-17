(() => {
  const nav = document.querySelector('.portfolio-tabs');
  if (!nav) return;

  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const sections = links
    .map(link => document.getElementById(link.getAttribute('href').slice(1)))
    .filter(Boolean);

  function setCurrent(activeId) {
    links.forEach(link => {
      const isCurrent = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('target-current', isCurrent);
      link.setAttribute('aria-current', isCurrent ? 'true' : 'false');
    });
  }

  if (CSS.supports('scroll-target-group: auto')) {
    const syncAriaCurrent = () => {
      const currentLink = nav.querySelector('a:target-current');
      if (currentLink) {
        links.forEach(link => {
          link.setAttribute('aria-current', link === currentLink ? 'true' : 'false');
        });
      }
    };
    syncAriaCurrent();
    document.addEventListener('scrollend', syncAriaCurrent);
  } else if (sections.length) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) {
        setCurrent(visible[0].target.id);
      }
    }, { rootMargin: '-18% 0px -60% 0px', threshold: 0 });

    sections.forEach(section => observer.observe(section));
    setCurrent(sections[0].id);
  }

  links.forEach(link => {
    link.addEventListener('click', () => {
      setCurrent(link.getAttribute('href').slice(1));
    });
  });

  const roles = document.querySelectorAll('.career-plot .appointment');
  const cards = document.querySelectorAll('.role-preview .role-project');

  function highlightWork(selected) {
    const targetId = selected?.getAttribute('aria-controls');
    roles.forEach(role => {
      role.setAttribute('aria-pressed', String(role === selected));
    });
    cards.forEach(card => {
      card.classList.toggle('is-highlighted', card.id === targetId);
    });
  }

  roles.forEach(role => {
    role.addEventListener('click', () => {
      highlightWork(role);
      const target = document.getElementById(role.getAttribute('aria-controls'));
      target?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
})();
