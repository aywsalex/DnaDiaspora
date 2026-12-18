/* DnA Properties: navigation, language memory, attribution and enquiry form */
(function () {
  'use strict';
  var store = {
    get: function (s, k) { try { return window[s].getItem(k); } catch (e) { return null; } },
    set: function (s, k, v) { try { window[s].setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };

  // ---------- navigation ----------
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a && a.getAttribute('href').indexOf('#') !== -1 && window.matchMedia('(max-width: 1239px)').matches) {
        toggle.setAttribute('aria-expanded', 'false'); nav.classList.remove('open');
      }
    });
  }
  document.querySelectorAll('.sub-toggle').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open));
      document.getElementById(b.getAttribute('aria-controls')).classList.toggle('open', !open);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.sub.open').forEach(function (s) { s.classList.remove('open'); });
    document.querySelectorAll('.sub-toggle[aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (nav && nav.classList.contains('open')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
  });

  // ---------- language memory ----------
  document.querySelectorAll('[data-set-lang]').forEach(function (a) {
    a.addEventListener('click', function () { store.set('localStorage', 'dna-lang', a.getAttribute('data-set-lang')); });
  });

  // ---------- attribution (first page of the session) ----------
  var params = new URLSearchParams(location.search);
  if (!store.get('sessionStorage', 'dna-attr')) {
    var attr = { landing: location.pathname, referrer: document.referrer ? new URL(document.referrer).hostname : '' };
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].forEach(function (k) {
      if (params.get(k)) attr[k] = params.get(k).slice(0, 120);
    });
    // channel: paid > campaign > organic search > referral > direct (no personal data)
    var med = (attr.utm_medium || '').toLowerCase(), ref = attr.referrer || '';
    var social = /(^|\.)(facebook|instagram|linkedin|lnkd|t\.co|twitter|x\.com|tiktok|youtube|pinterest|whatsapp)(\.|$)/;
    attr.channel = attr.gclid ? 'google_ads'
      : /^(cpc|ppc|paid|paidsearch|paid_social|display)$/.test(med) ? 'paid'
      : attr.fbclid || /^(social|social-media|organic_social)$/.test(med) || social.test(ref) ? 'social'
      : attr.utm_source ? 'campaign'
      : /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex|baidu|qwant|startpage)\./.test(ref) ? 'organic'
      : ref && ref !== location.hostname ? 'referral' : 'direct';
    attr.firstView = true;
    store.set('sessionStorage', 'dna-attr', JSON.stringify(attr));
  }

  // ---------- anonymous, cookie-free event counts ----------
  var cfgNode = document.getElementById('dna-i18n');
  var CFG = cfgNode ? JSON.parse(cfgNode.textContent) : null;
  // Production = the live domain only. ?test=1 marks the whole browser session as a test (?test=0 clears it).
  if (params.get('test') === '1') store.set('sessionStorage', 'dna-test', '1');
  if (params.get('test') === '0') { try { sessionStorage.removeItem('dna-test'); } catch (e) { /* ignore */ } }
  var PROD = /^(www\.)?dnadiaspora\.com$/.test(location.hostname);
  var TEST = !PROD || store.get('sessionStorage', 'dna-test') === '1';
  window.dnaIsTest = TEST;
  var consented = function () { return store.get('localStorage', 'dna-consent') === 'yes'; };
  function track(event, extra) {
    if (!CFG || TEST || !consented()) return;   // statistics only with consent, never for tests or outside production
    var pg = (document.body.getAttribute('data-page') || '').split('-');
    var body = { event: event, page: location.pathname, lang: CFG.lang, division: pg[0], service: pg.length > 1 ? pg.slice(1).join('-') : null };
    if (['diaspora', 'commercial', 'corporate'].indexOf(body.division) === -1) body.division = null;
    for (var k in extra || {}) if (extra[k]) body[k] = extra[k];
    try {
      fetch(CFG.supabase.url + '/rest/v1/rpc/dna_track', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: CFG.supabase.key }, body: JSON.stringify({ p: body }) }).catch(function () {});
    } catch (e) { /* ignore */ }
  }
  window.dnaTrack = track;

  // ---------- Google Analytics 4 (only if a measurement ID is configured AND the visitor accepts) ----------
  var GA = CFG && CFG.ga4;
  var gaOn = false;
  function gaLoad() {
    if (gaOn || !GA || TEST) return; gaOn = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    var at = {}; try { at = JSON.parse(store.get('sessionStorage', 'dna-attr') || '{}'); } catch (e) { at = {}; }
    window.gtag('config', GA, { anonymize_ip: true, page_location: location.origin + location.pathname, dna_channel: at.channel || '', dna_lang: CFG.lang });
    var sc = document.createElement('script'); sc.async = true; sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA); document.head.appendChild(sc);
  }
  // one mapping from site events to GA4 events (page_view is sent by GA itself)
  var GA_MAP = { cta_click: 'cta_click', needs_select: 'select_service', whatsapp_click: 'whatsapp_click', phone_click: 'phone_click', email_click: 'email_click', form_start: 'form_start', booking_click: 'booking_click', enquiry_success: 'generate_lead' };
  window.dnaGa = function (event, p) {
    if (!gaOn || TEST || !window.gtag || !GA_MAP[event]) return;
    var q = {}; ['division', 'service', 'source'].forEach(function (k) { if (p && p[k]) q[k] = String(p[k]).slice(0, 60); });
    window.gtag('event', GA_MAP[event], q);
  };
  var banner = document.getElementById('consent');
  function dropGaCookies() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim(); if (!/^_ga/.test(n)) return;
      var host = location.hostname, parts = host.split('.');
      [host, '.' + host, '.' + parts.slice(-2).join('.')].forEach(function (d) { document.cookie = n + '=; Max-Age=0; path=/; domain=' + d; });
      document.cookie = n + '=; Max-Age=0; path=/';
    });
  }
  if (banner) {
    var choice = store.get('localStorage', 'dna-consent');
    if (choice === 'yes') { gaLoad(); } else if (choice !== 'no' && !TEST) banner.hidden = false;
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]'); if (!b) return;
      var yes = b.getAttribute('data-consent') === 'yes', was = store.get('localStorage', 'dna-consent');
      store.set('localStorage', 'dna-consent', yes ? 'yes' : 'no'); banner.hidden = true;
      if (yes) { gaLoad(); sendView(); return; }
      if (window.gtag) window.gtag('consent', 'update', { analytics_storage: 'denied' });
      dropGaCookies();
      if (was === 'yes' && gaOn) location.reload();
    });
    document.querySelectorAll('[data-consent-open]').forEach(function (l) { l.addEventListener('click', function (e) { e.preventDefault(); banner.hidden = false; var f = banner.querySelector('button'); if (f) f.focus(); }); });
  }
  // first page of a visit = landing; source carries the channel ("organic", "paid:google", "campaign:newsletter" ...)
  // (the landing is only marked as used once it was actually recorded, so accepting later still records it)
  function sendView() {
    if (!CFG || TEST || !consented()) return;
    var a = {}; try { a = JSON.parse(store.get('sessionStorage', 'dna-attr') || '{}'); } catch (e) { a = {}; }
    var src = a.firstView ? 'landing:' + a.channel + (a.utm_source ? ':' + a.utm_source : '') : '';
    if (a.firstView) { a.firstView = false; store.set('sessionStorage', 'dna-attr', JSON.stringify(a)); }
    track('page_view', { source: src });
  }
  sendView();
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-track]');
    if (a) { var ev = a.getAttribute('data-track'), pp = { division: a.getAttribute('data-division'), service: a.getAttribute('data-service'), source: a.getAttribute('data-source') }; track(ev, pp); if (window.dnaGa) window.dnaGa(ev, pp); }
  });

  // ---------- needs selector tabs ----------
  document.querySelectorAll('[data-needs]').forEach(function (box) {
    var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
    function select(t) {
      tabs.forEach(function (x) {
        var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (j === null) return; e.preventDefault(); var n = tabs[(j + tabs.length) % tabs.length]; select(n); n.focus();
      });
    });
  });

  // hide the floating WhatsApp button while an enquiry form is on screen
  var sticky = document.querySelector('.sticky-wa');
  var formZone = document.getElementById('enquiry');
  if (sticky && formZone && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { sticky.classList.toggle('is-hidden', en[0].isIntersecting); }, { threshold: 0.05 }).observe(formZone);
  }
  var heroZone = document.querySelector('.hx, .div-hero');
  if (sticky && heroZone && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { sticky.classList.toggle('is-top', en[0].isIntersecting); }, { threshold: 0 }).observe(heroZone);
  }

  // ---------- enquiry form (single step: need → service → requirements → send) ----------
  var cfgEl = document.getElementById('dna-i18n');
  var mount = document.querySelector('.enq');
  if (!cfgEl || !mount) return;
  var C = JSON.parse(cfgEl.textContent);
  var F = C.f, D = C.d;
  var DIVS = ['diaspora', 'commercial', 'corporate'];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var uuid = function () {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  };
  var EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/, PHONE = /^\+?[0-9 ()./-]{6,25}$/;
  var preset = mount.getAttribute('data-division') || '';
  var presetSvc = mount.getAttribute('data-service') || '';
  var DRAFT_KEY = 'dna-draft:' + location.pathname;
  var uid = 'enq' + Math.random().toString(36).slice(2, 7);
  var state = { submissionId: uuid(), sending: false };
  var form, alertEl, waBtn;

  function waText() {
    var d = form ? form.division.value : '', s = form ? form.service.value : '';
    if (s && C.waService[s]) return C.waService[s];
    return C.wa[d] || C.wa.general;
  }
  function waHref() { return 'https://wa.me/' + C.contact.whatsapp + '?text=' + encodeURIComponent(waText()); }
  function syncWa() {
    if (waBtn) waBtn.href = waHref();
    var st = document.querySelector('.sticky-wa'); if (st) st.href = waHref();
  }

  function field(name, label, input, opt, full, hint) {
    return '<div class="field' + (full ? ' full' : '') + '"><label for="' + uid + '-' + name + '">' + esc(label) + (opt ? ' <span class="opt-tag">(' + esc(F.optional) + ')</span>' : '') + '</label>' + input +
      (hint ? '<p class="hint" id="' + uid + '-' + name + '-hint">' + esc(hint) + '</p>' : '') +
      '<div class="field-err" id="' + uid + '-' + name + '-err" aria-live="polite"></div></div>';
  }
  function serviceOptions(div, sel) {
    var svcs = (C.divisions[div] && C.divisions[div].services) || [];
    var o = '<option value="">' + esc(D.chooseService) + '</option>';
    if (!svcs.length) return o + '<option value="not_sure"' + (sel === 'not_sure' ? ' selected' : '') + '>' + esc(D.serviceNotSure) + '</option>';
    return o + svcs.map(function (s) { return '<option value="' + s.id + '"' + (sel === s.id ? ' selected' : '') + '>' + esc(s.name) + ' · ' + esc(s.sub) + '</option>'; }).join('') +
      '<option value="not_sure"' + (sel === 'not_sure' ? ' selected' : '') + '>' + esc(D.serviceNotSure) + '</option>';
  }

  function render(v) {
    v = v || {};
    var div = v.division || '';
    var i = function (name, type, extra) { return '<input type="' + type + '" id="' + uid + '-' + name + '" name="' + name + '" value="' + esc(v[name] || '') + '" maxlength="200"' + (extra || '') + '>'; };
    var h = '<form novalidate><div class="fields">' +
      field('division', D.division, '<select id="' + uid + '-division" name="division" required aria-required="true"><option value="">' + esc(D.chooseDivision) + '</option>' +
        DIVS.map(function (d) { return '<option value="' + d + '"' + (div === d ? ' selected' : '') + '>' + esc(C.divisions[d].name) + '</option>'; }).join('') +
        '<option value="general"' + (div === 'general' ? ' selected' : '') + '>' + esc(D.notSure) + '</option></select>') +
      field('service', D.service, '<select id="' + uid + '-service" name="service">' + serviceOptions(div, v.service) + '</select>', true) +
      field('name', D.name, i('name', 'text', ' required aria-required="true" autocomplete="name"')) +
      field('contact', D.contact, i('contact', 'text', ' required aria-required="true" autocomplete="email" aria-describedby="' + uid + '-contact-hint"'), false, false, D.contactHint) +
      '<div class="company-slot"' + (div === 'commercial' || div === 'corporate' ? '' : ' hidden') + '>' + field('company', D.company, i('company', 'text', ' autocomplete="organization"'), true) + '</div>' +
      field('location', D.location, i('location', 'text', ' placeholder="' + esc(D.locationPh) + '"'), true) +
      field('budget_timeline', D.budget, i('budget_timeline', 'text'), true, true) +
      field('message', D.requirements, '<textarea id="' + uid + '-message" name="message" maxlength="2000" placeholder="' + esc(D.requirementsPh) + '">' + esc(v.message || '') + '</textarea>', false, true) +
      '<div class="hp" aria-hidden="true"><label for="' + uid + '-website">Website</label><input type="text" id="' + uid + '-website" name="website" tabindex="-1" autocomplete="off"></div>' +
      '<div class="consent"><input type="checkbox" id="' + uid + '-consent" name="consent"' + (v.consent ? ' checked' : '') + '><label for="' + uid + '-consent">' +
        esc(F.consent).replace('{privacy}', '<a href="' + esc(C.privacyUrl) + '" target="_blank">' + esc(F.privacyLink) + '</a>') + '</label></div>' +
      '<div class="field-err full" id="' + uid + '-consent-err" aria-live="polite"></div>' +
      '</div><div class="form-alert" role="alert" hidden></div>' +
      '<div class="enq-actions"><button type="submit" class="btn btn-clay btn-lg">' + esc(D.submit) + '</button>' +
      '<a class="btn btn-wa btn-lg" target="_blank" rel="noopener" data-track="whatsapp_click" data-source="form">' + esc(D.wa) + ' <span aria-hidden="true">↗</span></a></div></form>';
    mount.innerHTML = h;
    form = mount.querySelector('form'); alertEl = form.querySelector('.form-alert'); waBtn = form.querySelector('.btn-wa');
    form.addEventListener('submit', onSubmit);
    form.division.addEventListener('change', function () {
      form.service.innerHTML = serviceOptions(form.division.value, '');
      form.querySelector('.company-slot').hidden = !(form.division.value === 'commercial' || form.division.value === 'corporate');
      waBtn.setAttribute('data-division', form.division.value);
      syncWa();
    });
    form.service.addEventListener('change', function () { waBtn.setAttribute('data-service', form.service.value); syncWa(); });
    form.addEventListener('input', saveDraft); form.addEventListener('change', saveDraft);
    waBtn.setAttribute('data-division', div); waBtn.setAttribute('data-service', v.service || '');
    syncWa();
  }

  function values() {
    var v = {};
    ['division', 'service', 'name', 'contact', 'company', 'location', 'budget_timeline', 'message'].forEach(function (k) { v[k] = (form[k] && form[k].value || '').trim(); });
    v.consent = form.consent.checked;
    if (form.querySelector('.company-slot').hidden) v.company = '';
    return v;
  }
  function saveDraft() { store.set('sessionStorage', DRAFT_KEY, JSON.stringify({ v: values(), id: state.submissionId })); }
  function clearDraft() { try { sessionStorage.removeItem(DRAFT_KEY); } catch (e) { /* ignore */ } }

  function setErr(name, msg) {
    var el = document.getElementById(uid + '-' + name + '-err'), input = form.querySelector('[name="' + name + '"]');
    if (el) el.textContent = msg || '';
    if (input) {
      var f = input.closest('.field'); if (f) f.classList.toggle('invalid', !!msg);
      if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-errormessage', el.id); } else input.removeAttribute('aria-invalid');
    }
    return !msg;
  }
  function validate(v) {
    var first = null;
    var chk = function (name, msg) { if (!setErr(name, msg) && !first) first = form.querySelector('[name="' + name + '"]'); };
    chk('division', v.division ? '' : F.errors.required);
    chk('name', v.name.length >= 2 ? '' : F.errors.required);
    chk('contact', !v.contact ? F.errors.required : (EMAIL.test(v.contact) || PHONE.test(v.contact) ? '' : D.errContact));
    chk('consent', v.consent ? '' : F.errors.consent);
    if (first) first.focus();
    return !first;
  }

  function onSubmit(e) {
    e.preventDefault();
    if (state.sending) return;
    var v = values();
    if (!validate(v)) return;
    state.sending = true;
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = F.sending; alertEl.hidden = true;
    var isEmail = EMAIL.test(v.contact);
    var details = {};
    if (v.location) details.location = v.location;
    if (v.budget_timeline) details.budget_timeline = v.budget_timeline;
    if (state.category) details.category = state.category;
    var attr = {};
    try { attr = JSON.parse(store.get('sessionStorage', 'dna-attr') || '{}'); } catch (er) { attr = {}; }
    var payload = {
      submission_id: state.submissionId, division: v.division, service: v.service || null, lang: C.lang,
      name: v.name, email: isEmail ? v.contact : '', phone: isEmail ? '' : v.contact, company: v.company || null, country: null,
      details: details, message: v.message || null, preferred_contact: isEmail ? 'email' : 'whatsapp', consent: v.consent,
      page: location.pathname, attribution: attr,
      website: form.website.value || '', is_test: TEST
    };
    fetch(C.supabase.url + '/rest/v1/rpc/dna_submit_enquiry', {
      method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.supabase.key }, body: JSON.stringify({ p: payload })
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: 'bad_response' }; }).then(function (j) { if (!r.ok) j = { ok: false, error: (j && j.message) || 'http_' + r.status }; return j; });
    }).then(function (res) {
      state.sending = false;
      if (res && res.ok && res.reference) { success(res.reference, v.division, v.service, !!res.duplicate); return; }
      fail(res && res.error === 'rate_limited' ? F.errors.rate : F.errors.generic);
    }).catch(function () { state.sending = false; fail(F.errors.network); });
  }

  function fail(msg) {
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = false; btn.textContent = D.submit;
    alertEl.innerHTML = esc(msg) + ' <a href="' + waHref() + '" target="_blank" rel="noopener">WhatsApp</a> · <a href="mailto:' + esc(C.contact.email) + '">' + esc(C.contact.email) + '</a>';
    alertEl.hidden = false;
  }

  // A lead conversion is recorded once per enquiry reference in this browser, never for tests.
  // A "duplicate" answer (same submission sent again, e.g. after a lost response) still counts once if it was not counted yet.
  function convertOnce(ref) {
    if (TEST) return false;
    var done = []; try { done = JSON.parse(store.get('localStorage', 'dna-converted') || '[]'); } catch (e) { done = []; }
    if (done.indexOf(ref) !== -1) return false;
    done.push(ref); store.set('localStorage', 'dna-converted', JSON.stringify(done.slice(-50)));
    return true;
  }
  window.dnaConvertOnce = convertOnce;
  function success(ref, division, service, duplicate) {
    clearDraft();
    var team = F.teams[division] || F.teams.general;
    var wa = 'https://wa.me/' + C.contact.whatsapp + '?text=' + encodeURIComponent(F.waPrefill.replace('{ref}', ref));
    mount.innerHTML = '<div class="enq-success" role="status"><span class="tick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg></span>' +
      '<h3 tabindex="-1">' + esc(F.successTitle) + '</h3>' +
      '<p>' + esc(F.successText).replace('{ref}', '<span class="ref">' + esc(ref) + '</span>').replace('{team}', esc(team)) + '</p>' +
      '<div class="btn-row"><a class="btn btn-wa" href="' + wa + '" target="_blank" rel="noopener">' + esc(F.successWa) + '</a>' +
      '<button type="button" class="btn btn-ghost" data-act="new">' + esc(F.successNew) + '</button></div></div>';
    // generate_lead only here: after the database confirmed the enquiry with a reference, once per reference
    if (convertOnce(ref)) {
      if (window.dnaTrack) window.dnaTrack('enquiry_success', { division: division, service: service, source: duplicate ? 'retry' : 'new' });
      if (window.dnaGa) window.dnaGa('enquiry_success', { division: division, service: service });
    }
    mount.querySelector('[data-act="new"]').addEventListener('click', function () { state = { submissionId: uuid(), sending: false }; render({ division: preset, service: presetSvc }); });
    mount.querySelector('h3').focus();
  }

  // links that pick a division / service for the form (cards, selector rows, service buttons)
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-pick-division], a.btn[data-service][href="#enquiry"]');
    if (!a || !form) return;
    var d = a.getAttribute('data-pick-division'), s = a.getAttribute('data-pick-service') || a.getAttribute('data-service') || '';
    if (d === null) d = preset || form.division.value;
    var v = values(); v.division = d; v.service = s;
    render(v);
    var focusOn = a.getAttribute('data-pick-focus') || (d ? 'name' : 'division');
    setTimeout(function () { var el = form.querySelector('[name="' + focusOn + '"]'); if (el) el.focus({ preventScroll: true }); }, 350);
  });

  // initial values: query string > saved draft > page preset
  var init = { division: preset, service: presetSvc };
  try {
    var d0 = JSON.parse(store.get('sessionStorage', DRAFT_KEY) || 'null');
    if (d0 && d0.v) { init = d0.v; state.submissionId = d0.id || state.submissionId; }
  } catch (e) { /* ignore */ }
  var qd = params.get('division'), qs = params.get('service');
  if (qd && (DIVS.indexOf(qd) !== -1 || qd === 'general')) { init.division = qd; init.service = ''; }
  if (qs && init.division && C.divisions[init.division] && C.divisions[init.division].services.some(function (x) { return x.id === qs; })) init.service = qs;
  if (params.get('location')) init.location = params.get('location').slice(0, 80);
  if (params.get('cat')) { state.category = params.get('cat').slice(0, 60); if (!init.message) init.message = D.lookingFor.replace('{cat}', state.category); }
  render(init);
  var started = false;
  mount.addEventListener('input', function () { if (!started) { started = true; var fp = { division: form.division.value, service: form.service.value }; if (window.dnaTrack) window.dnaTrack('form_start', fp); if (window.dnaGa) window.dnaGa('form_start', fp); } });
})();
