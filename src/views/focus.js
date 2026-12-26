import { state, rerender, reloadState, showToast, getLessonById, getSubjectById } from '../appState.js';
import { db } from '../db.js';
import { icons } from '../icons.js';
import {
  computeStreak,
  daysUntil,
  escapeHtml,
  formatArabicDate,
  formatCountdownLabel,
  formatTimer,
  generateSubjectPlan,
  getTodayKey,
  playChime,
  uid,
} from '../utils.js';

// Persistent Pomodoro timer state (survives switching tabs!)
const pomo = {
  phase: 'focus', // 'focus' | 'break'
  running: false,
  totalSec: 25 * 60,
  remainingSec: 25 * 60,
  subjectId: '',
  intervalId: null,
};

function syncPomoUI() {
  const digits = document.getElementById('pomo-digits');
  const ring = document.getElementById('pomo-progress-ring');
  const phaseLbl = document.getElementById('pomo-phase-lbl');
  if (digits) digits.textContent = formatTimer(pomo.remainingSec);
  if (phaseLbl) phaseLbl.textContent = pomo.phase === 'focus' ? 'وقت التركيز' : 'استراحة قصيرة';
  if (ring) {
    const r = 98;
    const c = 2 * Math.PI * r;
    const frac = pomo.totalSec ? pomo.remainingSec / pomo.totalSec : 0;
    ring.style.strokeDashoffset = String(c * (1 - frac));
    ring.style.stroke = pomo.phase === 'focus' ? 'var(--accent)' : 'var(--success)';
  }
}

function togglePomoTimer() {
  if (pomo.running) {
    pomo.running = false;
    if (pomo.intervalId) {
      clearInterval(pomo.intervalId);
      pomo.intervalId = null;
    }
    rerender();
    return;
  }

  pomo.running = true;
  pomo.intervalId = setInterval(async () => {
    pomo.remainingSec--;
    syncPomoUI();
    if (pomo.remainingSec <= 0) {
      clearInterval(pomo.intervalId);
      pomo.intervalId = null;
      pomo.running = false;
      if (state.settings.soundEnabled) playChime('done');

      if (pomo.phase === 'focus') {
        const mins = Math.max(1, Math.round(pomo.totalSec / 60));
        await db.put('studySessions', {
          id: uid('ses'),
          subjectId: pomo.subjectId || state.subjects[0]?.id || '',
          lessonId: '',
          durationMins: mins,
          dateKey: getTodayKey(),
          type: 'pomodoro',
          createdAt: Date.now(),
        });
        await reloadState();
        showToast(`عاش! خلصت جلسة تركيز (${mins} دقيقة)`, 'ok');
        pomo.phase = 'break';
        pomo.totalSec = (state.settings.breakMins || 5) * 60;
        pomo.remainingSec = pomo.totalSec;
      } else {
        showToast('خلصت الاستراحة — جاهز لجولة جديدة؟');
        pomo.phase = 'focus';
        pomo.totalSec = (state.settings.pomodoroMins || 25) * 60;
        pomo.remainingSec = pomo.totalSec;
      }
      rerender();
    }
  }, 1000);
  rerender();
}

export function renderFocus(container) {
  if (!pomo.subjectId && state.subjects.length) pomo.subjectId = state.subjects[0].id;
  if (!pomo.running && pomo.totalSec === 25 * 60 && pomo.remainingSec === 25 * 60) {
    const pref = pomo.phase === 'focus' ? state.settings.pomodoroMins || 25 : state.settings.breakMins || 5;
    pomo.totalSec = pref * 60;
    pomo.remainingSec = pref * 60;
  }

  container.innerHTML = `
    <div class="row-between">
      <h1 style="font-size:19px;font-weight:800;">التركيز وخطة المذاكرة</h1>
      <span class="tag ok tnum">${computeStreak(state.studySessions).current} أيام Streak</span>
    </div>

    <div class="segmented">
      <button type="button" class="seg-btn ${state.focusSubTab === 'pomodoro' ? 'active' : ''}" data-ftab="pomodoro">
        ${icons.timer(16)} بومودورو
      </button>
      <button type="button" class="seg-btn ${state.focusSubTab === 'plan' ? 'active' : ''}" data-ftab="plan">
        ${icons.calendar(16)} خطة الامتحان
      </button>
    </div>

    ${state.focusSubTab === 'pomodoro' ? renderPomodoroView() : renderPlanView()}
  `;

  container.querySelectorAll('[data-ftab]').forEach((b) => {
    b.addEventListener('click', () => {
      state.focusSubTab = b.dataset.ftab;
      rerender();
    });
  });

  if (state.focusSubTab === 'pomodoro') {
    const subjSel = container.querySelector('#pomo-subj-sel');
    subjSel?.addEventListener('change', () => {
      pomo.subjectId = subjSel.value;
    });

    container.querySelector('#pomo-play-btn')?.addEventListener('click', togglePomoTimer);
    container.querySelector('#pomo-reset-btn')?.addEventListener('click', () => {
      if (pomo.intervalId) {
        clearInterval(pomo.intervalId);
        pomo.intervalId = null;
      }
      pomo.running = false;
      const mins = pomo.phase === 'focus' ? state.settings.pomodoroMins || 25 : state.settings.breakMins || 5;
      pomo.totalSec = mins * 60;
      pomo.remainingSec = mins * 60;
      rerender();
    });

    container.querySelector('#pomo-switch-phase')?.addEventListener('click', () => {
      if (pomo.intervalId) {
        clearInterval(pomo.intervalId);
        pomo.intervalId = null;
      }
      pomo.running = false;
      pomo.phase = pomo.phase === 'focus' ? 'break' : 'focus';
      const mins = pomo.phase === 'focus' ? state.settings.pomodoroMins || 25 : state.settings.breakMins || 5;
      pomo.totalSec = mins * 60;
      pomo.remainingSec = mins * 60;
      rerender();
    });

    container.querySelectorAll('[data-preset]').forEach((b) => {
      b.addEventListener('click', async () => {
        const mins = Number(b.dataset.preset);
        if (pomo.intervalId) {
          clearInterval(pomo.intervalId);
          pomo.intervalId = null;
        }
        pomo.running = false;
        pomo.phase = 'focus';
        pomo.totalSec = mins * 60;
        pomo.remainingSec = mins * 60;
        await db.setSetting('pomodoroMins', mins);
        await reloadState();
        rerender();
      });
    });

    container.querySelector('#pomo-log-manual')?.addEventListener('click', async () => {
      await db.put('studySessions', {
        id: uid('ses'),
        subjectId: pomo.subjectId || state.subjects[0]?.id || '',
        lessonId: '',
        durationMins: 15,
        dateKey: getTodayKey(),
        type: 'review',
        createdAt: Date.now(),
      });
      await reloadState();
      showToast('تم تسجيل +15 دقيقة مذاكرة', 'ok');
      rerender();
    });
  } else {
    container.querySelectorAll('[data-regen-plan]').forEach((b) => {
      b.addEventListener('click', async () => {
        const subj = getSubjectById(b.dataset.regenPlan);
        if (!subj) return;
        if (!subj.examDate) {
          showToast('حدد تاريخ الامتحان للمادة الأول من صفحة تعديل المادة', 'error');
          return;
        }
        const old = state.studyPlan.filter((p) => p.subjectId === subj.id);
        for (const op of old) await db.delete('studyPlan', op.id);
        const generated = generateSubjectPlan(subj, state.lessons);
        await db.putMany('studyPlan', generated);
        await reloadState();
        showToast(`تم إنشاء خطة عكسية لـ ${subj.name}`, 'ok');
        rerender();
      });
    });

    container.querySelectorAll('[data-plan-toggle]').forEach((b) => {
      b.addEventListener('click', async () => {
        const [planId, lessonId] = b.dataset.planToggle.split('|');
        const planRow = state.studyPlan.find((p) => p.id === planId);
        const lesson = getLessonById(lessonId);
        if (!planRow || !lesson) return;
        const nextDone = !lesson.completed;
        await db.put('lessons', { ...lesson, completed: nextDone });
        const compSet = new Set(planRow.completedLessonIds || []);
        if (nextDone) compSet.add(lessonId);
        else compSet.delete(lessonId);
        await db.put('studyPlan', { ...planRow, completedLessonIds: Array.from(compSet) });
        await reloadState();
        rerender();
      });
    });
  }
}

function renderPomodoroView() {
  const r = 98;
  const c = 2 * Math.PI * r;
  const frac = pomo.totalSec ? pomo.remainingSec / pomo.totalSec : 0;
  const offset = c * (1 - frac);
  const streak = computeStreak(state.studySessions);
  const maxMins = Math.max(30, ...streak.last7.map((d) => d.mins));
  const dayNames = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
  const todayMins = state.studySessions
    .filter((s) => s.dateKey === getTodayKey())
    .reduce((acc, s) => acc + (s.durationMins || 0), 0);
  const goalPct = Math.min(100, Math.round((todayMins / Math.max(1, state.settings.dailyGoalMins)) * 100));

  return `
    <section class="surface pomo-wrap">
      <div class="chip-row" style="justify-content:center;">
        ${[15, 25, 40, 50]
          .map(
            (m) =>
              `<button type="button" class="chip ${pomo.phase === 'focus' && state.settings.pomodoroMins === m ? 'active' : ''}" data-preset="${m}">${m} د</button>`
          )
          .join('')}
      </div>

      <div class="pomo-ring-box">
        <svg width="224" height="224" viewBox="0 0 224 224">
          <circle cx="112" cy="112" r="${r}" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="10" />
          <circle id="pomo-progress-ring" cx="112" cy="112" r="${r}" fill="none"
            stroke="${pomo.phase === 'focus' ? 'var(--accent)' : 'var(--success)'}"
            stroke-width="10" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${offset}"
            style="transition:stroke-dashoffset 450ms linear;" />
        </svg>
        <div class="pomo-time">
          <div class="pomo-digits" id="pomo-digits">${formatTimer(pomo.remainingSec)}</div>
          <div class="pomo-phase" id="pomo-phase-lbl">${pomo.phase === 'focus' ? 'وقت التركيز' : 'استراحة قصيرة'}</div>
        </div>
      </div>

      <div class="field" style="width:100%;">
        <label for="pomo-subj-sel">مرتبط بمادة:</label>
        <select id="pomo-subj-sel" class="select">
          ${state.subjects.length
            ? state.subjects.map((s) => `<option value="${s.id}" ${s.id === pomo.subjectId ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')
            : '<option value="">مذاكرة عامة</option>'}
        </select>
      </div>

      <div class="pomo-controls">
        <button type="button" class="icon-btn" id="pomo-reset-btn" aria-label="إعادة ضبط">${icons.rotate(18)}</button>
        <button type="button" class="btn btn-primary" id="pomo-play-btn" style="min-width:140px;">
          ${pomo.running ? `${icons.pause(18)} إيقاف مؤقت` : `${icons.play(18)} ابدأ التركيز`}
        </button>
        <button type="button" class="icon-btn" id="pomo-switch-phase" aria-label="تبديل تركيز / استراحة">${icons.moon(18)}</button>
      </div>
    </section>

    <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
      <div class="row-between">
        <h2 class="section-title">${icons.target(16)} هدف اليوم</h2>
        <span class="tag accent tnum">${todayMins} / ${state.settings.dailyGoalMins} دقيقة</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${goalPct >= 100 ? 'ok' : ''}" style="width:${goalPct}%"></div>
      </div>
      <div class="week-bars">
        ${streak.last7
          .map((d) => {
            const h = d.mins > 0 ? Math.max(12, Math.round((d.mins / maxMins) * 58)) : 5;
            const [y, m, day] = d.dateKey.split('-').map(Number);
            const dow = new Date(y, m - 1, day).getDay();
            return `<div class="week-col" title="${d.mins} دقيقة">
              <div class="week-bar ${d.active ? 'active' : ''}" style="height:${h}px;"></div>
              <span class="week-day">${dayNames[dow]}</span>
            </div>`;
          })
          .join('')}
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="pomo-log-manual">${icons.plus(14)} تسجيل ١٥ دقيقة يدوياً</button>
    </section>
  `;
}

function renderPlanView() {
  const today = getTodayKey();
  return `
    <p class="text-xs text-secondary">
      الخطة العكسية بتقسملك الدروس المتبقية تلقائياً على الأيام الباقية قبل كل امتحان مع حجز أيام للمراجعة الشاملة وليلة الامتحان.
    </p>
    <div class="list-stack">
      ${
        state.subjects.length
          ? state.subjects
              .map((subj) => {
                const dLeft = daysUntil(subj.examDate);
                const planDays = state.studyPlan
                  .filter((p) => p.subjectId === subj.id && p.dateKey >= today)
                  .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
                  .slice(0, 6);
                return `
                  <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
                    <div class="row-between">
                      <div>
                        <strong style="font-size:15.5px;">${escapeHtml(subj.name)}</strong>
                        <div class="text-xs text-muted">${subj.examDate ? `${formatArabicDate(subj.examDate)} • ${formatCountdownLabel(dLeft)}` : 'لم يُحدد موعد الامتحان'}</div>
                      </div>
                      <button type="button" class="btn btn-secondary btn-sm" data-regen-plan="${subj.id}">
                        ${icons.rotate(14)} إعادة التوزيع
                      </button>
                    </div>
                    ${
                      planDays.length
                        ? `<div class="list-stack" style="gap:7px;">
                            ${planDays
                              .map((p) => {
                                const isToday = p.dateKey === today;
                                if (p.isReviewDay) {
                                  return `
                                    <div class="surface-elev row-between" style="padding:10px 12px;border-color:rgba(107,155,242,.2);">
                                      <span class="text-xs fw-700">${isToday ? 'اليوم' : formatArabicDate(p.dateKey)}</span>
                                      <span class="tag accent">يوم مراجعة وليلة امتحان</span>
                                    </div>
                                  `;
                                }
                                const lesHtml = (p.lessonIds || [])
                                  .map((lid) => {
                                    const les = getLessonById(lid);
                                    if (!les) return '';
                                    return `
                                      <button type="button" class="row" data-plan-toggle="${p.id}|${lid}" style="width:100%;text-align:right;padding-top:4px;">
                                        <span class="lesson-check ${les.completed ? 'done' : ''}" style="width:20px;height:20px;border-radius:6px;">${icons.check(12)}</span>
                                        <span style="font-size:13px;${les.completed ? 'text-decoration:line-through;color:var(--text-muted);' : ''}">${escapeHtml(les.title)}</span>
                                      </button>
                                    `;
                                  })
                                  .join('');
                                return `
                                  <div class="surface-elev" style="padding:10px 12px;${isToday ? 'border-color:rgba(107,155,242,.35);' : ''}">
                                    <div class="row-between">
                                      <span class="text-xs fw-800" style="color:${isToday ? 'var(--accent)' : 'var(--text-secondary)'};">${isToday ? 'اليوم' : formatArabicDate(p.dateKey)}</span>
                                      <span class="text-xs text-muted">${(p.lessonIds || []).length} درس</span>
                                    </div>
                                    ${lesHtml || '<div class="text-xs text-muted" style="margin-top:4px;">مراجعة خفيفة أو حل أسئلة</div>'}
                                  </div>
                                `;
                              })
                              .join('')}
                          </div>`
                        : `<div class="text-xs text-muted">اضغط «إعادة التوزيع» لبناء جدول المذاكرة اليومي.</div>`
                    }
                  </section>
                `;
              })
              .join('')
          : `<div class="empty-state"><strong>أضف مواد الأول لبناء خطة المذاكرة</strong></div>`
      }
    </div>
  `;
}
