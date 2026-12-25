(() => {
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];

  // Remember the reader's language for the next visit.
  const remember = (lang) => { try { localStorage.setItem('lang', lang); } catch (e) {} };
  $$('[data-lang]').forEach((a) => a.addEventListener('click', () => remember(a.dataset.lang)));

  // Language pop-up on the homepages, for people who have not chosen yet.
  // Only a real choice is remembered for next time. Closing the pop-up hides it for this visit.
  const here = document.documentElement.lang;
  const visit = {
    get asked() { try { return sessionStorage.getItem('asked'); } catch (e) { return null; } },
    done() { try { sessionStorage.setItem('asked', '1'); } catch (e) {} }
  };
  const popup = document.querySelector('.popup');
  if (!popup) visit.done(); // They came in on a service page and are already reading in a language.
  else if (popup.showModal) {
    let chosen = null;
    try { chosen = localStorage.getItem('lang'); } catch (e) {}
    if ((!chosen && !visit.asked) || /choose/.test(location.search)) popup.showModal();
    popup.addEventListener('close', visit.done);
    popup.querySelector(`[data-lang=${here}]`).addEventListener('click', (e) => { e.preventDefault(); popup.close(); });
    popup.querySelector('.close').addEventListener('click', () => popup.close());
    popup.addEventListener('click', (e) => {
      const box = popup.getBoundingClientRect();
      const outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
      if (e.target === popup && outside) popup.close();
    });
  }

  // Contact clicks are pushed to dataLayer, ready for Tag Manager. Nothing is sent anywhere on its own.
  const track = (method) => (window.dataLayer = window.dataLayer || []).push({
    event: 'contact_click', method, page: document.body.dataset.page, language: document.documentElement.lang
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-track]');
    if (a) track(a.dataset.track);
  });

  // Navigation: a drop-down on computers, a full-screen menu on phones and small tablets.
  const root = document.documentElement;
  const menuBtn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  const drop = menu.querySelector('.drop'), dropBtn = menu.querySelector('.drop-btn');
  const small = window.matchMedia('(max-width: 1099px)');
  const behind = $$('body > *').filter((el) => !el.matches('.topbar, script'));
  const setDrop = (open) => dropBtn.setAttribute('aria-expanded', open);
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? menuBtn.dataset.close : menuBtn.dataset.open);
    behind.forEach((el) => { el.inert = open; });
    if (open) menu.scrollTop = 0;
  };
  const isOpen = (b) => b.getAttribute('aria-expanded') === 'true';
  menuBtn.addEventListener('click', () => setMenu(!isOpen(menuBtn)));
  dropBtn.addEventListener('click', () => setDrop(!isOpen(dropBtn)));
  // Any link in the menu closes it. This runs before the browser scrolls to a section.
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) { setMenu(false); setDrop(false); } });
  document.addEventListener('click', (e) => { if (!drop.contains(e.target)) setDrop(false); });
  drop.addEventListener('focusout', (e) => { if (e.relatedTarget && !drop.contains(e.relatedTarget)) setDrop(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (isOpen(dropBtn)) { setDrop(false); dropBtn.focus(); }
    if (isOpen(menuBtn)) { setMenu(false); menuBtn.focus(); }
  });
  small.addEventListener('change', () => { setMenu(false); setDrop(false); });
  window.addEventListener('pageshow', () => { setMenu(false); setDrop(false); });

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

  // Previous and next buttons for the reviews.
  const strip = document.querySelector('.reviews');
  if (strip) {
    const arrows = $$('[data-scroll]');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const end = () => strip.scrollWidth - strip.clientWidth;
    const update = () => {
      arrows[0].disabled = strip.scrollLeft < 8;
      arrows[1].disabled = strip.scrollLeft > end() - 8;
    };
    // Aim for a card, not a distance, so quick repeated clicks still land on whole cards.
    let goal = 0;
    strip.addEventListener('scrollend', () => { goal = strip.scrollLeft; });
    arrows.forEach((b) => b.addEventListener('click', () => {
      const step = strip.querySelector('.review').offsetWidth + 16;
      const from = Math.abs(goal - strip.scrollLeft) <= step ? goal : strip.scrollLeft;
      goal = Math.min(end(), Math.max(0, (Math.round(from / step) + Number(b.dataset.scroll)) * step));
      strip.scrollTo({ left: goal, behavior: calm.matches ? 'auto' : 'smooth' });
    }));
    strip.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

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
