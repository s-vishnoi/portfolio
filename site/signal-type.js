if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const titles = document.querySelectorAll('main h1:not(#title), main h2');
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-typing');
      observer.unobserve(target);
    }
  }, { threshold: .15 });

  for (const title of titles) {
    const text = document.createElement('span');
    text.className = 'typed-title';
    text.style.setProperty('--type-steps', Math.max(1, title.textContent.trim().length));
    text.append(...title.childNodes);
    title.append(text);
    title.classList.add('has-typed-title');
    observer.observe(title);
  }
}
