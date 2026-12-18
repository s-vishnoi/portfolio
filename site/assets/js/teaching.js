(() => {
  const toggle = document.querySelector('[aria-controls="experience"]');
  const experience = document.getElementById('experience');
  function showExperience(open) {
    experience.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => showExperience(experience.hidden));
  document.querySelector('a[href="#experience"]').addEventListener('click', () => showExperience(true));
  if (location.hash === '#experience') showExperience(true);


  const headline = document.querySelector('#hero-title em');
  if (headline && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const phrase = headline.textContent;
    const start = performance.now() + 300;
    headline.classList.add('typing');
    function typeHeadline(now) {
      const count = Math.max(0, Math.floor((now - start) / 48));
      if (count >= phrase.length) {
        headline.classList.remove('typing');
        delete headline.dataset.typed;
        return;
      }
      headline.dataset.typed = phrase.slice(0, count);
      requestAnimationFrame(typeHeadline);
    }
    requestAnimationFrame(typeHeadline);
  }
  const panel = document.querySelector('.evaluation-panel');
  if (panel && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      panel.classList.add('revealing');
      observer.disconnect();
    });
    observer.observe(panel);
  }
  const controls = document.querySelector('.review-controls');
  const gallery = document.querySelector('.teaching-quotes');
  const reviews = [...gallery.querySelectorAll('figure')];
  const [previous, next] = controls.querySelectorAll('button');
  const compact = matchMedia('(max-width: 800px)');
  const pageLabel = controls.querySelector('.review-page');
  let pageSize = compact.matches ? 1 : 3;
  compact.addEventListener('change', () => {
    const first = current * pageSize;
    pageSize = compact.matches ? 1 : 3;
    showPage(Math.floor(first / pageSize));
  });
  let current = 0;
  function showPage(index) {
    const pageCount = Math.ceil(reviews.length / pageSize);
    current = (index + pageCount) % pageCount;
    pageLabel.textContent = `${current + 1} / ${pageCount}`;
    reviews.forEach((review, position) => {
      review.hidden = Math.floor(position / pageSize) !== current;
    });
  }
  previous.onclick = () => showPage(current - 1);
  next.onclick = () => showPage(current + 1);
  controls.onkeydown = event => {
    if (event.key === 'ArrowLeft') previous.click();
    if (event.key === 'ArrowRight') next.click();
  };
  let start;
  gallery.onpointerdown = event => { start = event.clientX; };
  gallery.onpointerup = event => {
    const distance = event.clientX - start;
    if (event.pointerType === 'touch' && Math.abs(distance) > 50) {
      showPage(current + (distance < 0 ? 1 : -1));
    }
  };
  showPage(0);
  gallery.setAttribute('aria-live', 'polite');
  controls.hidden = false;

  const form = document.querySelector('#tutoring-inquiry-form');
  form.querySelector('button').disabled = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const subject = `Private tutoring inquiry — ${data.get('subject')}`;
    const body = [
      `Name: ${data.get('name')}`,
      `Reply email: ${data.get('email')}`,
      `Subject/course: ${data.get('subject')}`,
      '',
      data.get('message')
    ].join('\n');
    document.querySelector('#form-status').textContent = 'Send the draft in your email app to complete your request.';
    location.href = `mailto:svishnoi@u.northwestern.edu?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
