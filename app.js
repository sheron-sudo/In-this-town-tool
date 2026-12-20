/* App controller: settings, key tests, progress, generation flow, result cards. */
(function () {
  const $ = (id) => document.getElementById(id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const PROVIDERS = ['builtin', 'openrouter', 'groq', 'pollinations'];
  const savedProvider = store.get('itt_provider', 'builtin');

  const state = {
    provider: PROVIDERS.indexOf(savedProvider) >= 0 ? savedProvider : 'builtin',
    imageMode: store.get('itt_image_mode', 'block'),
    music: store.get('itt_music', 'trap'),
    length: Number(store.get('itt_length', '60')) || 60,
    ownVideo: Number(store.get('itt_own_video', '1')) || 1,
    ownImage: null,
    ownImageName: '',
    generating: false,
    cancel: false,
    results: [],
    orModelsLoaded: false
  };

  // ---------- helpers ----------
  function showNotice(text, kind) {
    const n = $('notice');
    if (!text) { n.hidden = true; n.textContent = ''; return; }
    n.hidden = false;
    n.className = 'notice' + (kind === 'err' ? ' err' : kind === 'ok' ? ' ok' : '');
    n.textContent = text;
  }
  let toastTimer = null;
  function toast(text) {
    const t = $('toast');
    t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 1800);
  }
  function formatEta(sec) {
    sec = Math.max(1, Math.round(sec));
    if (sec < 60) return 'noch ca. ' + sec + ' s';
    const m = Math.floor(sec / 60), s = sec % 60;
    return 'noch ca. ' + m + ' Min' + (s ? ' ' + String(s).padStart(2, '0') + ' s' : '');
  }
  function slugify(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').split('-').slice(0, 5).join('-') || 'story';
  }
  async function copyText(text, btn) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
        ok = document.execCommand('copy'); ta.remove();
      } catch (e2) { ok = false; }
    }
    if (btn) {
      const old = btn.dataset.label || btn.textContent;
      btn.dataset.label = old;
      btn.textContent = ok ? 'Kopiert ✓' : 'Kopieren ging nicht';
      btn.classList.toggle('copied', ok);
      setTimeout(() => { btn.textContent = old; btn.classList.remove('copied'); }, 1600);
    }
    if (ok) toast('Kopiert!');
    else toast('Bitte den Text markieren und kopieren.');
  }

  // ---------- OpenRouter / Groq model lists ----------
  async function loadOpenRouterModels(force) {
    const sel = $('orModel');
    const saved = store.get('itt_or_model', 'openrouter/free');
    const list = await window.InThisTownBrain.openRouterFreeModels(!!force);
    sel.innerHTML = '';
    sel.add(new Option('openrouter/free · Free Models Router (Standard)', 'openrouter/free'));
    (list || []).forEach(m => { if (m.id !== 'openrouter/free') sel.add(new Option(m.name + '  ·  ' + m.id, m.id)); });
    const has = Array.prototype.some.call(sel.options, o => o.value === saved);
    sel.value = has ? saved : 'openrouter/free';
    store.set('itt_or_model', sel.value);
    state.orModelsLoaded = true;
    const note = $('orModelNote');
    if (note) {
      const n = Math.max(0, sel.options.length - 1);
      note.innerHTML = n > 0
        ? 'Live von OpenRouter geladen: ' + n + ' freie Modelle (<code>:free</code>) + Router <code>openrouter/free</code> (Standard). Gratis ca. 20 Anfragen/Minute, 50/Tag. Klappt das gewählte Modell nicht, nimmt die App automatisch den Router <code>openrouter/free</code>.'
        : 'Die Live-Liste von OpenRouter war gerade nicht erreichbar – der Router <code>openrouter/free</code> funktioniert trotzdem (wählt automatisch ein aktuell freies Modell).';
    }
  }
  async function loadGroqModels(key) {
    const sel = $('groqModel');
    const saved = store.get('itt_groq_model', '');
    const list = await window.InThisTownBrain.groqModels(key || '');
    if (!list || !list.length) return [];
    sel.innerHTML = '';
    sel.add(new Option('Automatisch (empfohlen)', ''));
    list.forEach(m => sel.add(new Option(m.id, m.id)));
    if (saved && list.some(m => m.id === saved)) sel.value = saved;
    else { sel.value = ''; if (saved) store.set('itt_groq_model', ''); }
    return list;
  }

  // ---------- settings UI ----------
  function initSettings() {
    document.querySelectorAll('input[name="brain"]').forEach(r => {
      r.checked = r.value === state.provider;
      r.addEventListener('change', () => {
        if (!r.checked) return;
        state.provider = r.value; store.set('itt_provider', state.provider);
        updateKeyBoxes();
      });
    });
    document.querySelectorAll('input[name="imgmode"]').forEach(r => {
      r.checked = r.value === state.imageMode;
      r.addEventListener('change', () => {
        if (!r.checked) return;
        state.imageMode = r.value; store.set('itt_image_mode', state.imageMode);
        const note = $('imgNote');
        if (state.imageMode === 'pollinations') {
          note.innerHTML = 'KI-Bilder über <b>Pollinations.ai</b> (kostenlos, ohne Key). Der Gratis-Zugang erlaubt aktuell nur <b>1 Bild pro 45 Sekunden</b> pro Internet-Anschluss – rechne mit ca. 5 Minuten pro Video (7 Szenen). Schlägt ein Bild fehl, nimmt die App automatisch die Block-Szene. Schneller und ohne Limit: <b>Blockige Szenen</b>.';
        } else {
          note.innerHTML = 'Blockige Szenen werden direkt im Browser gezeichnet (Roblox-Look: Himmel, Häuser, Figuren, Schild). Kein Warten, kein Limit. <b>KI-Bilder</b> probieren es bei Pollinations.ai: der Gratis-Zugang ist aktuell auf 1 Bild pro 45 Sekunden pro Internet-Anschluss begrenzt (7 Szenen = ca. 5 Minuten pro Video). Klappt ein Bild nicht, wird automatisch die Block-Szene genommen.';
        }
      });
    });

    // OpenRouter key + model
    initKeyField({
      inputId: 'keyOpenrouter', statusId: 'statusOpenrouter', storageKey: 'itt_openrouter_key',
      saveId: 'saveOpenrouter', delId: 'delOpenrouter', testId: 'testOpenrouter',
      keyHint: /^sk-or-v1-/i, keyHintText: 'Der Key beginnt normalerweise mit „sk-or-v1-…“',
      test: (key) => window.InThisTownBrain.testOpenRouter(key),
      afterOk: () => loadOpenRouterModels(true)
    });
    $('orModel').addEventListener('change', (e) => { store.set('itt_or_model', e.target.value); });
    loadOpenRouterModels(false);

    // Groq key + model
    initKeyField({
      inputId: 'keyGroq', statusId: 'statusGroq', storageKey: 'itt_groq_key',
      saveId: 'saveGroq', delId: 'delGroq', testId: 'testGroq',
      keyHint: /^gsk_/i, keyHintText: 'Der Key beginnt normalerweise mit „gsk_…“',
      test: (key) => window.InThisTownBrain.testGroq(key),
      afterOk: async (key) => { if (key) await loadGroqModels(key); }
    });
    $('groqModel').addEventListener('change', (e) => { store.set('itt_groq_model', e.target.value); });
    const savedGroq = store.get('itt_groq_key', '');
    if (savedGroq) loadGroqModels(savedGroq);

    updateKeyBoxes();

    $('musicStyle').value = state.music;
    $('musicStyle').addEventListener('change', (e) => { state.music = e.target.value; store.set('itt_music', state.music); });
    if ($('videoCount')) $('videoCount').value = store.get('itt_video_count', '20');
    if ($('videoCount')) $('videoCount').addEventListener('change', (e) => store.set('itt_video_count', e.target.value));
    $('videoLength').value = String(state.length);
    $('videoLength').addEventListener('change', (e) => { state.length = Number(e.target.value) || 60; store.set('itt_length', String(state.length)); });
    $('ownImageVideo').value = String(state.ownVideo);
    $('ownImageVideo').addEventListener('change', (e) => {
      state.ownVideo = Number(e.target.value) || 1; store.set('itt_own_video', String(state.ownVideo));
      refreshOwnImageStatus();
    });
    $('ownImage').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const bmp = await createImageBitmap(f);
        state.ownImage = bmp; state.ownImageName = f.name;
        refreshOwnImageStatus();
        toast('Eigenes Bild geladen');
      } catch (err) {
        state.ownImage = null; state.ownImageName = '';
        $('ownImageStatus').textContent = 'Das Bild konnte nicht gelesen werden. Bitte JPG/PNG versuchen.';
      }
    });
    refreshOwnImageStatus();

    document.querySelectorAll('[data-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = $(btn.getAttribute('data-toggle'));
        if (!inp) return;
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        btn.textContent = show ? '🙈' : '👁';
      });
    });

    $('btnGenerate').addEventListener('click', generateAll);
    $('btnCancel').addEventListener('click', () => {
      if (!state.generating) return;
      state.cancel = true;
      $('btnCancel').disabled = true;
      $('btnCancel').textContent = 'Wird abgebrochen…';
    });

    const mime = (window.InThisTownRender && window.InThisTownRender.pickMime) ? window.InThisTownRender.pickMime() : '';
    if (mime) {
      const fmt = mime.indexOf('mp4') >= 0 ? 'MP4' : 'WebM';
      $('formatInfo').textContent = 'Dieser Browser nimmt ' + fmt + ' auf.';
    }
  }

  function refreshOwnImageStatus() {
    const el = $('ownImageStatus');
    if (!el) return;
    if (state.ownImage) el.textContent = 'Eigenes Bild gewählt: „' + state.ownImageName + '“ → wird Szene 1 von Video ' + state.ownVideo + '.';
    else el.textContent = 'Kein eigenes Bild gewählt.';
  }

  function initKeyField(o) {
    const inp = $(o.inputId), st = $(o.statusId);
    const saved = store.get(o.storageKey, '');
    inp.value = saved;
    setKeyStatus(st, saved ? 'ok' : '', saved ? '● Key gespeichert – nur lokal in diesem Browser.' : 'Kein Key gespeichert.');

    $(o.saveId).addEventListener('click', () => {
      const val = inp.value.trim();
      if (!val) { setKeyStatus(st, 'err', 'Bitte zuerst einen Key einfügen.'); inp.focus(); return; }
      store.set(o.storageKey, val);
      if (!o.keyHint.test(val)) setKeyStatus(st, 'ok', 'Gespeichert – sieht aber nicht wie ein üblicher Key aus (' + o.keyHintText + '). Tippe auf „Key testen“.');
      else setKeyStatus(st, 'ok', '● Key gespeichert – nur lokal in diesem Browser. Tippe auf „Key testen“.');
      toast('Key gespeichert');
    });
    $(o.delId).addEventListener('click', () => {
      store.del(o.storageKey);
      inp.value = '';
      setKeyStatus(st, '', 'Key gelöscht.');
      toast('Key gelöscht');
    });
    $(o.testId).addEventListener('click', async () => {
      const btn = $(o.testId);
      const key = inp.value.trim() || store.get(o.storageKey, '');
      if (!key) { setKeyStatus(st, 'err', 'Kein Key da – bitte zuerst einfügen.'); inp.focus(); return; }
      if (key !== store.get(o.storageKey, '') && o.keyHint.test(key)) store.set(o.storageKey, key);
      btn.disabled = true; const old = btn.textContent; btn.textContent = 'Teste…';
      setKeyStatus(st, '', 'Teste Key…');
      try {
        const r = await o.test(key);
        setKeyStatus(st, r.ok ? 'ok' : 'err', r.message);
        if (r.ok) {
          store.set(o.storageKey, key);
          if (key !== inp.value) { /* input keeps value */ }
          try { await o.afterOk(key, r); } catch (e) {}
        }
      } catch (e) {
        setKeyStatus(st, 'err', 'Test fehlgeschlagen – bitte Internet prüfen und nochmal testen.');
      } finally {
        btn.disabled = false; btn.textContent = old;
      }
    });
    inp.addEventListener('input', () => {
      const cur = store.get(o.storageKey, '');
      if (inp.value.trim() !== cur) setKeyStatus(st, '', 'Noch nicht gespeichert – tippe auf „Speichern“.' + (cur ? ' (Es ist noch ein alter Key gespeichert.)' : ''));
    });
  }
  function setKeyStatus(el, cls, text) {
    el.className = 'keystatus' + (cls ? ' ' + cls : '');
    el.textContent = text;
  }
  function updateKeyBoxes() {
    $('keyBoxOpenrouter').hidden = state.provider !== 'openrouter';
    $('keyBoxGroq').hidden = state.provider !== 'groq';
    $('keyBoxPollinations').hidden = state.provider !== 'pollinations';
    if (state.provider === 'openrouter' && !state.orModelsLoaded) loadOpenRouterModels(false);
  }

  // ---------- progress UI ----------
  let lastUi = 0;
  function updateProgress(frac, title, eta) {
    const now = performance.now();
    if (now - lastUi < 70 && frac < 1) return;
    lastUi = now;
    frac = Math.max(0, Math.min(1, frac));
    $('progressBar').style.width = (frac * 100).toFixed(1) + '%';
    $('progressPct').textContent = Math.round(frac * 100) + ' %';
    if (title) $('progressTitle').textContent = title;
    if (eta) $('progressEta').textContent = eta;
  }
  function markStep(i, cls, text) {
    const li = $('progressSteps').querySelector('li[data-i="' + i + '"]');
    if (!li) return;
    li.className = cls || '';
    const em = li.querySelector('em');
    if (em && text) em.textContent = text;
  }
  function remainingEta(videoIdx, videoFrac, waitSec) {
    let recRem = Math.max(0, 1 - Math.min(1, Math.max(0, videoFrac))) * state.length;
    let later = (2 - videoIdx) * (state.length + 1.5);
    let rem = recRem + later + (waitSec || 0) + 1;
    return formatEta(Math.round(rem / 5) * 5);
  }

  // ---------- generation ----------
  async function generateAll() {
    if (state.generating) return;
    const target = Math.max(1, Math.min(50, Number($('videoCount').value) || 20));
    state.generating = true; state.cancel = false;
    state.results = [];
    $('results').innerHTML = '';
    $('btnGenerate').disabled = true;
    $('btnGenerate').textContent = '⏳ Produktionslauf läuft…';
    showNotice(null);
    $('progressPanel').hidden = false;
    $('recDot').classList.remove('off');
    $('btnCancel').hidden = false;
    $('btnCancel').disabled = false;
    $('btnCancel').textContent = 'Abbrechen';
    updateProgress(0, 'Ideen werden vorbereitet…', formatEta(target * (state.length + 8)));
    $('progressPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const liveCanvas = $('liveCanvas');
    let extraInfo = '';
    let fallbackImages = 0;
    let made = 0;
    try {
      while (made < target) {
        if (state.cancel) throw new Error('cancelled');
        const brain = await window.InThisTownBrain.generate({
          provider: state.provider,
          openrouterKey: store.get('itt_openrouter_key', ''),
          groqKey: store.get('itt_groq_key', ''),
          orModel: store.get('itt_or_model', 'openrouter/free'),
          groqModel: store.get('itt_groq_model', ''),
          onStatus: (msg) => updateProgress(made / target, msg, formatEta((target - made) * (state.length + 8)))
        });
        if (brain.note && !extraInfo.includes(brain.note)) {
          extraInfo = extraInfo ? extraInfo + ' ' + brain.note : brain.note;
          showNotice(extraInfo, 'warn');
        }

        for (let j = 0; j < brain.stories.length && made < target; j++) {
          if (state.cancel) throw new Error('cancelled');
          const story = brain.stories[j];
          const i = made;
          const label = 'Video ' + (i + 1) + '/' + target;
          updateProgress(i / target, label + ' · Bilder werden vorbereitet…', formatEta((target - i) * (state.length + 8)));

          const own = (state.ownVideo === (i + 1)) ? state.ownImage : null;
          const prep = await window.InThisTownRender.prepareImages(story, {
            imageMode: state.imageMode,
            ownImage: own,
            seedBase: (Date.now() + i * 977) >>> 0,
            isCancelled: () => state.cancel,
            onProgress: (p) => {
              const vf = 0.04 * (p.done / Math.max(1, p.total));
              updateProgress((i + vf) / target, label + ' · ' + (p.phase || ('Bild ' + p.done + '/' + p.total)), formatEta((target - i - 1) * (state.length + 8) + state.length));
            }
          });
          fallbackImages += prep.fallbackCount || 0;
          if (state.cancel) throw new Error('cancelled');

          const res = await window.InThisTownRender.recordVideo(story, prep.images, {
            canvas: liveCanvas,
            totalDur: state.length,
            musicStyle: state.music,
            isCancelled: () => state.cancel,
            onProgress: (frac, phase) => {
              const vf = 0.04 + 0.96 * frac;
              updateProgress((i + vf) / target, label + ' · ' + phase, formatEta((target - i - 1) * (state.length + 8) + (1 - frac) * state.length));
            }
          });
          if (state.cancel) throw new Error('cancelled');
          const item = {
            index: i + 1, story, blob: res.blob, mime: res.mime, ext: res.ext,
            duration: res.duration, width: res.width, height: res.height,
            url: URL.createObjectURL(res.blob)
          };
          state.results.push(item);
          renderCard(item);
          made++;
        }
      }

      if (fallbackImages > 0 && state.imageMode === 'pollinations') {
        const msg = fallbackImages + ' KI-Bild(er) waren nicht verfügbar (Dienst-Limit) – dafür wurden Block-Szenen genutzt.';
        extraInfo = extraInfo ? extraInfo + ' ' + msg : msg;
      }
      $('recDot').classList.add('off');
      $('btnCancel').hidden = true;
      $('progressTitle').textContent = 'Fertig ✓ – ' + made + ' Videos erstellt';
      $('progressEta').textContent = '';
      updateProgress(1, 'Fertig ✓ – ' + made + ' Videos erstellt', '');
      if (extraInfo) showNotice(extraInfo, 'warn');
      else showNotice(made + ' Videos sind fertig. Bitte prüfe jedes Video vor dem Veröffentlichen und lade es einzeln herunter.', 'ok');
      toast(made + ' Videos fertig!');
      const firstCard = $('results').querySelector('.video-card');
      if (firstCard) setTimeout(() => firstCard.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
    } catch (e) {
      if (e && e.message === 'cancelled') {
        showNotice('Abgebrochen. ' + made + ' fertige Videos bleiben unten erhalten.', 'warn');
        $('progressTitle').textContent = 'Abgebrochen – ' + made + ' Videos fertig';
        $('recDot').classList.add('off');
        $('btnCancel').hidden = true;
        if (!made) $('progressPanel').hidden = true;
      } else {
        console.error(e);
        showNotice('Fehler: ' + (e && e.message ? e.message : 'Unbekannter Fehler') + '. ' + made + ' bereits fertige Videos bleiben erhalten.', 'err');
        $('recDot').classList.add('off');
        $('btnCancel').hidden = true;
        $('progressTitle').textContent = 'Unterbrochen – ' + made + ' Videos fertig';
      }
    } finally {
      state.generating = false; state.cancel = false;
      $('btnGenerate').disabled = false;
      $('btnGenerate').textContent = '▶ Neuen Produktionslauf starten';
    }
  }

  // ---------- results ----------
  function makeCopyBlock(label, text, extraClass) {
    const wrap = document.createElement('div');
    wrap.className = 'copyblock';
    const head = document.createElement('div');
    head.className = 'copyblock-head';
    const sp = document.createElement('span');
    sp.textContent = label;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'copy-btn'; btn.textContent = 'Kopieren';
    btn.addEventListener('click', () => copyText(text, btn));
    head.appendChild(sp); head.appendChild(btn);
    const p = document.createElement('p');
    if (extraClass) p.className = extraClass;
    p.textContent = text;
    wrap.appendChild(head); wrap.appendChild(p);
    return wrap;
  }

  function renderAnalytics() {
    const panel = $('analytics');
    const list = $('analyticsList');
    if (!panel || !list) return;
    const ranked = state.results.map(item => ({
      index: item.index,
      title: item.story.title,
      views: Number(store.get('itt_views_' + item.story.id, '0')) || 0
    })).filter(x => x.views > 0).sort((a, b) => b.views - a.views).slice(0, 5);
    list.innerHTML = '';
    if (!ranked.length) { panel.hidden = true; return; }
    panel.hidden = false;
    ranked.forEach((entry) => {
      const li = document.createElement('li');
      li.textContent = 'Video ' + entry.index + ' · ' + entry.views.toLocaleString('de-DE') + ' Aufrufe — ' + entry.title;
      list.appendChild(li);
    });
  }

  function renderCard(item) {
    const { story, ext, url, index } = item;
    const card = document.createElement('article');
    card.className = 'video-card';
    card.id = 'video-card-' + index;

    const top = document.createElement('div');
    top.className = 'video-card-top';
    const h2 = document.createElement('h2');
    h2.textContent = 'Video ' + index;
    const badges = document.createElement('div');
    badges.className = 'badges';
    const b1 = document.createElement('span'); b1.className = 'badge hot'; b1.textContent = ext.toUpperCase();
    const b2 = document.createElement('span'); b2.className = 'badge'; b2.textContent = '1080×1920 · ' + Math.round(item.duration) + ' s';
    badges.appendChild(b1); badges.appendChild(b2);
    top.appendChild(h2); top.appendChild(badges);

    const viewsWrap = document.createElement('label');
    viewsWrap.className = 'view-tracker';
    viewsWrap.textContent = 'Aufrufe nach dem Posten ';
    const views = document.createElement('input');
    views.type = 'number'; views.min = '0'; views.step = '1';
    views.placeholder = 'z. B. 1250';
    views.setAttribute('aria-label', 'Aufrufe für Video ' + index);
    const viewKey = 'itt_views_' + story.id;
    views.value = store.get(viewKey, '');
    views.addEventListener('change', () => {
      store.set(viewKey, String(Math.max(0, Number(views.value) || 0)));
      renderAnalytics();
      toast('Aufrufzahl gespeichert');
    });
    viewsWrap.appendChild(views);
    top.appendChild(viewsWrap);

    const video = document.createElement('video');
    video.controls = true; video.playsInline = true; video.preload = 'metadata';
    video.setAttribute('playsinline', ''); video.src = url;

    const dl = document.createElement('a');
    dl.className = 'dl'; dl.href = url;
    dl.download = 'in-this-town-' + index + '-' + slugify(story.rule.replace(/^in this town[,.]?\s*/i, '')) + '.' + ext;
    dl.textContent = '⬇ Video herunterladen (' + ext.toUpperCase() + ')';

    const meta = document.createElement('div');
    meta.className = 'meta-row';
    meta.appendChild(makeCopyBlock('Titel', story.title));
    meta.appendChild(makeCopyBlock('Beschreibung', story.description));
    const tagsText = story.hashtags.join(' ');
    meta.appendChild(makeCopyBlock('Hashtags (' + story.hashtags.length + ')', tagsText, 'tags'));

    const all = document.createElement('button');
    all.type = 'button'; all.className = 'btn-soft copyall'; all.style.width = '100%';
    all.textContent = '📋 Alles zusammen kopieren (Titel + Text + Hashtags)';
    all.addEventListener('click', () => copyText(story.title + '\n\n' + story.description + '\n\n' + tagsText, all));

    card.appendChild(top);
    card.appendChild(video);
    card.appendChild(dl);
    card.appendChild(meta);
    card.appendChild(all);
    $('results').appendChild(card);
    renderAnalytics();
  }

  // ---------- start ----------
  function init() {
    initSettings();
    if (document.fonts && document.fonts.load) {
      document.fonts.load('40px Anton').catch(() => {});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
