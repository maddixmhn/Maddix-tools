// The frame around the tools: list, search, favourites, language, theme. One tool is one file in tools/ (default export draws, init starts it).
import { GROUPS, TOOLS } from './catalog.js';
const $ = (s, e = document) => e.querySelector(s), root = document.documentElement, KEY = 'maddixPrefs', BY = new Map(TOOLS.map((t) => [t.id, t]));
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const state = { lang: root.lang === 'fa' ? 'fa' : 'en', theme: root.classList.contains('dark') ? 'dark' : 'light', fav: read().fav || [], last: read().last || [], q: '' };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ lang: state.lang, theme: state.theme, fav: state.fav, last: state.last })); } catch { /* private mode */ } };
const SAY = {
  en: { find: 'Find a tool', settings: 'Key', close: 'Close', send: 'Send', all: 'All tools', fav: 'Kept', last: 'Last used', none: 'No tool with that name.', head: `${TOOLS.length} tools, one page.`, sub: 'Network checks, security labs, crypto and everyday work. Use the security tools only on systems you own or may test.', keep: 'Keep', kept: 'Kept', link: 'Copy link', copied: 'Copied', near: 'In the same group', dark: 'Light', light: 'Dark', lang: 'فارسی', menu: 'Menu', ai: 'Ask AI', wait: 'Loading', bad: 'This tool did not start:', again: 'Try again', lost: 'There is no tool at this address.' },
  fa: { find: 'پیدا کردن ابزار', settings: 'کلید', close: 'بستن', send: 'بفرست', all: 'همهٔ ابزارها', fav: 'نگه‌داشته‌ها', last: 'آخرین‌ها', none: 'ابزاری با این نام نیست.', head: `${TOOLS.length.toLocaleString('fa-IR')} ابزار در یک صفحه.`, sub: 'بررسی شبکه، آزمایشگاه امنیت، رمز و کار روزمره. ابزارهای امنیتی را فقط روی سیستم خودتان یا با اجازه به کار ببرید.', keep: 'نگه دار', kept: 'نگه داشته شد', link: 'کپی لینک', copied: 'کپی شد', near: 'از همین گروه', dark: 'روشن', light: 'تیره', lang: 'English', menu: 'منو', ai: 'پرسش از هوش مصنوعی', wait: 'در حال آوردن', bad: 'این ابزار شروع نشد:', again: 'دوباره', lost: 'ابزاری در این نشانی نیست.' }
};
const t = (k) => SAY[state.lang][k], name = (x) => x[state.lang][0], what = (x) => x[state.lang][1], group = (g) => GROUPS[g][state.lang === 'fa' ? 1 : 0];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const here = () => decodeURIComponent(location.hash.replace(/^#\/?/, ''));
const plain = (s) => s.toLowerCase().replace(/[\s_-]+/g, '');
const found = (q) => { const n = plain(q); return TOOLS.map((x) => { const names = [x.id, x.en[0], x.fa[0]].map(plain); return [names.some((s) => s.startsWith(n)) ? 3 : names.some((s) => s.includes(n)) ? 2 : [x.en[1], x.fa[1], ...GROUPS[x.cat]].some((s) => plain(s).includes(n)) ? 1 : 0, x]; }).filter(([s]) => s).sort((a, b) => b[0] - a[0]).map(([, x]) => x); };

function nav() {
  const box = $('#nav'), at = here(), top = box.scrollTop, line = (x) => { const a = el('a', { href: `#/${x.id}`, textContent: name(x) }); if (x.id === at) a.setAttribute('aria-current', 'page'); return a; }, part = (title, list) => list.length ? [el('h2', { textContent: title }), ...list.map(line)] : [];
  box.replaceChildren(...(state.q ? (found(state.q).length ? found(state.q).map(line) : [el('p', { textContent: t('none') })]) : [...part(t('fav'), state.fav.map((i) => BY.get(i)).filter(Boolean)), ...Object.keys(GROUPS).flatMap((g) => part(group(g), TOOLS.filter((x) => x.cat === g)))])); box.scrollTop = top;
}
const card = (x) => el('a', { className: 'card', href: `#/${x.id}` }, el('b', { textContent: name(x) }), el('span', { textContent: what(x) }));
function home() {
  document.title = 'Maddix Tools'; const main = $('#main'), last = state.last.map((i) => BY.get(i)).filter(Boolean).slice(0, 6), part = (title, list) => el('section', {}, el('h2', { textContent: title }), el('div', { className: 'cards' }, ...list.map(card)));
  main.className = 'home'; main.replaceChildren(el('h1', { textContent: t('head') }), el('p', { className: 'lead', textContent: t('sub') }), ...(last.length ? [part(t('last'), last)] : []), ...Object.keys(GROUPS).map((g) => part(group(g), TOOLS.filter((x) => x.cat === g))));
}
// Many tools draw their own title too. The page has one already.
function twice(x, body) { const h = body.querySelector('h2, h3'); if (!h) return; const bare = (s) => plain(s.replace(/[^\p{L}\p{N}\s]/gu, '')), mine = [x.en[0], x.fa[0]].map(bare), said = bare(h.textContent), top = !body.querySelector(':is(input, select, textarea, button, table, pre) ~ h2, div:has(input, select, textarea, button) ~ div h2'); if (!(mine.some((m) => m && (said.includes(m) || m.includes(said))) || (h.tagName === 'H2' && top))) return; let box = h; while (box.parentElement !== body && !box.parentElement.querySelector('input, select, textarea, button, table, pre, a, [id]') && box.parentElement.textContent.length < 420) box = box.parentElement; box.style.display = 'none'; }
let turn = 0;
async function tool(x) {
  const me = ++turn, main = $('#main'), body = el('div', { id: 'content', className: 'tool-content' }, el('p', { className: 'subtle', textContent: t('wait') })), keep = el('button', { type: 'button' }), link = el('button', { type: 'button', textContent: t('link') }), paint = () => { const on = state.fav.includes(x.id); keep.textContent = on ? t('kept') : t('keep'); keep.setAttribute('aria-pressed', String(on)); };
  keep.onclick = () => { state.fav = state.fav.includes(x.id) ? state.fav.filter((i) => i !== x.id) : [x.id, ...state.fav]; save(); paint(); nav(); };
  link.onclick = async () => { try { await navigator.clipboard.writeText(`https://maddixtools.vercel.app/#/${x.id}`); link.textContent = t('copied'); } catch { link.textContent = `#/${x.id}`; } setTimeout(() => (link.textContent = t('link')), 1500); };
  paint(); document.title = `${name(x)} | Maddix Tools`; const near = TOOLS.filter((y) => y.cat === x.cat && y !== x).slice(0, 6);
  main.className = 'one'; main.replaceChildren(el('div', { className: 'head' }, el('div', {}, el('h1', { textContent: name(x) }), el('p', { textContent: what(x) })), el('div', { className: 'acts' }, keep, link)), body, el('section', { className: 'near' }, el('h2', { textContent: t('near') }), el('div', { className: 'cards' }, ...near.map(card))));
  try { const mod = await import(`./tools/${x.id}.js`), html = await mod.default(state.lang); if (me !== turn) return; body.innerHTML = html || ''; twice(x, body); await mod.init?.(state.lang); }
  catch (e) { if (me !== turn) return; console.error(x.id, e); body.replaceChildren(el('p', { className: 'bad', textContent: `${t('bad')} ${e.message}` }), el('button', { type: 'button', textContent: t('again'), onclick: () => tool(x) })); }
  state.last = [x.id, ...state.last.filter((i) => i !== x.id)].slice(0, 8); save();
}
function show(focus) {
  const id = here(), x = BY.get(id); menu(false); if (x) tool(x); else { turn++; home(); if (id) $('#main').prepend(el('p', { className: 'bad', textContent: t('lost') })); }
  nav(); if (focus) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
}
function menu(open) { root.classList.toggle('menu', open); $('#menu').setAttribute('aria-expanded', String(open)); }
function words() {
  root.lang = state.lang; root.dir = state.lang === 'fa' ? 'rtl' : 'ltr'; root.classList.toggle('dark', state.theme === 'dark'); document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  $('#find').placeholder = t('find'); $('#theme').textContent = t(state.theme); $('#lang').textContent = t('lang'); $('#menu').setAttribute('aria-label', t('menu')); $('#aiFab').textContent = t('ai'); window.MaddixAI?.setLang(state.lang);
}
$('#find').oninput = (e) => { state.q = e.target.value.trim(); nav(); };
$('#find').onkeydown = (e) => { if (e.key === 'Enter') { const x = found(state.q)[0]; if (state.q && x) { e.target.value = state.q = ''; location.hash = `#/${x.id}`; nav(); } } else if (e.key === 'Escape') { e.target.value = state.q = ''; nav(); e.target.blur(); } else if (e.key === 'ArrowDown') { e.preventDefault(); $('#nav a')?.focus(); } };
$('#theme').onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; save(); words(); };
$('#lang').onclick = () => { state.lang = state.lang === 'fa' ? 'en' : 'fa'; save(); words(); show(); };
$('#menu').onclick = () => menu(!root.classList.contains('menu'));
document.addEventListener('keydown', (e) => { const typing = /^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable; if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); menu(true); $('#find').focus(); } else if (e.key === 'Escape' && root.classList.contains('menu')) { menu(false); $('#menu').focus(); } });
document.addEventListener('click', (e) => { if (root.classList.contains('menu') && !e.target.closest('#side, #menu')) menu(false); });
addEventListener('hashchange', () => show(true));
// Copying: some browsers refuse the new way inside another page, so the old way is the second try.
const clip = navigator.clipboard, first = clip?.writeText?.bind(clip), copy = async (s) => { try { if (first) return await first(s); } catch { /* second way below */ } const a = el('textarea', { value: s }); a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) throw new Error('This browser did not allow copying'); };
if (clip) clip.writeText = copy; else Object.defineProperty(navigator, 'clipboard', { value: { writeText: copy }, configurable: true });
window.Maddix = { openTool: (id) => { location.hash = `#/${id}`; }, closeDrawer: () => { location.hash = '#/'; } }; // used by tools that open each other
words(); show(); addEventListener('load', words);
