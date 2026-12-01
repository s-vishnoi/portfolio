const artTitles = document.querySelectorAll('main h1:not(#title), main h2');
const animateTitles = 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const titleObserver = animateTitles
  ? new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-typing');
      titleObserver.unobserve(target);
    }
  }, { threshold: .15 })
  : null;

for (const title of artTitles) {
  const text = document.createElement('span');
  const prefix = document.createElement('span');
  prefix.className = 'title-comment';
  prefix.setAttribute('aria-hidden', 'true');
  prefix.textContent = '// ';
  text.className = 'typed-title';
  text.style.setProperty('--type-steps', prefix.textContent.length + title.textContent.trim().length);
  text.append(prefix, ...title.childNodes);
  title.append(text);
  if (titleObserver) {
    title.classList.add('has-typed-title');
    titleObserver.observe(title);
  }
}
