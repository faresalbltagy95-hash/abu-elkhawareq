import { state, rerender, getLessonById, getSubjectById } from '../appState.js';
import { icons } from '../icons.js';
import {
  computeOverallMastery,
  computeSubjectMastery,
  computeStreak,
  daysUntil,
  escapeHtml,
  formatCountdownLabel,
  getTodayKey,
} from '../utils.js';
import { openCramMode } from './vault.js';
import { openFlashcardPlayer } from './study.js';

export function renderHome(container) {
  const overallMastery = computeOverallMastery(state);
  const streak = computeStreak(state.studySessions);
  const today = getTodayKey();
  const dueCards = state.flashcards.filter((c) => (c.nextReviewAt || 0) <= Date.now());
  const activeMistakes = state.mistakes.filter((m) => m.status === 'active');
  const todayMins = state.studySessions
    .filter((s) => s.dateKey === today)
    .reduce((acc, s) => acc + (s.durationMins || 0), 0);

  const ringR = 32;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - overallMastery / 100);

  // Upcoming exams sorted by closest date
  const upcomingSubjects = [...state.subjects]
    .filter((s) => s.examDate)
    .sort((a, b) => (daysUntil(a.examDate) ?? 999) - (daysUntil(b.examDate) ?? 999))
    .slice(0, 3);

  // Today's study plan items
  const todayPlans = state.studyPlan.filter((p) => p.dateKey === today);
  const todayLessonItems = [];
  todayPlans.forEach((p) => {
    const subj = getSubjectById(p.subjectId);
    if (p.isReviewDay) {
      todayLessonItems.push({ isReview: true, subject: subj });
    } else {
      (p.lessonIds || []).forEach((lid) => {
        const lesson = getLessonById(lid);
        if (lesson) todayLessonItems.push({ lesson, subject: subj, done: (p.completedLessonIds || []).includes(lid) || lesson.completed });
      });
    }
  });

  const dayNames = ['أ', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
  const streakDotsHtml = streak.last7
    .map((d) => {
      const [y, m, day] = d.dateKey.split('-').map(Number);
      const dow = new Date(y, m - 1, day).getDay();
      return `<div class="streak-dot ${d.active ? 'done' : ''}" title="${d.mins} دقيقة">${dayNames[dow]}</div>`;
    })
    .join('');

  container.innerHTML = `
    <section class="hero-card">
      <div class="hero-top">
        <div class="hero-greet">
          <h1>أهلاً يا بطل</h1>
          <p>${
            dueCards.length > 0
              ? `عندك ${dueCards.length} بطاقة مستحقة للمراجعة دلوقتي`
              : activeMistakes.length > 0
                ? `راجع ${activeMistakes.length} أخطاء في الخزنة لتقفل المنهج`
                : 'مذاكرتك مظبوطة — كمّل على نفس النسق'
          }</p>
        </div>
        <div class="ring-wrap" aria-label="نسبة الإتقان الكلية ${overallMastery}%">
          <svg width="78" height="78" viewBox="0 0 78 78">
            <circle cx="39" cy="39" r="${ringR}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6.5" />
            <circle cx="39" cy="39" r="${ringR}" fill="none" stroke="var(--accent)" stroke-width="6.5"
              stroke-linecap="round" stroke-dasharray="${ringC}" stroke-dashoffset="${ringOffset}" />
          </svg>
          <div class="ring-value">
            <strong>${overallMastery}%</strong>
            <span>إتقان</span>
          </div>
        </div>
      </div>

      <div class="stat-strip">
        <div class="stat-tile">
          <div class="stat-num accent">${dueCards.length}</div>
          <div class="stat-lbl">بطاقة اليوم</div>
        </div>
        <div class="stat-tile">
          <div class="stat-num warn">${activeMistakes.length}</div>
          <div class="stat-lbl">خطأ بالخزنة</div>
        </div>
        <div class="stat-tile">
          <div class="stat-num ok">${todayMins} د</div>
          <div class="stat-lbl">مذاكرة اليوم</div>
        </div>
      </div>

      <div class="streak-row">
        <div class="streak-label">
          ${icons.flame(17)}
          <span class="tnum">${streak.current} ${streak.current === 1 ? 'يوم متتالي' : 'أيام متتالية'}</span>
        </div>
        <div class="streak-dots">${streakDotsHtml}</div>
      </div>
    </section>

    <button type="button" class="cram-cta" id="home-cram-btn">
      <div class="cram-cta-icon">${icons.zap(20)}</div>
      <div class="cram-cta-text">
        <strong>وضع ليلة الامتحان</strong>
        <span>القوانين المهمة + نقاط الضعف + أخطاء الخزنة في مكان واحد</span>
      </div>
      ${icons.chevronLeft(18)}
    </button>

    <section>
      <div class="section-head">
        <h2 class="section-title">${icons.calendar(16)} خطة اليوم</h2>
        <button type="button" class="section-action" id="home-go-plan">تعديل الخطة ${icons.chevronLeft(14)}</button>
      </div>
      ${
        todayLessonItems.length > 0
          ? `<div class="list-stack">
              ${todayLessonItems
                .slice(0, 4)
                .map((item) =>
                  item.isReview
                    ? `<div class="lesson-row">
                         <div class="source-icon">${icons.rotate(16)}</div>
                         <div class="lesson-body">
                           <div class="lesson-title">يوم مراجعة شاملة — ${escapeHtml(item.subject?.name || '')}</div>
                           <div class="lesson-sub">حل امتحان تجريبي وراجع خزنة الأخطاء</div>
                         </div>
                       </div>`
                    : `<button type="button" class="lesson-row" data-open-lesson="${item.lesson.id}" data-subj="${item.lesson.subjectId}">
                         <div class="lesson-check ${item.done ? 'done' : ''}">${icons.check(14)}</div>
                         <div class="lesson-body">
                           <div class="lesson-title">${escapeHtml(item.lesson.title)}</div>
                           <div class="lesson-sub">
                             <span>${escapeHtml(item.subject?.name || '')}</span>
                             ${item.lesson.isWeak ? '<span class="tag danger">نقطة ضعف</span>' : ''}
                           </div>
                         </div>
                         ${icons.chevronLeft(16)}
                       </button>`
                )
                .join('')}
            </div>`
          : `<div class="empty-state" style="padding:20px 14px;">
               <strong>لا توجد مهام مجدولة لليوم</strong>
               <p>اضغط على «تعديل الخطة» لتقسيم الدروس على الأيام الباقية قبل الامتحان.</p>
             </div>`
      }
    </section>

    <section>
      <div class="section-head">
        <h2 class="section-title">${icons.book(16)} المواد والامتحانات القادمة</h2>
        <button type="button" class="section-action" id="home-go-subjects">كل المواد ${icons.chevronLeft(14)}</button>
      </div>
      ${
        upcomingSubjects.length > 0
          ? `<div class="list-stack">
              ${upcomingSubjects
                .map((s) => {
                  const pct = computeSubjectMastery(s.id, state);
                  const dLeft = daysUntil(s.examDate);
                  return `
                    <button type="button" class="subject-card" data-open-subject="${s.id}">
                      <div class="subject-top">
                        <div class="subject-dot" style="background:${escapeHtml(s.color || '#6B9BF2')};"></div>
                        <div class="subject-info">
                          <div class="subject-name">${escapeHtml(s.name)}</div>
                          <div class="subject-meta">
                            <span>${formatCountdownLabel(dLeft)}</span>
                            <span>•</span>
                            <span>${state.lessons.filter((l) => l.subjectId === s.id).length} دروس</span>
                          </div>
                        </div>
                        <div class="subject-pct">${pct}%</div>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill ${pct >= 75 ? 'ok' : pct >= 45 ? '' : 'warn'}" style="width:${pct}%"></div>
                      </div>
                    </button>
                  `;
                })
                .join('')}
            </div>`
          : `<div class="empty-state" style="padding:20px 14px;">
               <strong>أضف أول مادة للبدء</strong>
               <p>تقدر ترفع مذكراتك وتحدد تاريخ الامتحان وتتابع نسبة إتقانك الحقيقية.</p>
               <button type="button" class="btn btn-primary btn-sm" id="home-add-subj-cta">${icons.plus(16)} إضافة مادة</button>
             </div>`
      }
    </section>

    <section class="grid-2">
      <button type="button" class="surface-elev" id="home-quick-fc" style="text-align:right;display:flex;flex-direction:column;gap:8px;">
        <div class="row-between">
          <div class="source-icon">${icons.layers(18)}</div>
          <span class="tag accent tnum">${dueCards.length} مستحق</span>
        </div>
        <strong style="font-size:14px;">مراجعة سريعة</strong>
        <span class="text-xs text-muted">فلاش كاردز ذكية (SM-2)</span>
      </button>
      <button type="button" class="surface-elev" id="home-quick-pomo" style="text-align:right;display:flex;flex-direction:column;gap:8px;">
        <div class="row-between">
          <div class="source-icon" style="color:var(--success);background:var(--success-soft);">${icons.timer(18)}</div>
          <span class="tag ok tnum">${state.settings.pomodoroMins} د</span>
        </div>
        <strong style="font-size:14px;">جلسة تركيز</strong>
        <span class="text-xs text-muted">بومودورو مرتبط بالمادة</span>
      </button>
    </section>
  `;

  container.querySelector('#home-cram-btn')?.addEventListener('click', () => openCramMode('all'));
  container.querySelector('#home-go-plan')?.addEventListener('click', () => {
    state.tab = 'focus';
    state.focusSubTab = 'plan';
    rerender();
  });
  container.querySelector('#home-go-subjects')?.addEventListener('click', () => {
    state.tab = 'subjects';
    state.selectedSubjectId = null;
    state.selectedLessonId = null;
    rerender();
  });
  container.querySelector('#home-add-subj-cta')?.addEventListener('click', () => {
    state.tab = 'subjects';
    state.selectedSubjectId = null;
    rerender();
  });
  container.querySelector('#home-quick-fc')?.addEventListener('click', () => {
    if (dueCards.length > 0) {
      openFlashcardPlayer(dueCards);
    } else {
      state.tab = 'study';
      state.studySubTab = 'flashcards';
      rerender();
    }
  });
  container.querySelector('#home-quick-pomo')?.addEventListener('click', () => {
    state.tab = 'focus';
    state.focusSubTab = 'pomodoro';
    rerender();
  });
  container.querySelectorAll('[data-open-subject]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tab = 'subjects';
      state.selectedSubjectId = btn.dataset.openSubject;
      state.selectedLessonId = null;
      rerender();
    });
  });
  container.querySelectorAll('[data-open-lesson]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tab = 'subjects';
      state.selectedSubjectId = btn.dataset.subj;
      state.selectedLessonId = btn.dataset.openLesson;
      rerender();
    });
  });
}
