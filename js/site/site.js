// ===================================================
//  site.js  -  Public website behaviour
//  Renders js/site/content.js into the page and wires
//  up navigation, theme, countdown, calendar and forms.
//  live.js (Firebase) calls window.PSAG.* to add live
//  sermons, events and photos when they exist.
// ===================================================

(function () {
  const S = window.SITE;
  const $ = (id) => document.getElementById(id);
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

  function fmtTime(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    const ap = h >= 12 ? 'pm' : 'am';
    const h12 = h % 12 || 12;
    return m ? `${h12}:${String(m).padStart(2, '0')}${ap}` : `${h12}${ap}`;
  }

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  async function copy(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      toast(`${label} copied`);
    } catch (e) {
      toast(text);
    }
  }

  // ── Icons (simple line icons) ─────────────────────────
  const ICONS = {
    spark:  '<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z"/>',
    child:  '<circle cx="12" cy="6" r="3"/><path d="M7 21v-5l-2-3 4-3h6l4 3-2 3v5"/>',
    heart:  '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    music:  '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    hands:  '<path d="M12 21V11M8 21l-3-7 2-6 5 3M16 21l3-7-2-6-5 3"/>',
    globe:  '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    care:   '<path d="M3 11l4-4 5 3 5-3 4 4-9 9z"/>',
    door:   '<path d="M3 21h18M6 21V3h12v18"/><circle cx="15" cy="12" r="1"/>',
    ledger: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    home:   '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;

  const SOCIAL_ICONS = {
    youtube:   '<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3z"/>',
    facebook:  '<path d="M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.5c-4 0-4.9 3-4.9 4.9v2.1H6.8v4h2.3V22.5H14v-10h3.3l.4-4z"/>',
    instagram: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2c-2.7 0-3 0-4.1.1C4 2.3 2.3 4 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.2 3.9 1.9 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.9-.2 5.6-1.9 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1C21.7 4 20 2.3 16.1 2.1 15 2 14.7 2 12 2z"/>',
    tiktok:    '<path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9a7.4 7.4 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z"/>',
  };

  // ── Calendar helpers ──────────────────────────────────
  const icsStamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  function downloadIcs({ title, start, end, location, description, weekly }) {
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Praise Sanctuary AG//Website//EN', 'BEGIN:VEVENT',
      `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@praisesanctuary`,
      `DTSTAMP:${icsStamp(new Date())}`,
      `DTSTART:${icsStamp(start)}`,
      `DTEND:${icsStamp(end || new Date(start.getTime() + 2 * 3600e3))}`,
      `SUMMARY:${title}`,
      `LOCATION:${location || S.church.address}`,
      description ? `DESCRIPTION:${description.replace(/\n/g, '\\n')}` : '',
      weekly ? 'RRULE:FREQ=WEEKLY' : '',
      'END:VEVENT', 'END:VCALENDAR',
    ].filter(Boolean);
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.ics`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function googleCalUrl({ title, start, end, location, description }) {
    const p = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${icsStamp(start)}/${icsStamp(end || new Date(start.getTime() + 2 * 3600e3))}`,
      location: location || S.church.address,
      details: description || '',
    });
    return `https://calendar.google.com/calendar/render?${p}`;
  }

  // ── Services and next-gathering countdown ─────────────
  // Ghana is on GMT all year, so service times are treated as UTC.
  function occurrence(svc, from) {
    const [sh, sm] = svc.start.split(':').map(Number);
    const [eh, em] = svc.end.split(':').map(Number);
    const base = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
    const diff = (svc.day - base.getUTCDay() + 7) % 7;
    let start = new Date(base.getTime() + diff * 864e5 + (sh * 60 + sm) * 6e4);
    let end = new Date(base.getTime() + diff * 864e5 + (eh * 60 + em) * 6e4);
    if (end <= from) { start = new Date(start.getTime() + 7 * 864e5); end = new Date(end.getTime() + 7 * 864e5); }
    return { svc, start, end };
  }

  function nextGathering(now = new Date()) {
    return S.services.map((s) => occurrence(s, now)).sort((a, b) => a.start - b.start)[0];
  }

  function renderServices() {
    $('services-grid').innerHTML = S.services.map((s) => `
      <article class="service-card reveal">
        <div class="service-day"><small>${DAYS[s.day].slice(0, 3).toUpperCase()}</small><b>${fmtTime(s.start).replace(/(am|pm)/, '')}</b></div>
        <div>
          <h3>${esc(s.name)}</h3>
          <div class="service-time">${DAYS[s.day]}s · ${fmtTime(s.start)} to ${fmtTime(s.end)}</div>
          <p>${esc(s.note)}</p>
        </div>
      </article>`).join('');

    $('footer-services').innerHTML = S.services.map((s) =>
      `<li>${DAYS[s.day]} · ${fmtTime(s.start)}<br><small>${esc(s.name)}</small></li>`).join('');
  }

  let current = null;
  function tickCountdown() {
    const now = new Date();
    if (!current || now >= current.end) current = nextGathering(now);
    const { svc, start, end } = current;
    const live = now >= start && now < end;

    const label = $('next-label');
    label.classList.toggle('is-live', live);
    label.innerHTML = live ? '<span class="live-dot"></span> Happening now' : 'Next gathering';
    $('next-name').textContent = svc.name;
    $('next-when').textContent = `${DAYS[svc.day]} at ${fmtTime(svc.start)}${live ? ` until ${fmtTime(svc.end)}` : ''}`;

    const ms = Math.max(0, (live ? end : start) - now);
    $('countdown').hidden = live;
    $('cd-d').textContent = Math.floor(ms / 864e5);
    $('cd-h').textContent = Math.floor(ms / 36e5) % 24;
    $('cd-m').textContent = Math.floor(ms / 6e4) % 60;
    $('cd-s').textContent = Math.floor(ms / 1e3) % 60;
  }

  // ── Hero, verse, about ────────────────────────────────
  function renderHero() {
    $('hero-eyebrow').textContent = S.hero.eyebrow;
    $('hero-title').innerHTML = esc(S.hero.title).replace('every generation', '<em>every generation</em>');
    $('hero-sub').textContent = S.hero.subtitle;
    if (S.images.hero) {
      const bg = $('hero-bg');
      bg.style.backgroundImage = `url("${S.images.hero}")`;
      bg.classList.add('has-photo');
    }
    if (S.church.liveUrl) {
      const live = $('hero-live');
      live.href = S.church.liveUrl;
      live.target = '_blank';
      live.rel = 'noopener';
      live.hidden = false;
      $('hero-sermons').hidden = true;
    }
    $('next-cal').addEventListener('click', (e) => {
      e.preventDefault();
      const { svc, start, end } = current || nextGathering();
      downloadIcs({ title: `${svc.name} · Praise Sanctuary`, start, end, weekly: true, description: svc.note });
    });
  }

  function renderVerse() {
    const dayIndex = Math.floor(Date.now() / 864e5);
    const v = S.verses[dayIndex % S.verses.length];
    $('verse-text').textContent = `“${v.text}”`;
    $('verse-ref').textContent = v.ref;
  }

  function renderAbout() {
    $('about-title').textContent = S.about.title;
    $('about-body').innerHTML = S.about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('');
    $('about-stats').innerHTML = S.about.stats.map((s) => `<div><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('');
    if (S.images.about) {
      $('about-media').querySelector('.about-art').innerHTML = `<img src="${esc(S.images.about)}" alt="Our church family" loading="lazy">`;
    }
    $('beliefs-grid').innerHTML = S.beliefs.map((b) => `
      <div class="belief reveal"><h4>${esc(b.title)}</h4><p>${esc(b.text)}</p></div>`).join('');
    $('leaders-grid').innerHTML = S.leaders.map((l) => `
      <div class="leader reveal">
        <div class="leader-photo">${l.photo ? `<img src="${esc(l.photo)}" alt="${esc(l.name)}" loading="lazy">` : esc(initials(l.name))}</div>
        <h4>${esc(l.name)}</h4><p>${esc(l.role)}</p>
      </div>`).join('');
  }

  function renderMinistries() {
    $('ministries-grid').innerHTML = S.ministries.map((m) => `
      <article class="ministry reveal ${m.highlight ? 'highlight' : ''}">
        ${m.highlight ? '<span class="tag">Next generation</span>' : ''}
        <div class="ministry-icon">${icon(m.icon)}</div>
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.text)}</p>
      </article>`).join('');
  }

  // ── Sermons ───────────────────────────────────────────
  function youtubeId(url) {
    const m = String(url || '').match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : null;
  }

  function renderSermons(list) {
    const grid = $('sermons-grid');
    if (!list.length) {
      const link = S.church.liveUrl || S.social.youtube || S.social.facebook;
      grid.innerHTML = `
        <div class="empty reveal">
          <strong>New messages are on the way</strong>
          Recorded sermons will appear here soon. Better still, join us in person this week.
          ${link ? `<div><a class="btn btn-maroon" href="${esc(link)}" target="_blank" rel="noopener">Watch us online</a></div>` : ''}
        </div>`;
      observeReveals(grid);
      return;
    }
    grid.innerHTML = list.slice(0, 6).map((s, i) => {
      const yt = youtubeId(s.videoUrl);
      const date = s.serviceDate ? new Date(s.serviceDate) : null;
      const dateText = date && !isNaN(date) ? `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}` : '';
      const media = yt
        ? `<button class="sermon-media" data-yt="${yt}" aria-label="Play ${esc(s.title)}">
             <img src="https://i.ytimg.com/vi/${yt}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">
             <span class="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
           </button>`
        : `<div class="sermon-media"><span class="glyph">✦</span></div>`;
      return `
        <article class="sermon reveal">
          ${media}
          <div class="sermon-body">
            <div class="sermon-meta">${esc([s.series, dateText].filter(Boolean).join(' · ') || s.serviceType || 'Message')}</div>
            <h3>${esc(s.title)}</h3>
            <div class="by">${esc(s.speaker || '')}${s.scripture ? ` · ${esc(s.scripture)}` : ''}</div>
            ${s.audioUrl ? `<audio controls preload="none" src="${esc(s.audioUrl)}"></audio>` : ''}
            ${!yt && s.videoUrl ? `<a class="btn btn-outline btn-sm" style="margin-top:10px;align-self:flex-start" href="${esc(s.videoUrl)}" target="_blank" rel="noopener">Watch message</a>` : ''}
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('[data-yt]').forEach((btn) => btn.addEventListener('click', () => {
      btn.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1&rel=0" title="Sermon video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    }, { once: true }));
    observeReveals(grid);
  }

  // ── Events ────────────────────────────────────────────
  // Dates typed without a timezone (as in content.js) are Ghana time, which is UTC.
  const ghanaDate = (v) => new Date(/Z$|[+-]\d\d:?\d\d$/.test(v) ? v : `${v}Z`);

  function renderEvents(list) {
    const now = new Date();
    const upcoming = list
      .map((e) => ({ ...e, start: ghanaDate(e.startsAt), end: e.endsAt ? ghanaDate(e.endsAt) : null }))
      .filter((e) => !isNaN(e.start) && (e.end || e.start) >= now)
      .sort((a, b) => a.start - b.start)
      .slice(0, 6);

    const box = $('events-list');
    if (!upcoming.length) {
      box.innerHTML = `
        <div class="empty reveal">
          <strong>No special events announced yet</strong>
          Conferences, crusades and youth nights will be posted here. Meanwhile, we gather every week.
        </div>`;
      observeReveals(box);
      return;
    }

    box.innerHTML = upcoming.map((e, i) => {
      const t = e.start.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Accra' });
      return `
        <article class="event reveal">
          <div class="event-date"><small>${MONTHS[e.start.getUTCMonth()]}</small><b>${e.start.getUTCDate()}</b></div>
          <div>
            <h3>${esc(e.title)}</h3>
            <div class="event-info"><span>${DAYS[e.start.getUTCDay()]}, ${t}</span><span>${esc(e.location || 'Main Sanctuary')}</span>${e.departmentName ? `<span>${esc(e.departmentName)}</span>` : ''}</div>
            ${e.description ? `<p class="event-desc">${esc(e.description)}</p>` : ''}
          </div>
          <div class="event-actions">
            <button class="btn btn-sm" data-ics="${i}">Save the date</button>
            <a class="btn btn-sm" target="_blank" rel="noopener" href="${esc(googleCalUrl({ title: e.title, start: e.start, end: e.end, location: e.location, description: e.description }))}">Google Calendar</a>
          </div>
        </article>`;
    }).join('');

    box.querySelectorAll('[data-ics]').forEach((b) => b.addEventListener('click', () => {
      const e = upcoming[+b.dataset.ics];
      downloadIcs({ title: e.title, start: e.start, end: e.end, location: e.location, description: e.description });
    }));
    observeReveals(box);
  }

  // ── Gallery preview ───────────────────────────────────
  function renderGallery(photos) {
    const grid = $('gallery-grid');
    if (photos.length) {
      grid.innerHTML = photos.slice(0, 6).map((p) => `
        <a href="/gallery" class="reveal"><img src="${esc(p.url)}" alt="${esc(p.caption || p.album || 'Church photo')}" loading="lazy">${p.album ? `<span class="cap">${esc(p.album)}</span>` : ''}</a>`).join('');
    } else {
      const words = ['Worship', 'Youth', 'Fellowship', 'Choir', 'Outreach', 'Family'];
      grid.innerHTML = words.map((w) => `<div class="gallery-ph reveal"><span>${w}</span></div>`).join('');
    }
    observeReveals(grid);
  }

  // ── Visit / FAQ / map ─────────────────────────────────
  function renderVisit() {
    $('faq').innerHTML = S.faq.map((f, i) => `
      <details ${i === 0 ? 'open' : ''}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
    $('visit-address').textContent = S.church.address;
    const q = encodeURIComponent(S.church.mapQuery);
    $('directions-link').href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
    $('call-link').href = `tel:${S.church.phone}`;
    $('map-load').addEventListener('click', () => {
      $('map-frame').innerHTML = `<iframe title="Map to Praise Sanctuary" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${q}&output=embed"></iframe>`;
    });
  }

  // ── Give ──────────────────────────────────────────────
  function renderGive() {
    const g = S.give;
    $('give-intro').textContent = g.intro;
    let html = `
      <div class="give-card momo reveal">
        <span class="badge">MTN Mobile Money</span>
        <h3>Give with MoMo</h3>
        <p class="muted">${esc(g.momo.name)}</p>
        <div class="give-number"><b>${esc(g.momo.number)}</b><button class="copy-btn" data-copy="${esc(g.momo.number)}" data-label="MoMo number">Copy</button></div>
        <ol>${g.momo.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
        <a class="btn btn-dial btn-sm" href="tel:*170%23">Dial *170# now</a>
      </div>`;
    if (g.bank.accountNumber) {
      html += `
        <div class="give-card reveal">
          <span class="badge">Bank transfer</span>
          <h3>${esc(g.bank.bankName)}</h3>
          <p class="muted">${esc(g.bank.accountName)}${g.bank.branch ? ` · ${esc(g.bank.branch)} branch` : ''}</p>
          <div class="give-number"><b>${esc(g.bank.accountNumber)}</b><button class="copy-btn" data-copy="${esc(g.bank.accountNumber)}" data-label="Account number">Copy</button></div>
          <p class="muted">Please use your name and "Tithe" or "Offering" as the reference.</p>
        </div>`;
    }
    html += `
      <div class="give-card reveal">
        <span class="badge">In person</span>
        <h3>Give at service</h3>
        <p class="muted">Bring your tithe or offering to any of our weekly gatherings. Our ushers and finance team will record it and you can ask for a receipt.</p>
        <p class="muted" style="margin-top:12px">Questions about giving? Call <a href="tel:${esc(S.church.phone)}" style="text-decoration:underline">${esc(S.church.phone)}</a>.</p>
      </div>`;
    $('give-grid').innerHTML = html;
    $('give-grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-copy]');
      if (b) copy(b.dataset.copy, b.dataset.label);
    });
    $('give-verse').textContent = `“${g.verse.text}”`;
    $('give-ref').textContent = g.verse.ref;
  }

  // ── Prayer form (saved by live.js) ────────────────────
  function initPrayerForm() {
    const form = $('prayer-form');
    const msg = $('pr-msg');
    const btn = $('pr-submit');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if ($('pr-website').value) return;                     // bot filled the honeypot
      const request = $('pr-request').value.trim();
      if (!request) { msg.className = 'form-msg err'; msg.textContent = 'Please share how we can pray for you.'; $('pr-request').focus(); return; }
      if (!window.PSAG.submitPrayer) { msg.className = 'form-msg err'; msg.textContent = 'We could not connect just now. Please try again in a moment.'; return; }

      btn.disabled = true;
      btn.textContent = 'Sending...';
      try {
        await window.PSAG.submitPrayer({
          name: $('pr-name').value.trim(),
          contact: $('pr-contact').value.trim(),
          request,
        });
        form.reset();
        msg.className = 'form-msg ok';
        msg.textContent = 'Thank you. Your request has reached our prayer team, and we are praying with you.';
      } catch (err) {
        console.error(err);
        msg.className = 'form-msg err';
        msg.textContent = `Sorry, that did not send. Please try again${S.church.phone ? ` or call ${S.church.phone}` : ''}.`;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Send prayer request';
      }
    });
  }

  // ── Footer, socials, WhatsApp ─────────────────────────
  function renderFooter() {
    $('footer-tag').textContent = `${S.church.fullName}. ${S.church.tagline}.`;
    $('year').textContent = new Date().getFullYear();
    $('socials').innerHTML = Object.entries(S.social).filter(([, url]) => url).map(([k, url]) =>
      `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${k}"><svg viewBox="0 0 24 24">${SOCIAL_ICONS[k]}</svg></a>`).join('');
    const contact = [
      `<li>${esc(S.church.address)}</li>`,
      S.church.phone ? `<li><a href="tel:${esc(S.church.phone)}">${esc(S.church.phone)}</a></li>` : '',
      S.church.email ? `<li><a href="mailto:${esc(S.church.email)}">${esc(S.church.email)}</a></li>` : '',
    ];
    $('footer-contact').innerHTML = contact.join('');
    if (S.church.whatsapp) {
      const wa = $('wa-float');
      wa.href = `https://wa.me/${S.church.whatsapp}?text=${encodeURIComponent('Hello Praise Sanctuary, ')}`;
      wa.hidden = false;
    }
    $('share-btn').addEventListener('click', async () => {
      const data = { title: 'Praise Sanctuary AG', text: 'Come worship with us at Praise Sanctuary, Kwamo.', url: location.origin };
      if (navigator.share) { try { await navigator.share(data); } catch (e) { /* dismissed */ } }
      else copy(data.url, 'Link');
    });
  }

  // ── Theme, text size, navigation ──────────────────────
  function store(key, val) { try { val === null ? localStorage.removeItem(key) : localStorage.setItem(key, val); } catch (e) { /* storage blocked */ } }

  function initChrome() {
    const root = document.documentElement;

    $('theme-btn').addEventListener('click', () => {
      const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      root.dataset.theme = dark ? 'light' : 'dark';
      store('psag-theme', root.dataset.theme);
    });

    const sizeBtn = $('text-size-btn');
    const syncSize = () => sizeBtn.setAttribute('aria-pressed', root.classList.contains('large-text'));
    syncSize();
    sizeBtn.addEventListener('click', () => {
      root.classList.toggle('large-text');
      store('psag-large-text', root.classList.contains('large-text') ? '1' : null);
      syncSize();
      toast(root.classList.contains('large-text') ? 'Larger text on' : 'Standard text');
    });

    const nav = $('nav');
    const links = $('nav-links');
    const menuBtn = $('menu-btn');
    const setMenu = (open) => {
      links.classList.toggle('open', open);
      nav.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', open);
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menuBtn.addEventListener('click', () => setMenu(!links.classList.contains('open')));
    links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

    const toTop = $('to-top');
    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle('scrolled', y > 40);
      toTop.classList.toggle('show', y > 900);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop.addEventListener('click', () => window.scrollTo({ top: 0 }));

    // Highlight the nav link for the section in view
    const map = new Map([...links.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) {
        map.forEach((a) => a.classList.remove('active'));
        map.get(en.target.id)?.classList.add('active');
      }
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const el = $(id); if (el) spy.observe(el); });
  }

  // ── Reveal on scroll ──────────────────────────────────
  const revealer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); revealer.unobserve(en.target); }
      }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    : null;

  function observeReveals(scope = document) {
    scope.querySelectorAll('.reveal:not(.in)').forEach((el, i) => {
      if (!revealer) { el.classList.add('in'); return; }
      el.style.transitionDelay = `${Math.min(i % 6, 5) * 60}ms`;
      revealer.observe(el);
    });
  }

  // ── Service worker (offline + installable) ────────────
  function registerSW() {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  // ── Boot ──────────────────────────────────────────────
  window.PSAG = { renderSermons, renderEvents, renderGallery, toast };

  renderHero();
  renderServices();
  renderVerse();
  renderAbout();
  renderMinistries();
  renderSermons(S.sermons);
  renderEvents(S.events);
  renderGallery([]);
  renderVisit();
  renderGive();
  renderFooter();
  initPrayerForm();
  initChrome();
  tickCountdown();
  setInterval(tickCountdown, 1000);
  observeReveals();
  window.addEventListener('load', registerSW);
})();
