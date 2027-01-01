'use strict';
const CONFIG = { contactEmail: '' }; // add your address to enable email feedback
const $ = s => document.querySelector(s);
const main = $('#main');
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('eh_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('eh_' + k, JSON.stringify(v)); } catch { alert('This browser could not save your data.'); } }
};
// h() only ever inserts text, so user input cannot inject HTML
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k.startsWith('on') ? el[k] = v : el.setAttribute(k, v);
  el.append(...kids.flat());
  return el;
}
const need = (cond, msg) => { if (!cond) throw new Error(msg); };
const lines = t => t.split('\n').map(s => s.trim()).filter(Boolean);
const num = v => { need(v !== '' && isFinite(v), 'Enter a number.'); return +v; };
const day = v => new Date(v + 'T00:00');
const addMonths = (d, n) => {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
};
const F = (key, label, type = 'text', def = '') => ({ key, label, type, def });

function calc(src) {
  const t = src.toLowerCase().match(/\d*\.?\d+|[a-z]+|\S/g) || [];
  let i = 0;
  const rad = Math.PI / 180;
  const fn = { sin: x => Math.sin(x * rad), cos: x => Math.cos(x * rad), tan: x => Math.tan(x * rad), sqrt: Math.sqrt, log: Math.log10, ln: Math.log };
  const eat = c => t[i] === c && ++i;
  const expr = () => { let v = term(); for (;;) { if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v; } };
  const term = () => { let v = unary(); for (;;) { if (eat('*')) v *= unary(); else if (eat('/')) v /= unary(); else if (eat('%')) v %= unary(); else return v; } };
  const unary = () => eat('-') ? -unary() : power();
  const power = () => { const v = atom(); return eat('^') ? v ** unary() : v; };
  const atom = () => {
    const x = t[i++];
    if (x === '(') { const v = expr(); need(eat(')'), 'Missing ")".'); return v; }
    if (x === 'pi') return Math.PI;
    if (x === 'e') return Math.E;
    if (fn[x]) { need(eat('('), `Use ${x}(…).`); const v = expr(); need(eat(')'), 'Missing ")".'); return fn[x](v); }
    need(/^[\d.]+$/.test(x) && isFinite(x), 'Check the expression.');
    return +x;
  };
  const v = expr();
  need(i === t.length && isFinite(v), 'That cannot be calculated.');
  return +v.toPrecision(12);
}
const UNITS = { 'm': ['length', 1], 'km': ['length', 1000], 'ft': ['length', .3048], 'mi': ['length', 1609.344], 'kg': ['mass', 1], 'g': ['mass', .001], 'lb': ['mass', .45359237], 'L': ['volume', 1], 'mL': ['volume', .001] };

const tools = [];
const add = (hub, id, name, desc, fields, run, button = 'Show result') => tools.push({ hub, id, name, desc, fields, run, button });
const list = (hub, id, name, desc, hint) => tools.push({ hub, id, name, desc, hint, list: true });
const info = (hub, id, name, desc, body, links = []) => tools.push({ hub, id, name, desc, body, links, info: true });

add('Student', 'units', 'Unit converter', 'Length, mass and volume', [F('v', 'Value', 'number'), F('a', 'From', Object.keys(UNITS)), F('b', 'To', Object.keys(UNITS))], v => {
  const a = UNITS[v.a], b = UNITS[v.b];
  need(a[0] === b[0], 'Choose units of the same kind.');
  return `${+(num(v.v) * a[1] / b[1]).toPrecision(10)} ${v.b}`;
});
add('Student', 'quiz', 'Quiz generator', 'Turn your notes into a quiz', [F('t', 'One "term: definition" per line (3 or more)', 'textarea')], v => {
  const q = lines(v.t).map(l => l.split(':')).filter(p => p.length > 1).map(([a, ...b]) => [a.trim(), b.join(':').trim()]);
  need(q.length >= 3, 'Add at least 3 lines with a colon.');
  return h('div', {}, q.sort(() => Math.random() - .5).map(([term, def]) => {
    const msg = h('p', { role: 'status' });
    return h('div', { class: 'panel' }, h('p', {}, def), h('div', { class: 'row' }, q.map(x => x[0]).sort().map(o =>
      h('button', { type: 'button', onclick: () => msg.textContent = o === term ? 'Correct' : 'Not quite. Try again.' }, o))), msg);
  }));
}, 'Make quiz');
list('Student', 'notes', 'Notes organizer', 'Save notes by subject', 'Subject: your note');
list('Student', 'timetable', 'Timetable', 'Plan your study week', 'Monday 17:00, Maths');
info('Student', 'guides', 'Subject guides', 'How to study common subjects', 'Maths: solve problems without looking at the answer, then check.\nScience: explain each process in your own words and draw it.\nLanguages: recall words daily and speak aloud.\nHistory: build timelines and link causes to effects.');

add('Career', 'resume', 'Resume builder', 'Make a plain, readable resume', [F('n', 'Full name'), F('c', 'Email and phone'), F('s', 'Summary', 'textarea'), F('x', 'Experience', 'textarea'), F('e', 'Education', 'textarea'), F('k', 'Skills')], v =>
  `${v.n}\n${v.c}\n\nSUMMARY\n${v.s}\n\nEXPERIENCE\n${v.x}\n\nEDUCATION\n${v.e}\n\nSKILLS\n${v.k}`, 'Build resume');
info('Career', 'interview', 'Interview preparation', 'Questions and a method', 'Practise: Tell me about yourself. Why this role? Describe a problem you solved. What are you learning now?\nFor examples, cover the situation, your task, your action and the result.');
info('Career', 'roadmap', 'Career guidance and skill roadmap', 'Steps toward a role', '1. Read several job adverts and list repeated skills.\n2. Pick the biggest gap.\n3. Learn it and build a small project.\n4. Ask someone in the field for feedback.\n5. Update your resume and apply.');
info('Career', 'jobs', 'Job resources', 'Government job portals', 'Official portals. Never pay anyone to receive a job offer.', [['National Career Service (India)', 'https://www.ncs.gov.in'], ['USAJOBS (US federal)', 'https://www.usajobs.gov'], ['Find a job (UK)', 'https://www.gov.uk/find-a-job'], ['Job Bank (Canada)', 'https://www.jobbank.gc.ca']]);

add('Daily', 'calc', 'Scientific calculator', 'Arithmetic, powers, trig (degrees), logs', [F('x', 'Expression, e.g. 2*(3+4) or sqrt(16)')], v => String(calc(v.x)), 'Calculate');
add('Daily', 'age', 'Age calculator', 'Years, months and days', [F('d', 'Date of birth', 'date')], v => {
  const a = day(v.d), now = new Date(); now.setHours(0, 0, 0, 0);
  need(a <= now, 'Choose a past date.');
  let m = (now.getFullYear() - a.getFullYear()) * 12 + now.getMonth() - a.getMonth();
  if (addMonths(a, m) > now) m--;
  return `${Math.floor(m / 12)} years, ${m % 12} months, ${Math.round((now - addMonths(a, m)) / 864e5)} days`;
});
add('Daily', 'dates', 'Date calculator', 'Days between two dates', [F('a', 'Start', 'date'), F('b', 'End', 'date')], v => `${Math.round((day(v.b) - day(v.a)) / 864e5)} days`);
add('Daily', 'text', 'Text tools', 'Count words or change case', [F('t', 'Text', 'textarea'), F('m', 'Action', ['Count', 'UPPERCASE', 'lowercase', 'Remove extra spaces'])], v =>
  v.m === 'Count' ? `${v.t.trim().split(/\s+/).length} words, ${v.t.length} characters` : v.m === 'UPPERCASE' ? v.t.toUpperCase() : v.m === 'lowercase' ? v.t.toLowerCase() : v.t.trim().replace(/[ \t]+/g, ' '));
const script = src => new Promise((ok, no) => {
  const s = h('script', { src }); s.onload = ok; s.onerror = () => { s.remove(); no(new Error('Could not load the library. Check your connection.')); };
  document.head.append(s);
});
add('Daily', 'qr', 'QR generator', 'Make a QR code from a link or text', [F('t', 'Link or text')], async v => {
  need(v.t.length <= 500, 'Keep it under 500 characters.');
  if (!window.QRCode) await script('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js');
  const box = h('div', { style: 'background:#fff;padding:16px;width:max-content' });
  new QRCode(box, { text: v.t, width: 220, height: 220 });
  return box;
}, 'Make QR code');
add('Daily', 'pdf', 'Merge PDFs', 'Combine files on your device', [F('f', 'Choose 2 or more PDFs', 'file')], async v => {
  need(v.f.length >= 2, 'Choose at least 2 PDFs.');
  need([...v.f].reduce((s, f) => s + f.size, 0) < 50e6, 'Keep the total under 50 MB.');
  if (!window.PDFLib) await script('https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js');
  const out = await PDFLib.PDFDocument.create();
  for (const f of v.f) {
    const doc = await PDFLib.PDFDocument.load(await f.arrayBuffer());
    (await out.copyPages(doc, doc.getPageIndices())).forEach(p => out.addPage(p));
  }
  return h('a', { href: URL.createObjectURL(new Blob([await out.save()], { type: 'application/pdf' })), download: 'merged.pdf' }, 'Download merged.pdf');
}, 'Merge files');

info('Knowledge', 'safety', 'Digital safety', 'Protect your accounts', 'Use a unique password for each account, with a password manager.\nTurn on two-step verification.\nNever share one-time codes.\nCheck the web address before signing in.', [['Report cybercrime (India)', 'https://cybercrime.gov.in']]);
info('Knowledge', 'science', 'Science and technology', 'Short explainers', 'The scientific method: ask, predict, test, and revise.\nThe internet: data travels in packets across connected networks.\nEncryption: data is scrambled so only holders of the right key can read it.\nGeneral knowledge tip: confirm claims with two independent, reliable sources.');

add('AI', 'summary', 'Summarizer (on-device, not AI)', 'Picks key sentences from your text', [F('t', 'Text', 'textarea')], v => {
  const s = v.t.match(/[^.!?]+[.!?]*/g);
  const words = x => x.toLowerCase().match(/\p{L}{4,}/gu) || [];
  const freq = {}; words(v.t).forEach(w => freq[w] = (freq[w] || 0) + 1);
  const score = x => words(x).reduce((a, w) => a + freq[w], 0) / (words(x).length || 1);
  const top = [...s].sort((a, b) => score(b) - score(a)).slice(0, 3);
  return s.filter(x => top.includes(x)).join(' ').trim();
}, 'Summarize');
add('AI', 'prompt', 'AI prompt builder', 'Study, writing, translation, ideas. Live AI needs an API key and backend.', [F('m', 'Help with', ['Study', 'Writing', 'Translation', 'Brainstorming']), F('t', 'Your topic or text (name the target language for translation)', 'textarea')], v =>
  ({ Study: 'Explain step by step, then quiz me on:', Writing: 'Improve clarity and keep my voice:', Translation: 'Translate accurately and note any ambiguity:', Brainstorming: 'Give ten varied ideas for:' })[v.m] + '\n\n' + v.t, 'Build prompt');

add('Family', 'budget', 'Budget planner', 'Income minus expenses', [F('i', 'Income', 'number'), F('x', 'Expenses, one "name, amount" per line', 'textarea')], v => {
  const total = lines(v.x).reduce((s, l) => s + num(l.split(',').pop().trim()), 0);
  return `Expenses: ${total.toFixed(2)}\nLeft over: ${(num(v.i) - total).toFixed(2)}`;
});
list('Family', 'household', 'Household planner and checklists', 'Tick off chores and shopping', 'Buy rice');
list('Family', 'reminders', 'Reminders list', 'A saved list; it does not send alerts', '5 June: pay water bill');

add('Creator', 'caption', 'Bio and caption templates', 'Drafts from your own details', [F('n', 'Name or brand'), F('w', 'What you do'), F('a', 'Audience')], v =>
  `${v.n} | ${v.w} for ${v.a}\n\nHi, I'm ${v.n}. I share ${v.w} for ${v.a}.\n\nNew from ${v.n}: ${v.w}, made for ${v.a}. What would you like to see next?`);
list('Creator', 'content', 'Content planner', 'Track post ideas', 'Friday: behind-the-scenes photo');
add('Creator', 'palette', 'Color palette', 'Tints and shades of one color', [F('c', 'Base color', 'color', '#2f7bff')], v => h('div', { class: 'row' }, [-.5, -.25, 0, .25, .5].map(k => {
  const hex = '#' + [1, 3, 5].map(i => { const n = parseInt(v.c.slice(i, i + 2), 16); return Math.round(n + (k < 0 ? n : 255 - n) * k).toString(16).padStart(2, '0'); }).join('');
  return h('div', { class: 'swatch', style: `background:${hex}` }, h('button', { type: 'button', onclick: e => copy(hex, e.target) }, hex));
})), 'Make palette');
add('Creator', 'size', 'Image size calculator', 'Resize while keeping proportions', [F('w', 'Width', 'number'), F('h', 'Height', 'number'), F('n', 'New width', 'number')], v => {
  need(num(v.w) > 0 && num(v.h) > 0 && num(v.n) > 0, 'Use values above zero.');
  return `${v.n} × ${Math.round(v.n * v.h / v.w)} px`;
});

list('Community', 'board', 'Discussion board (private demo)', 'Posts stay on this device. Public posting needs a moderated backend.', 'Name: your question or answer');
info('Government', 'gov', 'Official public services', 'Portals and eligibility basics', 'Eligibility often depends on age, residence, income and documents. Rules change, so confirm them on the official page. This site is not a government service.', [['India', 'https://www.india.gov.in'], ['United States', 'https://www.usa.gov'], ['United Kingdom', 'https://www.gov.uk'], ['Canada', 'https://www.canada.ca'], ['European Union', 'https://european-union.europa.eu']]);

const PAGES = {
  about: 'EVERYONE HUB is a free set of everyday tools that run in your browser.',
  privacy: 'There are no accounts, ads or analytics. What you save stays in this browser; clear it from the dashboard. Google Fonts, cdnjs (QR and PDF tools) and your host receive ordinary requests such as your IP address.',
  terms: 'Tools are provided as is, without warranty. Check important results. This is general information, not legal, financial or career advice.'
};
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch { btn.textContent = 'Copy failed: select the text'; }
}
const card = t => h('a', { class: 'card', href: '#/tool/' + t.id },
  h('div', { class: 'card-top' }, h('span', { class: 'card-hub' }, t.hub), h('span', { class: 'card-arrow', 'aria-hidden': 'true' }, '↗')),
  h('h3', {}, t.name),
  h('p', {}, t.desc));
const grid = (items, empty) => items.length ? h('div', { class: 'grid' }, items.map(card)) : h('p', {}, empty);
const byIds = ids => ids.map(id => tools.find(t => t.id === id)).filter(Boolean);

function home() {
  const results = h('div', { 'aria-live': 'polite' });
  const show = q => results.replaceChildren(grid(tools.filter(t => `${t.name} ${t.desc} ${t.hub}`.toLowerCase().includes(q.toLowerCase().trim())), 'No tools match. Try "date" or "resume".'));
  show('');
  const hero = h('section', { class: 'hero' },
    h('div', { class: 'hero-copy' },
      h('p', { class: 'eyebrow' }, 'Everyday tools, thoughtfully organized'),
      h('h1', {}, 'One place for the things you do every day.'),
      h('p', { class: 'hero-subtitle' }, 'Study, plan, create, calculate and get things done—without downloads or sign-ups.')),
    h('div', { class: 'hero-art', 'aria-hidden': 'true' },
      h('span', { class: 'orb orb-one' }),
      h('span', { class: 'orb orb-two' }),
      h('div', { class: 'hero-stat' }, h('strong', {}, String(tools.length)), h('span', {}, 'free tools'))));
  const searchWrap = h('div', { class: 'search-wrap' },
    h('span', { class: 'search-icon', 'aria-hidden': 'true' }, '⌕'),
    h('input', { class: 'search', type: 'search', placeholder: 'Search tools, topics or categories', 'aria-label': 'Search all tools', oninput: e => show(e.target.value) }));
  const spaces = [
    ['Student', '✎', 'For students', 'Study smarter', 'Study aids, notes and tools to help make learning a little easier.'],
    ['Family', '⌂', 'For families', 'Make home life easier', 'Keep household plans, budgets and everyday reminders together.'],
    ['Career', '↗', 'For your career', 'Take your next step', 'Build a resume, practise interviews and explore career resources.'],
    ['Creator', '✳', 'For creators', 'Bring ideas to life', 'Plan content, shape a color palette and create with confidence.']
  ];
  const audienceCards = h('div', { class: 'audience-grid' }, spaces.map(([hub, icon, label, title, desc]) => {
    const count = tools.filter(t => t.hub === hub).length;
    return h('a', { class: 'audience-card', href: '#/hub/' + hub },
      h('div', { class: 'audience-card-top' },
        h('span', { class: 'audience-icon', 'aria-hidden': 'true' }, icon),
        h('span', { class: 'audience-arrow', 'aria-hidden': 'true' }, '↗')),
      h('span', { class: 'audience-label' }, label),
      h('h3', {}, title),
      h('p', {}, desc),
      h('span', { class: 'audience-count' }, `${count} tools to explore`));
  }));
  const otherHubs = HUBS.filter(name => !spaces.some(([hub]) => hub === name));
  const moreSpaces = h('div', { class: 'more-spaces' },
    h('span', { class: 'more-spaces-label' }, 'Also explore'),
    h('div', { class: 'hub-pills', 'aria-label': 'More categories' },
      ...otherHubs.map(name => h('a', { href: '#/hub/' + name }, name))));
  main.append(hero, searchWrap,
    h('section', { class: 'audience-section', 'aria-labelledby': 'audience-title' },
      h('div', { class: 'section-heading audience-heading' },
        h('div', {}, h('p', { class: 'section-kicker' }, 'Made for your day'), h('h2', { id: 'audience-title' }, 'Where would you like to start?')),
        h('span', { class: 'tool-count' }, 'Choose your space')),
      audienceCards),
    moreSpaces,
    h('div', { class: 'section-heading' }, h('div', {}, h('p', { class: 'section-kicker' }, 'Start here'), h('h2', {}, 'Popular tools')), h('span', { class: 'tool-count' }, '4 handpicked')),
    grid(byIds(['calc', 'resume', 'quiz', 'budget'])),
    h('div', { class: 'section-heading all-heading' }, h('div', {}, h('p', { class: 'section-kicker' }, 'Explore the hub'), h('h2', {}, 'All tools')), h('span', { class: 'tool-count' }, String(tools.length) + ' tools')),
    results);
}
function dashboard() {
  const name = h('input', { value: store.get('name', ''), maxlength: 40 });
  main.append(h('h1', {}, store.get('name', '') ? `Welcome, ${store.get('name', '')}` : 'Your dashboard'),
    h('h2', {}, 'Favorites'), grid(byIds(store.get('fav', [])), 'Open a tool and choose "Add to favorites".'),
    h('h2', {}, 'Recent'), grid(byIds(store.get('recent', [])), 'Tools you open appear here.'),
    h('div', { class: 'panel' }, h('label', {}, 'Display name', name),
      h('div', { class: 'row' }, h('button', { onclick: () => { store.set('name', name.value.trim()); route(); } }, 'Save name'),
        h('button', { onclick: () => { if (confirm('Delete everything saved on this device?')) { Object.keys(localStorage).filter(k => k.startsWith('eh_')).forEach(k => localStorage.removeItem(k)); location.reload(); } } }, 'Delete my data'))));
}
function listTool(t) {
  const board = t.id === 'board';
  const input = h('input', { maxlength: 300, placeholder: t.hint, 'aria-label': 'New entry', required: '' });
  const ul = h('div', {});
  let last = 0;
  const msg = h('p', { class: 'error', role: 'alert' });
  const save = items => { store.set(t.id, items); draw(); };
  function draw() {
    const blocked = store.get('blocked', []);
    const items = store.get(t.id, []);
    const shown = items.map((x, i) => [x, i]).filter(([x]) => !board || (!x.hidden && !blocked.includes(x.text.split(':')[0])));
    ul.replaceChildren(...shown.map(([x, i]) => h('div', { class: 'panel row' },
      h('span', { style: x.done ? 'text-decoration:line-through;flex:1' : 'flex:1' }, x.text),
      board ? [h('button', { onclick: () => { items[i].hidden = true; save(items); } }, 'Report and hide'),
        h('button', { onclick: () => { store.set('blocked', [...blocked, x.text.split(':')[0]]); draw(); } }, 'Block author')]
        : h('button', { onclick: () => { items[i].done = !x.done; save(items); } }, x.done ? 'Undo' : 'Done'),
      h('button', { onclick: () => { items.splice(i, 1); save(items); } }, 'Delete'))));
    if (!shown.length) ul.append(h('p', {}, 'Nothing to show yet. Add your first entry above.'));
    if (board && blocked.length) ul.append(h('button', { onclick: () => { store.set('blocked', []); draw(); } }, 'Unblock all'));
  }
  main.append(h('form', { class: 'panel', onsubmit: e => {
    e.preventDefault();
    const text = input.value.trim();
    msg.textContent = !text ? 'Write something first.' : board && Date.now() - last < 5000 ? 'Wait a few seconds before posting again.' : '';
    if (msg.textContent) return;
    last = Date.now(); input.value = '';
    save([...store.get(t.id, []), { text }]);
  } }, input, h('button', { class: 'primary' }, 'Add'), msg), ul);
  draw();
}
function formTool(t) {
  const inputs = {};
  const out = h('div', { class: 'out', 'aria-live': 'polite' });
  const btn = h('button', { class: 'primary' }, t.button);
  const fields = t.fields.map(f => {
    let el;
    if (Array.isArray(f.type)) el = h('select', {}, f.type.map(o => h('option', {}, o)));
    else if (f.type === 'textarea') el = h('textarea', { maxlength: 20000 });
    else el = h('input', { type: f.type });
    if (f.def) el.value = f.def;
    if (f.type === 'file') { el.accept = 'application/pdf'; el.multiple = true; }
    if (f.type === 'number') el.step = 'any';
    el.required = true;
    inputs[f.key] = el;
    return h('label', {}, f.label, el);
  });
  main.append(h('form', { class: 'panel', onsubmit: async e => {
    e.preventDefault();
    const v = Object.fromEntries(Object.entries(inputs).map(([k, el]) => [k, el.type === 'file' ? el.files : el.value.trim()]));
    btn.disabled = true; out.textContent = 'Working…';
    try {
      need(Object.values(v).every(x => x.length), 'Fill in every field.');
      const r = await t.run(v);
      out.replaceChildren(r);
      if (typeof r === 'string') out.append(h('div', { class: 'row' },
        h('button', { type: 'button', onclick: ev => copy(r, ev.target) }, 'Copy'),
        h('a', { download: t.id + '.txt', href: URL.createObjectURL(new Blob([r])) }, 'Download')));
    } catch (err) { out.replaceChildren(h('p', { class: 'error' }, err.message)); }
    btn.disabled = false;
  } }, fields, btn, out));
}
function toolPage(t) {
  store.set('recent', [t.id, ...store.get('recent', []).filter(x => x !== t.id)].slice(0, 6));
  const isFav = () => store.get('fav', []).includes(t.id);
  const label = () => isFav() ? 'Remove from favorites' : 'Add to favorites';
  main.append(h('h1', {}, t.name), h('p', {}, t.desc), h('p', {}, h('button', { onclick: e => {
    store.set('fav', isFav() ? store.get('fav', []).filter(x => x !== t.id) : [...store.get('fav', []), t.id]);
    e.target.textContent = label();
  } }, label())));
  if (t.list) listTool(t);
  else if (t.info) main.append(h('div', { class: 'panel' }, h('p', { class: 'out' }, t.body), t.links.map(([n, url]) => h('p', {}, h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, n)))));
  else formTool(t);
}
function contact() {
  const text = h('textarea', { maxlength: 2000, required: '', minlength: 10 });
  const status = h('p', { role: 'status' });
  main.append(h('h1', {}, 'Contact and feedback'), h('form', { class: 'panel', onsubmit: e => {
    e.preventDefault();
    if (CONFIG.contactEmail) { location.href = `mailto:${CONFIG.contactEmail}?subject=EVERYONE%20HUB%20feedback&body=${encodeURIComponent(text.value)}`; status.textContent = 'Opening your email app.'; }
    else { copy(text.value, status); status.textContent = 'No contact address is set up yet, so nothing was sent.'; }
  } }, h('label', {}, 'Your message', text), h('button', { class: 'primary' }, CONFIG.contactEmail ? 'Open email' : 'Copy message'), status));
}
const HUBS = [...new Set(tools.map(t => t.hub))];
$('#nav').append(h('a', { href: '#/' }, 'Home'), ...HUBS.map(n => h('a', { href: '#/hub/' + n }, n)), h('a', { href: '#/dashboard' }, 'Dashboard'));
function route() {
  const [, page = '', id = ''] = location.hash.split('/');
  main.replaceChildren();
  const t = tools.find(x => x.id === id);
  if (!page) home();
  else if (page === 'dashboard') dashboard();
  else if (page === 'hub' && HUBS.includes(id)) main.append(h('h1', {}, id + ' Hub'), grid(tools.filter(x => x.hub === id)));
  else if (page === 'tool' && t) toolPage(t);
  else if (id === 'contact') contact();
  else if (page === 'page' && Object.hasOwn(PAGES, id)) main.append(h('h1', {}, id[0].toUpperCase() + id.slice(1)), h('p', { class: 'panel' }, PAGES[id]));
  else main.append(h('h1', {}, 'Page not found'), h('a', { href: '#/' }, 'Go to home'));
  $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false');
  scrollTo(0, 0);
}
function theme(name) {
  document.documentElement.dataset.theme = name;
  $('#theme').textContent = name === 'dark' ? 'Light mode' : 'Dark mode';
}
$('#theme').onclick = () => { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('theme', n); theme(n); };
$('#menu').onclick = e => e.target.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
theme(store.get('theme', 'dark'));
addEventListener('hashchange', route);
route();
