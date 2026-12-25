(() => {
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];

  // Remember the reader's language for the next visit to the start page.
  $$('[data-lang]').forEach((a) => a.addEventListener('click', () => {
    try { localStorage.setItem('lang', a.dataset.lang); } catch (e) {}
  }));

  // Contact clicks are pushed to dataLayer, ready for Tag Manager. Nothing is sent anywhere on its own.
  const track = (method) => (window.dataLayer = window.dataLayer || []).push({
    event: 'contact_click', method, page: document.body.dataset.page, language: document.documentElement.lang
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-track]');
    if (a) track(a.dataset.track);
  });

  // Situation picker: one panel open at a time, without the page jumping on phones.
  const buttons = $$('.pick > button');
  buttons.forEach((b) => b.addEventListener('click', () => {
    const before = b.getBoundingClientRect().top;
    buttons.forEach((x) => {
      x.setAttribute('aria-expanded', x === b);
      document.getElementById(x.getAttribute('aria-controls')).classList.toggle('on', x === b);
    });
    window.scrollBy({ top: b.getBoundingClientRect().top - before, behavior: 'instant' });
  }));

  // Long reviews.
  $$('.review').forEach((r) => {
    const words = r.querySelector('.words'), more = r.querySelector('.more');
    if (words.scrollHeight <= words.clientHeight + 2) { more.hidden = true; return; }
    more.addEventListener('click', () => {
      const open = words.classList.toggle('open');
      more.setAttribute('aria-expanded', open);
      more.textContent = open ? more.dataset.less : more.dataset.more;
    });
  });

  // Enquiry card: writes the WhatsApp message from the chosen matter and name.
  $$('[data-form]').forEach((f) => f.addEventListener('submit', () => {
    const topic = f.querySelector('[name=topic]:checked'), name = f.querySelector('#yourname').value.trim();
    f.elements.text.value = [topic ? f.dataset.about.replace('%s', () => topic.value) : f.dataset.plain, name && f.dataset.name.replace('%s', () => name)].filter(Boolean).join(' ');
    // Only the finished message goes in the link.
    $$('[name=topic]', f).forEach((r) => { r.disabled = true; });
    setTimeout(() => $$('[name=topic]', f).forEach((r) => { r.disabled = false; }), 0);
    track('whatsapp_form');
  }));
})();
