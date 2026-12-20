/* Story "brain": built-in generator + free AI keys (OpenRouter, Groq — OpenAI-compatible) + keyless Pollinations. */
(function () {
  const S = window.InThisTownStories;
  const FREE_ROUTER = 'openrouter/free';

  const SCHEMA_PROMPT = `Write 3 different viral "In this town, you must..." TikTok stories in English.
Each story has ONE funny, weird town rule and 7 short scenes that tell a mini story with a twist.
Rules:
- "rule" starts with "In this town, " and is max 12 words (e.g. "In this town, you must always carry a spoon at midnight.").
- "scenes" has exactly 7 objects. "text" is the on-screen caption: max 7 words, present tense, simple English, short and punchy.
- "prompt" is an English image prompt for a blocky Roblox-style 3D game screenshot (no text in image, vertical 9:16), describing the scene, characters and the object.
- "prop" is ONE emoji that matches the object of the scene.
- "place" is one of: street, square, forest, school, shop, park, bedroom, library, bridge, bakery.
- "time" is one of: day, sunset, night.
- "title" is a catchy TikTok title with 1 emoji (max 60 characters).
- "description" is 1-2 short English sentences inviting people to follow.
- "hashtags" is an array of 10-12 English hashtags, all starting with # (include #inittown #roblox #storytime).
Return ONLY valid JSON, no markdown, no explanation, exactly this shape:
{"videos":[{"rule":"In this town, ...","title":"...","description":"...","hashtags":["#..."],"scenes":[{"text":"...","prompt":"...","prop":"🥄","place":"street","time":"sunset"}]}]}`;

  class BrainError extends Error {
    constructor(message, status) { super(message); this.name = 'BrainError'; this.status = status; }
  }

  function extractJson(text) {
    if (!text) throw new BrainError('Leere Antwort von der KI.');
    let t = String(text).trim();
    t = t.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    const first = t.indexOf('{');
    const last = t.lastIndexOf('}');
    if (first >= 0 && last > first) {
      let body = t.slice(first, last + 1).replace(/,\s*([}\]])/g, '$1');
      try { return JSON.parse(body); } catch (e) { /* fallthrough */ }
    }
    try { return JSON.parse(t); } catch (e) {
      const fa = t.indexOf('['), la = t.lastIndexOf(']');
      if (fa >= 0 && la > fa) {
        try { return { videos: JSON.parse(t.slice(fa, la + 1).replace(/,\s*([}\]])/g, '$1')) }; } catch (e2) {}
      }
    }
    throw new BrainError('Die KI-Antwort war kein gültiges JSON. Bitte nochmal versuchen.');
  }

  function toArray(v) {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') return v.split(/[\s,]+/).filter(Boolean);
    return [];
  }

  function normalizeStory(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    let rule = String(raw.rule || raw.kicker || '').trim();
    if (!rule) return null;
    if (!/^in this town/i.test(rule)) rule = 'In this town, ' + rule.replace(/^[,.\s]+/, '');
    if (!/[.!?]$/.test(rule)) rule += '.';
    let scenesRaw = raw.scenes || raw.scene || [];
    if (!Array.isArray(scenesRaw)) scenesRaw = [];
    const scenes = scenesRaw.slice(0, 8).map((sc, i) => {
      if (typeof sc === 'string') sc = { text: sc };
      sc = sc && typeof sc === 'object' ? sc : {};
      const text = String(sc.text || sc.caption || sc.line || '').trim() || ('Scene ' + (i + 1));
      const prompt = String(sc.prompt || sc.imagePrompt || sc.image || '').trim() || (text + ', blocky roblox style 3D game scene');
      const spec = window.InThisTownScenes.normalizeSpec({ place: sc.place, time: sc.time, prop: sc.prop, chars: sc.chars, pose: sc.pose }, text, prompt);
      return { text, prompt, spec };
    });
    if (scenes.length < 6) return null;
    const title = String(raw.title || rule).trim().slice(0, 90);
    let desc = String(raw.description || raw.desc || '').trim();
    if (!desc) desc = 'Another strange rule in this town. Would you survive here? Follow for part 2!';
    let tags = toArray(raw.hashtags || raw.tags).map(t => { t = String(t).trim(); return t && t[0] !== '#' ? '#' + t : t; }).filter(Boolean);
    const common = ['#inittown', '#roblox', '#storytime', '#shorts', '#fyp', '#viral', '#aivideo', '#trending'];
    for (const c of common) { if (tags.length >= 10) break; if (!tags.includes(c)) tags.push(c); }
    tags = Array.from(new Set(tags)).slice(0, 12);
    return { id: 'ai:' + idx + ':' + Date.now(), rule, title, description: desc, hashtags: tags, scenes, source: 'ai' };
  }

  function normalizeResult(parsed) {
    let list = parsed;
    if (!Array.isArray(list)) list = parsed.videos || parsed.stories || parsed.results || null;
    if (!Array.isArray(list)) list = parsed && typeof parsed === 'object' && parsed.rule ? [parsed] : [];
    const stories = [];
    for (let i = 0; i < list.length && stories.length < 3; i++) {
      const st = normalizeStory(list[i], i);
      if (st) stories.push(st);
    }
    return stories;
  }

  async function fetchWithTimeout(url, opts, ms = 60000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, Object.assign({}, opts, { signal: ctrl.signal }));
    } finally { clearTimeout(t); }
  }

  function errorDetail(bodyText) {
    try {
      const j = JSON.parse(bodyText);
      return String((j.error && (j.error.message || j.error.status)) || j.message || '').slice(0, 200);
    } catch (e) { return String(bodyText || '').slice(0, 140); }
  }

  // ---------- generic OpenAI-compatible chat call (OpenRouter, Groq, …) ----------
  async function openAICompatible(o) {
    // o: { name, url, key, model, headers, onStatus }
    o.onStatus && o.onStatus('Frage ' + o.name + ' (' + o.model + ') nach 3 Ideen…');
    let res;
    try {
      res = await fetchWithTimeout(o.url, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + o.key }, o.headers || {}),
        body: JSON.stringify({
          model: o.model,
          temperature: 1.1,
          max_tokens: 4096,
          messages: [
            { role: 'system', content: 'You write viral short-form stories. Reply with valid JSON only.' },
            { role: 'user', content: SCHEMA_PROMPT }
          ]
        })
      }, 90000);
    } catch (e) {
      throw new BrainError(e.name === 'AbortError' ? o.name + ' hat zu lange gebraucht (Zeitüberschreitung).' : 'Keine Verbindung zu ' + o.name + ' (Internet prüfen).');
    }
    const txt = await res.text();
    if (!res.ok) {
      const detail = errorDetail(txt);
      let msg;
      if (res.status === 401 || res.status === 403) {
        msg = o.name + ': Key ungültig oder abgelehnt. Prüfe den Key („Key testen“) und speichere ihn neu.';
      } else if (res.status === 429) {
        msg = o.name + ': Gratis-Limit erreicht (zu viele Anfragen). Warte kurz – oder die eingebauten Ideen springen ein.';
      } else if (res.status === 404) {
        msg = o.name + ': Modell „' + o.model + '“ ist nicht verfügbar. Bitte anderes freies Modell wählen.';
      } else if (res.status === 400) {
        msg = o.name + ': Anfrage abgelehnt' + (detail ? ' (' + detail + ')' : '') + '.';
      } else {
        msg = o.name + ': Anfrage fehlgeschlagen (' + res.status + (detail ? ': ' + detail : '') + ').';
      }
      throw new BrainError(msg, res.status);
    }
    let j; try { j = JSON.parse(txt); } catch (e) { throw new BrainError('Unerwartete Antwort von ' + o.name + '.'); }
    const out = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '';
    const stories = normalizeResult(extractJson(out));
    if (!stories.length) throw new BrainError(o.name + ' hat keine brauchbaren Szenen geliefert.');
    return stories;
  }

  // ---------- OpenRouter ----------
  async function openRouter(key, model, onStatus) {
    const m = model || FREE_ROUTER;
    if (m !== FREE_ROUTER && !/:free$/.test(m)) throw new BrainError('Bitte nur freie OpenRouter-Modelle wählen (Namen enden auf „:free“) oder den Router openrouter/free.');
    try {
      const stories = await openAICompatible({
        name: 'OpenRouter', url: 'https://openrouter.ai/api/v1/chat/completions', key, model: m,
        headers: { 'HTTP-Referer': 'https://sheron-sudo.github.io/', 'X-Title': 'In this town Video Studio' },
        onStatus
      });
      return { stories, model: m };
    } catch (e) {
      // if a specific free model is temporarily down, retry once with the free router
      if (m !== FREE_ROUTER && e.status && e.status !== 401 && e.status !== 403 && e.status !== 429) {
        onStatus && onStatus('OpenRouter-Modell klappte nicht – versuche den Router openrouter/free…');
        const stories = await openAICompatible({
          name: 'OpenRouter', url: 'https://openrouter.ai/api/v1/chat/completions', key, model: FREE_ROUTER,
          headers: { 'HTTP-Referer': 'https://sheron-sudo.github.io/', 'X-Title': 'In this town Video Studio' },
          onStatus
        });
        return { stories, model: FREE_ROUTER };
      }
      throw e;
    }
  }

  let orModelsCache = null;
  async function openRouterFreeModels(force) {
    if (orModelsCache && !force) return orModelsCache;
    try {
      const res = await fetchWithTimeout('https://openrouter.ai/api/v1/models', {}, 20000);
      if (!res.ok) return orModelsCache || [];
      const j = await res.json();
      const all = Array.isArray(j.data) ? j.data : [];
      const free = all.filter(m => {
        if (!m || !m.id) return false;
        if (m.id === FREE_ROUTER) return true;
        if (!/:free$/.test(m.id)) return false;
        const out = (m.architecture && m.architecture.output_modalities) || ['text'];
        return out.indexOf('text') >= 0;
      }).map(m => ({ id: m.id, name: m.name || m.id }));
      free.sort((a, b) => (a.id === FREE_ROUTER ? -1 : 0) - (b.id === FREE_ROUTER ? -1 : 0) || a.name.localeCompare(b.name));
      orModelsCache = free;
      return free;
    } catch (e) { return orModelsCache || []; }
  }

  async function testOpenRouter(key) {
    if (!key) return { ok: false, message: 'Kein Key zum Testen da – bitte zuerst einfügen.' };
    let res;
    try {
      res = await fetchWithTimeout('https://openrouter.ai/api/v1/auth/key', { headers: { 'Authorization': 'Bearer ' + key } }, 20000);
    } catch (e) {
      return { ok: false, message: 'Keine Verbindung zu OpenRouter – bitte Internet prüfen und nochmal testen.' };
    }
    if (res.ok) {
      let info = '';
      try {
        const j = await res.json();
        const d = j.data || {};
        if (d.label) info = ' (Konto: ' + d.label + ')';
        if (d.is_free_tier === true) info += ' · Gratis-Tarif';
      } catch (e) {}
      return { ok: true, message: 'Key funktioniert ✅ OpenRouter antwortet' + info + '. Freie Modelle sind nutzbar.' };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: 'Key ungültig ❌ OpenRouter lehnt ihn ab. Kopiere den ganzen Key (beginnt mit sk-or-v1-…) und speichere ihn neu.' };
    }
    return { ok: false, message: 'OpenRouter hat mit Fehler ' + res.status + ' geantwortet – bitte später nochmal testen.' };
  }

  // ---------- Groq ----------
  async function groqModels(key) {
    if (!key) return [];
    try {
      const res = await fetchWithTimeout('https://api.groq.com/openai/v1/models', { headers: { 'Authorization': 'Bearer ' + key } }, 20000);
      if (!res.ok) return [];
      const j = await res.json();
      const list = Array.isArray(j.data) ? j.data : [];
      return list.filter(m => m && m.id && !/whisper|tts|guard|embed|playai|moderation|vision-preview/i.test(m.id))
        .map(m => ({ id: m.id, name: m.id }));
    } catch (e) { return []; }
  }
  function pickGroqModel(models) {
    const pref = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen', 'kimi', 'moonshot', 'llama'];
    for (const p of pref) {
      const hit = models.find(m => m.id.toLowerCase().includes(p));
      if (hit) return hit.id;
    }
    return models.length ? models[0].id : '';
  }
  async function groq(key, model, onStatus) {
    let m = model;
    if (!m) {
      onStatus && onStatus('Hole Groq-Modellliste…');
      const models = await groqModels(key);
      m = pickGroqModel(models);
      if (!m) m = 'llama-3.3-70b-versatile';
    }
    try {
      const stories = await openAICompatible({ name: 'Groq', url: 'https://api.groq.com/openai/v1/chat/completions', key, model: m, onStatus });
      return { stories, model: m };
    } catch (e) {
      if (e.status === 404) {
        // model was removed: try another available one
        const models = await groqModels(key);
        const alt = pickGroqModel(models.filter(x => x.id !== m));
        if (alt) {
          const stories = await openAICompatible({ name: 'Groq', url: 'https://api.groq.com/openai/v1/chat/completions', key, model: alt, onStatus });
          return { stories, model: alt };
        }
      }
      throw e;
    }
  }
  async function testGroq(key) {
    if (!key) return { ok: false, message: 'Kein Key zum Testen da – bitte zuerst einfügen.' };
    let res;
    try {
      res = await fetchWithTimeout('https://api.groq.com/openai/v1/models', { headers: { 'Authorization': 'Bearer ' + key } }, 20000);
    } catch (e) {
      return { ok: false, message: 'Keine Verbindung zu Groq – bitte Internet prüfen und nochmal testen.' };
    }
    if (res.ok) {
      let n = 0;
      try { const j = await res.json(); n = Array.isArray(j.data) ? j.data.length : 0; } catch (e) {}
      const models = await groqModels(key);
      return { ok: true, message: 'Key funktioniert ✅ Groq antwortet' + (n ? ' (' + n + ' Modelle verfügbar)' : '') + '.', models };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: 'Key ungültig ❌ Groq lehnt ihn ab. Kopiere den ganzen Key (beginnt mit gsk_…) und speichere ihn neu.' };
    }
    if (res.status === 429) return { ok: false, message: 'Groq-Limit erreicht – bitte kurz warten und nochmal testen.' };
    return { ok: false, message: 'Groq hat mit Fehler ' + res.status + ' geantwortet – bitte später nochmal testen.' };
  }

  // ---------- Pollinations (keyless, slow: 1 request / 45 s) ----------
  async function pollinations(onStatus) {
    const prompt = SCHEMA_PROMPT + '\nKeep each image prompt under 20 words.';
    const url = 'https://text.pollinations.ai/' + encodeURIComponent(prompt);
    for (let attempt = 0; attempt < 2; attempt++) {
      onStatus && onStatus(attempt === 0 ? 'Frage Pollinations (ohne Key, kann bis ~45 s dauern)…' : 'Pollinations-Limit erreicht – warte kurz…');
      let res;
      try { res = await fetchWithTimeout(url, { cache: 'no-store' }, 100000); }
      catch (e) { throw new BrainError('Pollinations hat nicht geantwortet (Zeitüberschreitung).'); }
      if (res.ok) {
        const out = await res.text();
        const stories = normalizeResult(extractJson(out));
        if (stories.length) return { stories };
        throw new BrainError('Pollinations hat keine brauchbaren Szenen geliefert.');
      }
      const txt = await res.text().catch(() => '');
      if (res.status === 402 || res.status === 429) {
        let wait = 35;
        const m = /(\d+)\s*(?:s\b|seconds?|Sekunden)/i.exec(txt);
        if (m) wait = Math.min(50, Number(m[1]) + 2);
        if (attempt === 0) {
          onStatus && onStatus('Pollinations erlaubt nur 1 Anfrage pro 45 s – warte ' + wait + ' s…');
          await new Promise(r => setTimeout(r, wait * 1000));
          continue;
        }
        throw new BrainError('Pollinations-Limit erreicht (kostenlos nur 1 Anfrage pro 45 Sekunden). Die eingebauten Ideen springen ein.', 429);
      }
      throw new BrainError('Pollinations-Anfrage fehlgeschlagen (' + res.status + ').');
    }
    throw new BrainError('Pollinations-Anfrage fehlgeschlagen.');
  }

  /**
   * @param {{provider:string, openrouterKey?:string, groqKey?:string, orModel?:string, groqModel?:string, onStatus?:function}} opts
   * @returns {Promise<{stories:Array, provider:string, note:string|null, model?:string}>}
   */
  async function generate(opts) {
    const provider = opts.provider || 'builtin';
    const onStatus = opts.onStatus || function () {};
    if (provider === 'builtin' || provider === 'gemini') {
      return { stories: S.pickThree(), provider: 'builtin', note: null };
    }
    try {
      let out;
      if (provider === 'openrouter') {
        if (!opts.openrouterKey) throw new BrainError('Kein OpenRouter-Key gespeichert. Öffne die Einstellungen und füge deinen Gratis-Key ein (oder wähle „Eingebaut“).');
        out = await openRouter(opts.openrouterKey, opts.orModel || FREE_ROUTER, onStatus);
      } else if (provider === 'groq') {
        if (!opts.groqKey) throw new BrainError('Kein Groq-Key gespeichert. Öffne die Einstellungen und füge deinen Gratis-Key ein (oder wähle „Eingebaut“).');
        out = await groq(opts.groqKey, opts.groqModel || '', onStatus);
      } else if (provider === 'pollinations') {
        out = await pollinations(onStatus);
      } else {
        throw new BrainError('Unbekannter Anbieter.');
      }
      let stories = out.stories.slice(0, 3);
      let note = null;
      if (stories.length < 3) {
        const fill = S.pickThree().filter(b => !stories.some(s => s.rule === b.rule));
        while (stories.length < 3 && fill.length) stories.push(fill.shift());
        note = 'Die KI lieferte nur ' + out.stories.length + ' Geschichte(n) – der Rest kommt aus dem eingebauten Generator.';
      }
      stories.forEach((s, i) => { s.providerLabel = provider; if (!s.variant) s.variant = (Date.now() + i * 31) % 9973; });
      return { stories, provider, note, model: out.model || null };
    } catch (e) {
      const msg = e && e.message ? e.message : 'KI nicht erreichbar.';
      const builtin = S.pickThree();
      return { stories: builtin, provider: 'builtin', note: msg + ' Die eingebauten Ideen werden genutzt.' };
    }
  }

  window.InThisTownBrain = {
    generate, testOpenRouter, testGroq, openRouterFreeModels, groqModels, pickGroqModel, FREE_ROUTER, BrainError
  };
})();
