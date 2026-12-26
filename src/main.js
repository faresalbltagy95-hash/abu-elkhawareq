import './styles.css';
import { state, reloadState, cleanupBlobUrls, showToast } from './appState.js';
import { seedInitialDataIfNeeded } from './seed.js';
import { icons } from './icons.js';
import { renderHome } from './views/home.js';
import { renderSubjects, stopActiveRecording } from './views/subjects.js';
import { renderStudy } from './views/study.js';
import { renderVault } from './views/vault.js';
import { renderFocus } from './views/focus.js';
import { openGlobalSearch, openSettingsSheet } from './views/overlays.js';

const NAV_ITEMS = [
  { id: 'home', label: 'الرئيسية', icon: () => icons.home(20) },
  { id: 'subjects', label: 'المواد', icon: () => icons.book(20) },
  { id: 'study', label: 'المذاكرة', icon: () => icons.layers(20) },
  { id: 'vault', label: 'الخزنة', icon: () => icons.shield(20) },
  { id: 'focus', label: 'التركيز', icon: () => icons.timer(20) },
];

function renderHeader() {
  const header = document.getElementById('app-header');
  if (!header) return;
  const offlineChip = !state.isOnline ? `<span class="tag warn" style="font-size:10px;">${icons.wifiOff(11)} أوفلاين</span>` : '';
  header.innerHTML = `
    <div class="header-brand">
      <div class="header-logo">
        <img src="./icons/icon-96.png" alt="شعار أبو الخوارق" />
      </div>
      <div class="header-title-wrap">
        <div class="header-title">أبو الخوارق</div>
        <div class="header-sub">${offlineChip || 'مذاكرة ذكية أوفلاين'}</div>
      </div>
    </div>
    <div class="header-actions">
      <button type="button" class="icon-btn" id="hdr-search-btn" aria-label="بحث فوري">${icons.search(18)}</button>
      <button type="button" class="icon-btn" id="hdr-settings-btn" aria-label="الإعدادات والنسخ الاحتياطي">${icons.settings(18)}</button>
    </div>
  `;
  header.querySelector('#hdr-search-btn')?.addEventListener('click', openGlobalSearch);
  header.querySelector('#hdr-settings-btn')?.addEventListener('click', openSettingsSheet);
}

function renderNav() {
  const nav = document.getElementById('app-nav');
  if (!nav) return;
  const activeMistakes = state.mistakes.filter((m) => m.status === 'active').length;
  nav.innerHTML = NAV_ITEMS.map((item) => {
    const active = state.tab === item.id;
    const hasBadge = item.id === 'vault' && activeMistakes > 0;
    const badge = hasBadge ? `<span class="nav-badge" aria-hidden="true">${activeMistakes}</span>` : '';
    const ariaLbl = hasBadge ? `${item.label} (${activeMistakes} أخطاء نشطة)` : item.label;
    return `
      <button type="button" class="nav-item ${active ? 'active' : ''}" data-nav="${item.id}" aria-label="${ariaLbl}" aria-current="${active ? 'page' : 'false'}">
        ${item.icon()}
        ${badge}
        <span>${item.label}</span>
      </button>
    `;
  }).join('');

  nav.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.nav;
      if (state.tab !== target) stopActiveRecording();
      if (target === 'subjects' && state.tab === 'subjects') {
        state.selectedLessonId = null;
        state.selectedSubjectId = null;
      }
      state.tab = target;
      renderApp();
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });
  });
}

function renderApp() {
  cleanupBlobUrls();
  renderHeader();
  renderNav();

  const main = document.getElementById('app-main');
  if (!main) return;
  main.innerHTML = '';

  switch (state.tab) {
    case 'home':
      renderHome(main);
      break;
    case 'subjects':
      renderSubjects(main);
      break;
    case 'study':
      renderStudy(main);
      break;
    case 'vault':
      renderVault(main);
      break;
    case 'focus':
      renderFocus(main);
      break;
    default:
      renderHome(main);
  }
}

state.renderCallback = renderApp;

async function boot() {
  // PWA install prompt capture
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
  });

  window.addEventListener('online', () => {
    state.isOnline = true;
    renderHeader();
  });
  window.addEventListener('offline', () => {
    state.isOnline = false;
    renderHeader();
    showToast('إنت الآن أوفلاين — كل بياناتك وأدواتك شغالة عادي');
  });

  // Register Service Worker for offline capability
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  try {
    await seedInitialDataIfNeeded();
    await reloadState();
    renderApp();
  } catch (err) {
    console.error('Boot error:', err);
    const main = document.getElementById('app-main');
    if (main) {
      main.innerHTML = `<div class="empty-state"><strong>تعذر فتح قاعدة البيانات المحلية</strong><p>تأكد من أن المتصفح يسمح بالتخزين المحلي (IndexedDB) وحاول إعادة التحميل.</p></div>`;
    }
  }
}

boot();
