(function () {
var B = document.body.dataset, DOC = B.docHash;
var menu = document.getElementById('menu'), openBtn = document.getElementById('menuOpen'), closeBtn = document.getElementById('menuClose');
var home = document.getElementById('homeView'), doc = document.getElementById('docView');
var homeTitle = document.title;
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function isDoc() { return location.hash === DOC; }
function menuOpen() { return !menu.classList.contains('hidden'); }
function setMenu(open, focus) {
menu.classList.toggle('hidden', !open);
openBtn.setAttribute('aria-expanded', String(open));
document.body.style.overflow = open ? 'hidden' : '';
if (focus !== false) { if (open) closeBtn.focus(); else openBtn.focus({ preventScroll: true }); }
}
openBtn.addEventListener('click', function () { setMenu(true); });
closeBtn.addEventListener('click', function () { setMenu(false); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen()) setMenu(false); });
// Sekcie sa prekrývajú len tam, kde sa zmestia do výšky obrazovky
var probe = document.createElement('div');
probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
document.body.appendChild(probe);
function vh() { return probe.offsetHeight || document.documentElement.clientHeight; }
function stick() {
var h = vh();
document.querySelectorAll('.stack').forEach(function (el) {
var fits = el.offsetHeight > 0 && el.offsetHeight <= h + 1;
if (fits !== el.hasAttribute('data-stick')) { if (fits) el.setAttribute('data-stick', ''); else el.removeAttribute('data-stick'); }
});
}
var docBody = document.getElementById('docBody'), docState = 0;
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function renderDoc(arts) {
var frag = document.createDocumentFragment();
arts.forEach(function (a) {
var art = el('article', 'py-6 md:py-8'); art.id = 'clanok-' + a.n;
art.appendChild(el('p', 'text-ink/60 uppercase tracking-[.02em]', B.art + ' ' + a.n));
art.appendChild(el('h2', 'mt-1 text-[17px] md:text-[20px] leading-[1.3] text-ink uppercase', a.t));
var list = el('div', 'mt-5 space-y-3');
a.b.forEach(function (b) {
var row = el('div', (b[2] === 'l' || b[2] === 'd' || b[2] === 'u' ? 'ml-12 ' : '') + 'flex gap-3');
row.appendChild(el('span', 'w-9 shrink-0 text-ink/50', b[0]));
row.appendChild(el('p', '', b[1]));
list.appendChild(row);
});
art.appendChild(list); frag.appendChild(art);
});
docBody.textContent = ''; docBody.appendChild(frag);
}
function loadDoc() {
if (docState) return;
docState = 1;
var inl = document.getElementById('doc-inline');
if (inl) { renderDoc(JSON.parse(inl.textContent)); docState = 2; return; }
var ps = [];
for (var i = 1; i <= +B.docCount; i++) ps.push(fetch(B.docBase + i + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }));
Promise.all(ps).then(function (arts) { renderDoc(arts); docState = 2; }).catch(function () { docState = 0; docBody.textContent = B.docErr; });
}
function route() {
var d = isDoc();
home.hidden = d; doc.hidden = !d;
document.title = d ? B.docTitle : homeTitle;
stick();
if (d) { loadDoc(); window.scrollTo(0, 0); return; }
var id = location.hash.slice(1), el = id && id !== 'top' ? document.getElementById(id) : null;
if (el) requestAnimationFrame(function () { el.scrollIntoView(); });
}
window.addEventListener('hashchange', route);
document.querySelectorAll('a[href^="#"]').forEach(function (a) {
a.addEventListener('click', function (e) {
if (menuOpen()) setMenu(false, false);
var href = a.getAttribute('href');
if (a.hasAttribute('data-scrolltop')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); return; }
if (href === DOC || isDoc()) return;
var el = document.getElementById(href.slice(1));
if (!el) return;
e.preventDefault();
if (href === '#top') window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
});
});
window.addEventListener('resize', stick);
window.addEventListener('load', stick);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(stick);
document.getElementById('yr').textContent = new Date().getFullYear();
route();
})();
