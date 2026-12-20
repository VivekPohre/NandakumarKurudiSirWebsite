// Small client script: language menu, active nav, concert date check,
// YouTube playlist grid with category filters, contact + newsletter forms.
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  let cfg = {};
  try { cfg = JSON.parse($('#site-config').textContent); } catch (e) {}

  /* ---------- Language menu ---------- */
  const langBtn = $('.lang__btn');
  const langMenu = $('.lang__menu');
  if (langBtn && langMenu) {
    const close = () => { langMenu.hidden = true; langBtn.setAttribute('aria-expanded', 'false'); };
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = langMenu.hidden;
      langMenu.hidden = !open;
      langBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (e) => { if (!langMenu.contains(e.target)) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    // Remember the visitor's choice for next time.
    $$('a', langMenu).forEach((a) => a.addEventListener('click', () => {
      try { localStorage.setItem('lang', a.getAttribute('lang')); } catch (e) {}
    }));
  }

  /* ---------- Mobile nav: three-dots menu for links cut off the row ---------- */
  const navEl = $('.nav');
  const navRow = $('.nav__row');
  const navMore = $('.nav__more');
  const navMenu = $('.nav__menu');
  if (navEl && navRow && navMore && navMenu) {
    const closeMore = () => { navMenu.hidden = true; navMore.setAttribute('aria-expanded', 'false'); };
    const cutOff = () => {
      const rowBox = navRow.getBoundingClientRect();
      const edge = rowBox.right - 52;
      return $$('a', navRow).filter((a) => { const r = a.getBoundingClientRect(); return r.right > edge + 1 || r.left < rowBox.left - 1; });
    };
    const update = () => {
      const overflow = navRow.scrollWidth > navRow.clientWidth + 1;
      navEl.classList.toggle('has-more', overflow);
      navMore.hidden = !overflow || cutOff().length === 0;
      if (navMore.hidden) closeMore();
    };
    navMore.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!navMenu.hidden) { closeMore(); return; }
      navMenu.replaceChildren();
      cutOff().forEach((a) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'none');
        const link = document.createElement('a');
        link.setAttribute('role', 'menuitem');
        link.href = a.getAttribute('href');
        link.textContent = a.textContent;
        if (a.classList.contains('is-current')) link.classList.add('is-current');
        link.addEventListener('click', closeMore);
        li.appendChild(link);
        navMenu.appendChild(li);
      });
      navMenu.hidden = false;
      navMore.setAttribute('aria-expanded', 'true');
    });
    document.addEventListener('click', (e) => { if (!navMenu.contains(e.target)) closeMore(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMore(); });
    navRow.addEventListener('scroll', () => { closeMore(); update(); }, { passive: true });
    window.addEventListener('resize', update);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
    update();
  }

  /* ---------- Highlight the current section in the nav ---------- */
  const navLinks = $$('[data-nav]');
  if ('IntersectionObserver' in window && navLinks.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => {
          const on = a.dataset.nav === en.target.id;
          a.classList.toggle('is-current', on);
          if (on) a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach((a) => { const s = document.getElementById(a.dataset.nav); if (s) io.observe(s); });
  }

  /* ---------- Concerts: move finished ones to "Past" ---------- */
  const today = new Date().toISOString().slice(0, 10);
  const up = $('#upcoming');
  const past = $('#past');
  if (up && past) {
    $$('li', up).forEach((li) => {
      if (li.dataset.date < today) {
        if (li.classList.contains('is-sample')) { li.remove(); return; }
        const row = document.createElement('li');
        row.dataset.date = li.dataset.date;
        row.innerHTML = '<span class="past__year"></span><span class="past__title"></span><span class="past__meta"></span>';
        row.children[0].textContent = li.dataset.date.slice(0, 4);
        row.children[1].textContent = $('.bill__title', li).firstChild.textContent;
        past.prepend(row);
        li.remove();
      }
    });
    if (!$('li', up)) $('#no-upcoming').hidden = false;
  }

  /* ---------- Video player dialog ---------- */
  const dlg = $('#player');
  const dlgFrame = dlg && $('iframe', dlg);
  const play = (id) => {
    if (!dlg || typeof dlg.showModal !== 'function') { window.open('https://www.youtube.com/watch?v=' + id, '_blank'); return; }
    dlgFrame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
    dlg.showModal();
  };
  if (dlg) {
    const stop = () => { dlgFrame.src = 'about:blank'; };
    dlg.addEventListener('close', stop);
    $('.player__close', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  /* ---------- Featured player: a random video from the main playlist ---------- */
  // Without this, the embedded playlist always opens on its first video. Once
  // the featured section comes near the screen, load YouTube's player API,
  // read the playlist's video list, and cue a random one (nothing autoplays).
  // If the API can't load, the plain playlist embed stays as it was.
  const featuredFrame = $('#featured-frame');
  const featuredList = cfg.playlistId;
  if (featuredFrame && featuredList && !cfg.featuredVideoId) {
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prev === 'function') prev();
        const holder = document.createElement('div');
        featuredFrame.replaceWith(holder);
        let picked = false;
        const pick = (p) => {
          if (picked) return;
          const ids = p.getPlaylist && p.getPlaylist();
          if (!ids || !ids.length) return;
          picked = true;
          if (ids.length < 2) return;
          p.cuePlaylist({ listType: 'playlist', list: featuredList, index: Math.floor(Math.random() * ids.length) });
        };
        const player = new YT.Player(holder, {
          host: 'https://www.youtube-nocookie.com',
          width: '100%',
          height: '100%',
          playerVars: { listType: 'playlist', list: featuredList, rel: 0, playsinline: 1 },
          events: {
            onReady: (e) => pick(e.target),
            // The video list is sometimes only known once the playlist is cued.
            onStateChange: (e) => { if (e.data === 5) pick(e.target); },
          },
        });
        const f = player.getIframe && player.getIframe();
        if (f) {
          f.title = featuredFrame.title;
          f.setAttribute('allow', featuredFrame.getAttribute('allow') || '');
          f.allowFullscreen = true;
        }
      };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      document.head.appendChild(s);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((en) => en.isIntersecting)) { io.disconnect(); start(); }
      }, { rootMargin: '400px' });
      io.observe(featuredFrame);
    } else start();
  }

  /* ---------- YouTube playlist grid ---------- */
  const grid = $('#video-grid');
  const status = $('#video-status');
  const moreBtn = $('#video-more');
  const filters = $('#video-filters');

  function categorize(text) {
    const s = text.toLowerCase();
    for (const [cat, words] of Object.entries(cfg.categories || {})) {
      if (words.some((w) => s.includes(w))) return cat;
    }
    return 'other';
  }

  const playlistIds = [cfg.playlistId].concat(cfg.morePlaylists || []).filter(Boolean);

  function embedFallback() {
    // No API key yet (or the API failed). The featured player above plays the
    // first playlist; label it, and give every extra playlist its own titled
    // player with a link to it on YouTube.
    const titles = cfg.listTitles || [];
    const ytLink = (id) => 'https://www.youtube.com/playlist?list=' + encodeURIComponent(id);
    const linkTo = (id) => {
      const a = document.createElement('a');
      a.className = 'textlink playlist__link';
      a.href = ytLink(id);
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = cfg.openPlaylist + ' ↗';
      return a;
    };
    if (status) status.textContent = '';

    const caption = $('.featured__caption');
    if (caption && !cfg.featuredVideoId && playlistIds[0]) {
      caption.replaceChildren();
      const name = document.createElement('span');
      name.className = 'playlist__name';
      name.textContent = titles[0] || '';
      caption.append(name, document.createElement('br'), linkTo(playlistIds[0]));
    }

    const extra = playlistIds.slice(1);
    if (!extra.length) { grid.hidden = true; return; }
    const more = $('#videos-more');
    if (more) { const l = $('a', more); if (l) l.hidden = true; }
    grid.replaceChildren();
    grid.classList.add('vgrid--embed');
    extra.forEach((id, i) => {
      const li = document.createElement('li');
      const h = document.createElement('h3');
      h.className = 'playlist__title';
      h.textContent = titles[i + 1] || ('Playlist ' + (i + 2));
      const box = document.createElement('div');
      box.className = 'featured__player';
      const f = document.createElement('iframe');
      f.loading = 'lazy';
      f.allowFullscreen = true;
      f.title = h.textContent;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.src = 'https://www.youtube-nocookie.com/embed/videoseries?list=' + encodeURIComponent(id) + '&rel=0';
      box.appendChild(f);
      li.append(h, box, linkTo(id));
      grid.appendChild(li);
    });
  }

  async function loadPlaylists() {
    const items = [];
    const seen = new Set();
    for (const listId of playlistIds) {
    let pageToken = '';
    do {
      const url = 'https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50' +
        '&playlistId=' + encodeURIComponent(listId) + '&key=' + encodeURIComponent(cfg.apiKey) +
        (pageToken ? '&pageToken=' + pageToken : '');
      const res = await fetch(url);
      if (!res.ok) throw new Error('YouTube API ' + res.status);
      const data = await res.json();
      data.items.forEach((it) => {
        const sn = it.snippet;
        if (!sn || !sn.resourceId || /^(private|deleted) video$/i.test(sn.title)) return;
        if (seen.has(sn.resourceId.videoId)) return;
        seen.add(sn.resourceId.videoId);
        const th = sn.thumbnails || {};
        items.push({
          id: sn.resourceId.videoId,
          title: sn.title,
          thumb: (th.high || th.medium || th.default || {}).url,
          cat: categorize(sn.title + ' ' + (sn.description || '')),
        });
      });
      pageToken = data.nextPageToken || '';
    } while (pageToken);
    }
    return items;
  }

  function renderGrid(items) {
    const labels = Object.fromEntries($$('.chip', filters).map((b) => [b.dataset.cat, b.textContent]));
    let active = 'all';
    let shown = cfg.pageSize || 9;

    const draw = () => {
      const list = items.filter((v) => active === 'all' || v.cat === active);
      grid.innerHTML = '';
      list.slice(0, shown).forEach((v) => {
        const li = document.createElement('li');
        li.className = 'vcard';
        li.innerHTML = '<button type="button"><span class="vcard__thumb"><img loading="lazy" alt=""><span class="vcard__play">▶</span></span>' +
          '<span class="vcard__cat"></span><span class="vcard__title"></span></button>';
        $('img', li).src = v.thumb;
        $('.vcard__cat', li).textContent = labels[v.cat] || '';
        $('.vcard__title', li).textContent = v.title;
        $('button', li).addEventListener('click', () => play(v.id));
        grid.appendChild(li);
      });
      status.textContent = list.length ? '' : cfg.none;
      moreBtn.hidden = list.length <= shown;
    };

    // Only show filter chips for categories that have videos.
    const present = new Set(items.map((v) => v.cat));
    $$('.chip', filters).forEach((b) => {
      if (b.dataset.cat !== 'all') b.hidden = !present.has(b.dataset.cat);
      b.addEventListener('click', () => {
        active = b.dataset.cat;
        shown = cfg.pageSize || 9;
        $$('.chip', filters).forEach((x) => { const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', String(on)); });
        draw();
      });
    });
    filters.hidden = present.size < 2;
    moreBtn.addEventListener('click', () => { shown += cfg.pageSize || 9; draw(); });
    draw();

    // Featured video: the configured one, otherwise the newest in the playlist.
    if (!cfg.featuredVideoId && items[0]) {
      $('#featured-frame').src = 'https://www.youtube-nocookie.com/embed/' + items[0].id + '?rel=0';
    }
  }

  if (grid) {
    if (!cfg.apiKey) embedFallback();
    else loadPlaylists().then(renderGrid).catch(embedFallback);
  }

  /* ---------- Contact form: send by WhatsApp or by email ---------- */
  const cform = $('#contact-form');
  if (cform) {
    const emailInput = cform.elements.email;
    emailInput.addEventListener('input', () => emailInput.setCustomValidity(''));
    cform.addEventListener('submit', async (e) => {
      e.preventDefault();
      const via = (e.submitter && e.submitter.value) || 'email';
      const out = $('.form__status', cform);
      const fd = new FormData(cform);
      const d = cform.dataset;
      const name = (fd.get('name') || '').trim();
      const email = (fd.get('email') || '').trim();
      const phone = (fd.get('phone') || '').trim();
      const message = (fd.get('message') || '').trim();
      out.textContent = '';

      if (via === 'whatsapp') {
        // Opens WhatsApp with the typed message ready to send to Guruji's number.
        const lines = [d.waGreeting, '', message, '', '— ' + name];
        if (phone) lines.push(d.labelPhone + ': ' + phone);
        if (email) lines.push(d.labelEmail + ': ' + email);
        const url = 'https://wa.me/' + d.whatsapp + '?text=' + encodeURIComponent(lines.join('\n'));
        const win = window.open(url, '_blank');
        if (win) win.opener = null; else location.href = url;
        return;
      }

      // Email needs an address to reply to.
      if (!email) {
        emailInput.setCustomValidity(d.emailNeeded);
        emailInput.reportValidity();
        return;
      }
      if (!d.endpoint) {
        // No form service yet: open the visitor's email app with the message filled in.
        const body = message + '\n\n' + name + '\n' + email + (phone ? '\n' + phone : '');
        location.href = 'mailto:' + d.mailto + '?subject=' + encodeURIComponent('Website enquiry: ' + name) + '&body=' + encodeURIComponent(body);
        return;
      }
      try {
        fd.delete('via');
        const res = await fetch(d.endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error();
        cform.reset();
        out.textContent = d.sent;
      } catch (err) { out.textContent = d.error; }
    });
  }

  /* ---------- Newsletter ---------- */
  const nform = $('#newsletter-form');
  if (nform) {
    nform.addEventListener('submit', async (e) => {
      e.preventDefault();
      const out = $('.form__status', nform);
      const endpoint = nform.dataset.endpoint;
      if (!endpoint) { out.textContent = nform.dataset.pending; return; }
      try {
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(nform), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error();
        nform.reset();
        out.textContent = nform.dataset.thanks;
      } catch (err) { out.textContent = '⚠'; }
    });
  }
})();
