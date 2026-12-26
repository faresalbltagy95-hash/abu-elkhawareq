import { db } from './db.js';
import { icons } from './icons.js';

export const state = {
  tab: 'home', // 'home' | 'subjects' | 'study' | 'vault' | 'focus'
  studySubTab: 'flashcards', // 'flashcards' | 'quiz'
  focusSubTab: 'pomodoro', // 'pomodoro' | 'plan'
  selectedSubjectId: null,
  selectedLessonId: null,
  vaultFilter: 'active', // 'active' | 'resolved' | 'all'
  vaultSubjectFilter: 'all',
  studySubjectFilter: 'all',

  // Data from IndexedDB
  subjects: [],
  lessons: [],
  sources: [],
  voiceNotes: [],
  flashcards: [],
  questions: [],
  mistakes: [],
  examHistory: [],
  studySessions: [],
  studyPlan: [],
  settings: {
    dailyGoalMins: 60,
    pomodoroMins: 25,
    breakMins: 5,
    soundEnabled: true,
  },

  // Runtime
  deferredInstallPrompt: null,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  activeBlobUrls: [],
  renderCallback: null,
};

export async function reloadState() {
  const [
    subjects,
    lessons,
    sources,
    voiceNotes,
    flashcards,
    questions,
    mistakes,
    examHistory,
    studySessions,
    studyPlan,
    dailyGoalMins,
    pomodoroMins,
    breakMins,
    soundEnabled,
  ] = await Promise.all([
    db.getAll('subjects'),
    db.getAll('lessons'),
    db.getAll('sources'),
    db.getAll('voiceNotes'),
    db.getAll('flashcards'),
    db.getAll('questions'),
    db.getAll('mistakes'),
    db.getAll('examHistory'),
    db.getAll('studySessions'),
    db.getAll('studyPlan'),
    db.getSetting('dailyGoalMins', 60),
    db.getSetting('pomodoroMins', 25),
    db.getSetting('breakMins', 5),
    db.getSetting('soundEnabled', true),
  ]);

  state.subjects = subjects.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  state.lessons = lessons.sort((a, b) => (a.order || 0) - (b.order || 0));
  state.sources = sources.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  state.voiceNotes = voiceNotes.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  state.flashcards = flashcards;
  state.questions = questions;
  state.mistakes = mistakes.sort((a, b) => (b.lastWrongAt || 0) - (a.lastWrongAt || 0));
  state.examHistory = examHistory.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  state.studySessions = studySessions.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  state.studyPlan = studyPlan;
  state.settings = { dailyGoalMins, pomodoroMins, breakMins, soundEnabled };
}

export function rerender() {
  if (typeof state.renderCallback === 'function') state.renderCallback();
}

export function registerBlobUrl(blob) {
  if (!(blob instanceof Blob)) return '';
  const url = URL.createObjectURL(blob);
  state.activeBlobUrls.push(url);
  return url;
}

export function cleanupBlobUrls() {
  while (state.activeBlobUrls.length) {
    try {
      URL.revokeObjectURL(state.activeBlobUrls.pop());
    } catch {
      // ignore
    }
  }
}

export function showToast(message, type = 'info') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type === 'error' ? 'error' : type === 'ok' ? 'ok' : ''}`;
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 220ms';
    setTimeout(() => el.remove(), 240);
  }, 2600);
}

export function openSheet({ title, html, onMount, onClose }) {
  const root = document.getElementById('sheet-root');
  if (!root) return;
  root.innerHTML = `
    <div class="sheet-panel" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <h2 class="sheet-title">${title}</h2>
        <button type="button" class="icon-btn" id="sheet-close-btn" aria-label="إغلاق">${icons.x(18)}</button>
      </div>
      <div class="sheet-body" id="sheet-body" style="display:flex;flex-direction:column;gap:12px;">${html}</div>
    </div>
  `;
  root.classList.add('open');
  root.setAttribute('aria-hidden', 'false');

  const close = () => {
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
    if (onClose) onClose();
  };

  root.querySelector('#sheet-close-btn')?.addEventListener('click', close);
  root.onclick = (e) => {
    if (e.target === root) close();
  };

  if (onMount) onMount(root.querySelector('#sheet-body'), close);
  return close;
}

export function closeSheet() {
  const root = document.getElementById('sheet-root');
  if (!root) return;
  root.classList.remove('open');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
}

export function openOverlay({ title, subtitle = '', html, headerRight = '', onMount, onClose }) {
  const root = document.getElementById('overlay-root');
  if (!root) return;
  root.innerHTML = `
    <div class="overlay-shell" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="overlay-head">
        <div class="row" style="min-width:0;flex:1;">
          <button type="button" class="icon-btn" id="overlay-close-btn" aria-label="رجوع">${icons.chevronRight(20)}</button>
          <div style="min-width:0;">
            <div class="header-title" style="font-size:15px;">${title}</div>
            ${subtitle ? `<div class="header-sub">${subtitle}</div>` : ''}
          </div>
        </div>
        <div class="row">${headerRight}</div>
      </div>
      <div class="overlay-body" id="overlay-body">${html}</div>
    </div>
  `;
  root.classList.add('open');
  root.setAttribute('aria-hidden', 'false');

  const close = () => {
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
    if (onClose) onClose();
  };

  root.querySelector('#overlay-close-btn')?.addEventListener('click', close);
  if (onMount) onMount(root.querySelector('#overlay-body'), close, root.querySelector('.overlay-head'));
  return close;
}

export function closeOverlay() {
  const root = document.getElementById('overlay-root');
  if (!root) return;
  root.classList.remove('open');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
}

export function getSubjectById(id) {
  return state.subjects.find((s) => s.id === id) || null;
}

export function getLessonById(id) {
  return state.lessons.find((l) => l.id === id) || null;
}

export function getQuestionById(id) {
  return state.questions.find((q) => q.id === id) || null;
}
