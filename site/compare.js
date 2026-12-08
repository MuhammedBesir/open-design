import { showcaseHtml } from './showcase.js';

const DEFAULT = 'estu-yemekhane,airbnb,notion,linear-app';
const MAX = 6;

let styles = [];
const selected = new Set();

const listEl = document.getElementById('list');
const searchEl = document.getElementById('search');
const phonesEl = document.getElementById('phones');
const countEl = document.getElementById('count');
const resetEl = document.getElementById('reset');

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function updateUrl() {
  const s = [...selected].join(',');
  const url = s ? '?s=' + encodeURIComponent(s) : location.pathname;
  history.replaceState(null, '', url);
}

function drawList(filter = '') {
  const f = filter.trim().toLocaleLowerCase('en');
  const matches = styles.filter(s => !f || (s.name + ' ' + (s.owner || '')).toLocaleLowerCase('en').indexOf(f) !== -1);
  listEl.innerHTML = matches.length
    ? matches.map(s => `<label><input type="checkbox" value="${escapeHtml(s.id)}"${selected.has(s.id) ? ' checked' : ''}>
<span>${escapeHtml(s.name)} <small>· ${escapeHtml(s.type === 'original' ? 'Original' : 'Inspired')}</small></span></label>`).join('')
    : '<div class="picker-empty">No matching styles.</div>';
}

function drawPhones() {
  const picked = styles.filter(s => selected.has(s.id));
  phonesEl.innerHTML = picked.length
    ? picked.map(s => `<div class="phone-card">
<div class="frame-wrap">${showcaseHtml(s.theme, { device: 'mobile', size: 356 })}</div>
<div class="phone-foot">
<a class="phone-name" href="../style/${escapeHtml(s.id)}/">${escapeHtml(s.name)}</a>
<div class="phone-meta"><span class="badge ${s.type === 'original' ? 'original' : 'inspired'}">${s.type === 'original' ? 'Original' : 'Inspired'}</span><button type="button" class="phone-remove" data-remove="${escapeHtml(s.id)}" title="Remove from comparison" aria-label="Remove ${escapeHtml(s.name)}">×</button></div>
</div></div>`).join('')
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
  const first = (s || DEFAULT).split(',').map(x => x.trim()).filter(Boolean);
  for (const k of first) {
    if (selected.size < MAX && styles.some(x => x.id === k)) selected.add(k);
  }
  drawList();
  drawPhones();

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

start().catch(() => {
  phonesEl.innerHTML = '<div class="empty">Could not load styles.</div>';
});
