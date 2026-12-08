import { showcaseHtml, TEMPLATE_NAMES } from './showcase.js';

const DEFAULT = 'estu-yemekhane,airbnb,notion,linear-app';
const MAX = 6;

let styles = [];
const selected = new Set();
let template = 'landing';
const loadedFonts = {};

const listEl = document.getElementById('list');
const searchEl = document.getElementById('search');
const phonesEl = document.getElementById('phones');
const countEl = document.getElementById('count');
const resetEl = document.getElementById('reset');
const tabsEl = document.getElementById('tpl-tabs');

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function ensureFont(family) {
  family = String(family || '').trim();
  if (!family || loadedFonts[family]) return;
  loadedFonts[family] = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(family) +
    ':wght@300;400;500;600;700;800&display=swap';
  document.head.appendChild(link);
}

function updateUrl() {
  const s = [...selected].join(',');
  const params = new URLSearchParams();
  if (s) params.set('s', s);
  if (template !== 'landing') params.set('t', template);
  const qs = params.toString();
  history.replaceState(null, '', qs ? '?' + qs : location.pathname);
}

function drawList(filter = '') {
  const f = filter.trim().toLocaleLowerCase('en');
  const matches = styles.filter(s => !f || (s.name + ' ' + (s.owner || '') + ' ' + (s.category || '')).toLocaleLowerCase('en').indexOf(f) !== -1);
  listEl.innerHTML = matches.length
    ? matches.map(s => `<label><input type="checkbox" value="${escapeHtml(s.id)}"${selected.has(s.id) ? ' checked' : ''}>
<span>${escapeHtml(s.name)} <small>· ${escapeHtml(s.category || '')}</small></span></label>`).join('')
    : '<div class="picker-empty">No matching styles.</div>';
}

function drawPhones() {
  const picked = styles.filter(s => selected.has(s.id));
  picked.forEach(s => (s.fonts || []).forEach(ensureFont));
  phonesEl.innerHTML = picked.length
    ? picked.map(s => `<figure class="cmp-card">
<div class="cmp-thumb">${showcaseHtml(s.profile, { template, name: s.name, category: s.category })}</div>
<figcaption class="cmp-foot">
<a class="cmp-name" href="../style/${escapeHtml(s.id)}/">${escapeHtml(s.name)}</a>
<span class="cmp-meta"><span class="g-badge ${s.type === 'original' ? 'original' : ''}">${s.type === 'original' ? 'Original' : 'Inspired'}</span><button type="button" class="cmp-remove" data-remove="${escapeHtml(s.id)}" title="Remove from comparison" aria-label="Remove ${escapeHtml(s.name)}">×</button></span>
</figcaption></figure>`).join('')
    : '<div class="empty">Pick styles from the list to compare.</div>';
  countEl.textContent = picked.length + ' / ' + MAX + ' styles selected';
}

function applySelection(id, on) {
  if (on && selected.size >= MAX) return false;
  if (on) selected.add(id); else selected.delete(id);
  return true;
}

function resetToDefault() {
  selected.clear();
  for (const k of DEFAULT.split(',')) {
    if (styles.some(x => x.id === k)) selected.add(k);
  }
}

async function start() {
  const response = await fetch('../data.json');
  styles = await response.json();
  const params = new URLSearchParams(location.search);
  const s = params.get('s');
  const t = params.get('t');
  if (TEMPLATE_NAMES.includes(t)) template = t;
  const first = (s || DEFAULT).split(',').map(x => x.trim()).filter(Boolean);
  for (const k of first) {
    if (selected.size < MAX && styles.some(x => x.id === k)) selected.add(k);
  }
  syncTabs();
  drawList();
  drawPhones();

  if (tabsEl) {
    tabsEl.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-tpl]');
      if (!btn) return;
      template = btn.getAttribute('data-tpl');
      syncTabs();
      drawPhones();
      updateUrl();
    });
  }

  listEl.addEventListener('change', function (e) {
    const box = e.target.closest('input[type=checkbox]');
    if (!box) return;
    if (!applySelection(box.value, box.checked)) {
      box.checked = false;
      return;
    }
    drawPhones();
    updateUrl();
  });

  phonesEl.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-remove]');
    if (!btn) return;
    const id = btn.getAttribute('data-remove');
    applySelection(id, false);
    drawList(searchEl.value);
    drawPhones();
    updateUrl();
  });

  if (resetEl) {
    resetEl.addEventListener('click', function () {
      resetToDefault();
      drawList(searchEl.value);
      drawPhones();
      updateUrl();
    });
  }

  searchEl.addEventListener('input', function () { drawList(searchEl.value); });
}

function syncTabs() {
  if (!tabsEl) return;
  tabsEl.querySelectorAll('[data-tpl]').forEach(function (btn) {
    btn.classList.toggle('on', btn.getAttribute('data-tpl') === template);
  });
}

start().catch(() => {
  phonesEl.innerHTML = '<div class="empty">Could not load styles.</div>';
});
