import {
  state,
  rerender,
  reloadState,
  openSheet,
  openOverlay,
  showToast,
  getSubjectById,
  getLessonById,
} from '../appState.js';
import { db } from '../db.js';
import { icons } from '../icons.js';
import {
  calculateNextReview,
  escapeHtml,
  formatIntervalHint,
  formatTimer,
  getTodayKey,
  playChime,
  uid,
} from '../utils.js';

export function renderStudy(container) {
  const subjFilter = state.studySubjectFilter;
  const filteredCards =
    subjFilter === 'all' ? state.flashcards : state.flashcards.filter((c) => c.subjectId === subjFilter);
  const dueCards = filteredCards.filter((c) => (c.nextReviewAt || 0) <= Date.now());
  const filteredQuestions =
    subjFilter === 'all' ? state.questions : state.questions.filter((q) => q.subjectId === subjFilter);

  container.innerHTML = `
    <div class="row-between">
      <h1 style="font-size:19px;font-weight:800;">المذاكرة النشطة</h1>
      <button type="button" class="btn btn-primary btn-sm" id="study-add-btn">
        ${icons.plus(15)} ${state.studySubTab === 'flashcards' ? 'بطاقة جديدة' : 'سؤال جديد'}
      </button>
    </div>

    <div class="segmented" role="tablist">
      <button type="button" role="tab" class="seg-btn ${state.studySubTab === 'flashcards' ? 'active' : ''}" data-sub="flashcards">
        ${icons.layers(16)} فلاش كاردز (${dueCards.length})
      </button>
      <button type="button" role="tab" class="seg-btn ${state.studySubTab === 'quiz' ? 'active' : ''}" data-sub="quiz">
        ${icons.help(16)} الأسئلة والامتحانات
      </button>
    </div>

    <div class="chip-row">
      <button type="button" class="chip ${subjFilter === 'all' ? 'active' : ''}" data-sf="all">كل المواد</button>
      ${state.subjects
        .map(
          (s) =>
            `<button type="button" class="chip ${subjFilter === s.id ? 'active' : ''}" data-sf="${s.id}">${escapeHtml(s.name)}</button>`
        )
        .join('')}
    </div>

    ${
      state.studySubTab === 'flashcards'
        ? renderFlashcardsSection(filteredCards, dueCards)
        : renderQuizSection(filteredQuestions)
    }
  `;

  container.querySelectorAll('[data-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.studySubTab = btn.dataset.sub;
      rerender();
    });
  });

  container.querySelectorAll('[data-sf]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.studySubjectFilter = btn.dataset.sf;
      rerender();
    });
  });

  container.querySelector('#study-add-btn')?.addEventListener('click', () => {
    if (state.studySubTab === 'flashcards') openFlashcardForm();
    else openQuestionForm();
  });

  if (state.studySubTab === 'flashcards') {
    container.querySelector('#fc-start-due')?.addEventListener('click', () => openFlashcardPlayer(dueCards));
    container.querySelector('#fc-start-all')?.addEventListener('click', () => openFlashcardPlayer(filteredCards));
    container.querySelectorAll('[data-fc-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = state.flashcards.find((c) => c.id === btn.dataset.fcEdit);
        if (card) openFlashcardForm(card);
      });
    });
    container.querySelectorAll('[data-fc-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('حذف البطاقة؟')) return;
        await db.delete('flashcards', btn.dataset.fcDel);
        await reloadState();
        rerender();
      });
    });
  } else {
    container.querySelector('#qz-start-practice')?.addEventListener('click', () => {
      openQuizRunner(filteredQuestions, { mode: 'quiz', title: 'تدريب فوري بالشرح' });
    });
    container.querySelector('#qz-start-mock')?.addEventListener('click', () => {
      const mins = Math.max(2, Math.ceil(filteredQuestions.length * 1.5));
      openQuizRunner(filteredQuestions, { mode: 'mock', title: 'امتحان تجريبي بتوقيت', timerSecs: mins * 60 });
    });
    container.querySelectorAll('[data-q-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = state.questions.find((x) => x.id === btn.dataset.qEdit);
        if (q) openQuestionForm(q);
      });
    });
    container.querySelectorAll('[data-q-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('حذف السؤال؟')) return;
        await db.delete('questions', btn.dataset.qDel);
        await reloadState();
        rerender();
      });
    });
  }
}

function renderFlashcardsSection(cards, dueCards) {
  return `
    <section class="surface" style="display:flex;flex-direction:column;gap:12px;">
      <div class="row-between">
        <div>
          <strong style="font-size:15px;">المراجعة المتباعدة (SM-2)</strong>
          <div class="text-xs text-muted">البطاقات الصعبة بتتكرر أسرع والسهلة بتتأجل أيام</div>
        </div>
        <span class="tag accent tnum">${dueCards.length} مستحق</span>
      </div>
      <div class="grid-2">
        <button type="button" class="btn btn-primary" id="fc-start-due" ${!dueCards.length ? 'disabled style="opacity:0.45;"' : ''}>
          ${icons.play(15)} راجع المستحق
        </button>
        <button type="button" class="btn btn-secondary" id="fc-start-all" ${!cards.length ? 'disabled style="opacity:0.45;"' : ''}>
          ${icons.layers(15)} كل البطاقات (${cards.length})
        </button>
      </div>
    </section>

    <section>
      <div class="section-head">
        <h2 class="section-title">بنك الفلاش كاردز (${cards.length})</h2>
      </div>
      ${
        cards.length
          ? `<div class="list-stack">
              ${cards
                .map((c) => {
                  const isDue = (c.nextReviewAt || 0) <= Date.now();
                  const subj = getSubjectById(c.subjectId);
                  return `
                    <div class="surface-elev" style="display:flex;flex-direction:column;gap:6px;">
                      <div class="row-between">
                        <div class="row" style="flex-wrap:wrap;">
                          <span class="tag">${escapeHtml(subj?.name || '')}</span>
                          <span class="tag ${isDue ? 'warn' : 'ok'}">${isDue ? 'مستحقة الآن' : `بعد ${c.intervalDays || 1} ي`}</span>
                        </div>
                        <div class="row" style="gap:2px;">
                          <button type="button" class="btn-ghost" data-fc-edit="${c.id}" style="padding:4px;" aria-label="تعديل">${icons.edit(14)}</button>
                          <button type="button" class="btn-ghost" data-fc-del="${c.id}" style="padding:4px;color:var(--danger);" aria-label="حذف">${icons.trash(14)}</button>
                        </div>
                      </div>
                      <strong style="font-size:13.5px;">${escapeHtml(c.front)}</strong>
                      <p class="text-xs text-secondary">${escapeHtml(c.back)}</p>
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : `<div class="empty-state">
               ${icons.layers(26)}
               <strong>لسه مفيش بطاقات</strong>
               <p>اضغط «بطاقة جديدة» أو استخرجها تلقائياً من ملاحظات أي درس.</p>
             </div>`
      }
    </section>
  `;
}

function renderQuizSection(questions) {
  const recentExams = state.examHistory.slice(0, 3);
  return `
    <section class="surface" style="display:flex;flex-direction:column;gap:12px;">
      <div class="row-between">
        <div>
          <strong style="font-size:15px;">اختبر نفسك وامتحانات تجريبية</strong>
          <div class="text-xs text-muted">أي سؤال تغلط فيه ينزل فوراً في خزنة الأخطاء</div>
        </div>
        <span class="tag accent tnum">${questions.length} سؤال</span>
      </div>
      <div class="grid-2">
        <button type="button" class="btn btn-primary" id="qz-start-practice" ${!questions.length ? 'disabled style="opacity:0.45;"' : ''}>
          ${icons.play(15)} تدريب فوري
        </button>
        <button type="button" class="btn btn-secondary" id="qz-start-mock" ${!questions.length ? 'disabled style="opacity:0.45;"' : ''}>
          ${icons.timer(15)} امتحان بتوقيت
        </button>
      </div>
    </section>

    ${
      recentExams.length
        ? `<section>
             <div class="section-head"><h2 class="section-title">${icons.award(16)} آخر النتائج</h2></div>
             <div class="chip-row">
               ${recentExams
                 .map((ex) => {
                   const pct = ex.total ? Math.round((ex.correct / ex.total) * 100) : 0;
                   return `<div class="surface-elev" style="flex-shrink:0;min-width:130px;padding:10px 12px;">
                     <div class="tnum fw-800" style="color:${pct >= 75 ? 'var(--success)' : pct >= 50 ? 'var(--accent)' : 'var(--danger)'};font-size:16px;">${pct}%</div>
                     <div class="text-xs text-muted">${ex.correct}/${ex.total} • ${ex.mode === 'mock' ? 'تجريبي' : 'تدريب'}</div>
                   </div>`;
                 })
                 .join('')}
             </div>
           </section>`
        : ''
    }

    <section>
      <div class="section-head">
        <h2 class="section-title">بنك الأسئلة (${questions.length})</h2>
      </div>
      ${
        questions.length
          ? `<div class="list-stack">
              ${questions
                .map((q) => {
                  const typeLbl = q.type === 'mcq' ? 'اختياري' : q.type === 'tf' ? 'صح / خطأ' : 'مقالي';
                  const subj = getSubjectById(q.subjectId);
                  return `
                    <div class="surface-elev" style="display:flex;flex-direction:column;gap:6px;">
                      <div class="row-between">
                        <div class="row" style="flex-wrap:wrap;">
                          <span class="tag accent">${typeLbl}</span>
                          <span class="tag">${escapeHtml(subj?.name || '')}</span>
                          ${q.isImportant ? '<span class="tag warn">مهم</span>' : ''}
                        </div>
                        <div class="row" style="gap:2px;">
                          <button type="button" class="btn-ghost" data-q-edit="${q.id}" style="padding:4px;" aria-label="تعديل">${icons.edit(14)}</button>
                          <button type="button" class="btn-ghost" data-q-del="${q.id}" style="padding:4px;color:var(--danger);" aria-label="حذف">${icons.trash(14)}</button>
                        </div>
                      </div>
                      <strong style="font-size:13.5px;">${escapeHtml(q.prompt)}</strong>
                      <div class="text-xs text-muted">الإجابة: ${escapeHtml(q.correctAnswer)}</div>
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : `<div class="empty-state">
               ${icons.help(26)}
               <strong>بنك الأسئلة فاضي</strong>
               <p>أضف أسئلة MCQ أو صح/غلط أو مقالي وابدأ تحل امتحانات تجريبية.</p>
             </div>`
      }
    </section>
  `;
}

/**
 * Fullscreen SM-2 Flashcard Player
 */
export function openFlashcardPlayer(cardsList) {
  const queue = [...cardsList];
  if (!queue.length) return;
  let index = 0;
  let flipped = false;
  let reviewedCount = 0;

  openOverlay({
    title: 'جلسة الفلاش كاردز',
    subtitle: `بطاقة 1 من ${queue.length}`,
    html: `<div id="fc-player-box"></div>`,
    async onClose() {
      if (reviewedCount > 0) {
        await db.put('studySessions', {
          id: uid('ses'),
          subjectId: queue[0]?.subjectId || '',
          lessonId: queue[0]?.lessonId || '',
          durationMins: Math.max(2, Math.round(reviewedCount * 1.2)),
          dateKey: getTodayKey(),
          type: 'flashcards',
          createdAt: Date.now(),
        });
        await reloadState();
        rerender();
      }
    },
    onMount(body, close, headEl) {
      const box = body.querySelector('#fc-player-box');

      const renderCard = () => {
        const subEl = headEl.querySelector('.header-sub');
        if (index >= queue.length) {
          if (state.settings.soundEnabled) playChime('done');
          if (subEl) subEl.textContent = 'اكتملت الجلسة';
          box.innerHTML = `
            <div class="empty-state" style="margin-top:40px;border-style:solid;border-color:rgba(92,184,144,.3);">
              <div style="color:var(--success);">${icons.checkCircle(44)}</div>
              <strong style="font-size:18px;color:var(--text-primary);">عاش! خلصت ${reviewedCount} بطاقة</strong>
              <p>تم تحديث جدول المراجعة المتباعدة ونسبة إتقانك أوفلاين.</p>
              <button type="button" class="btn btn-primary" id="fc-finish-btn">تمام</button>
            </div>
          `;
          box.querySelector('#fc-finish-btn')?.addEventListener('click', close);
          return;
        }

        const card = queue[index];
        const subj = getSubjectById(card.subjectId);
        const les = getLessonById(card.lessonId);
        if (subEl) subEl.textContent = `بطاقة ${index + 1} من ${queue.length}`;

        box.innerHTML = `
          <div class="progress-track" style="margin-bottom:14px;">
            <div class="progress-fill" style="width:${Math.round((index / queue.length) * 100)}%"></div>
          </div>
          <div class="row-between" style="margin-bottom:10px;">
            <span class="tag accent">${escapeHtml(subj?.name || '')}</span>
            <span class="text-xs text-muted">${escapeHtml(les?.title || '')}</span>
          </div>
          <div class="fc-stage">
            <div class="fc-card ${flipped ? 'flipped' : ''}" id="fc-flip-el">
              <div class="fc-face front">
                <span class="fc-kicker">السؤال</span>
                <div class="fc-text">${escapeHtml(card.front)}</div>
                <span class="fc-hint">اضغط على البطاقة لإظهار الإجابة</span>
              </div>
              <div class="fc-face back">
                <span class="fc-kicker">الإجابة النموذجية</span>
                <div class="fc-text" style="font-size:16.5px;">${escapeHtml(card.back)}</div>
              </div>
            </div>
          </div>
          ${
            flipped
              ? `<div class="fc-rate-grid">
                   <button type="button" class="rate-btn again" data-rate="0">نسيت<span>${formatIntervalHint(card, 0)}</span></button>
                   <button type="button" class="rate-btn hard" data-rate="1">صعب<span>${formatIntervalHint(card, 1)}</span></button>
                   <button type="button" class="rate-btn good" data-rate="2">جيد<span>${formatIntervalHint(card, 2)}</span></button>
                   <button type="button" class="rate-btn easy" data-rate="3">سهل<span>${formatIntervalHint(card, 3)}</span></button>
                 </div>`
              : `<button type="button" class="btn btn-primary btn-block" id="fc-reveal-btn" style="margin-top:16px;">إظهار الإجابة</button>`
          }
        `;

        const doFlip = () => {
          flipped = !flipped;
          renderCard();
        };
        box.querySelector('#fc-flip-el')?.addEventListener('click', doFlip);
        box.querySelector('#fc-reveal-btn')?.addEventListener('click', doFlip);
        box.querySelectorAll('[data-rate]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const rating = Number(btn.dataset.rate);
            const updated = calculateNextReview(card, rating);
            await db.put('flashcards', updated);
            reviewedCount++;
            if (rating === 0 && queue.length < 25) {
              queue.push(updated); // Re-show forgotten card within the same session
            }
            index++;
            flipped = false;
            renderCard();
          });
        });
      };

      renderCard();
    },
  });
}

/**
 * Fullscreen Quiz & Timed Mock Exam Runner
 * Automatically logs wrong answers into the Mistake Vault!
 */
export function openQuizRunner(questionsList, { mode = 'quiz', title = 'اختبار', timerSecs = 0 } = {}) {
  const qs = [...questionsList];
  if (!qs.length) return;
  let idx = 0;
  let correctCount = 0;
  let answered = false;
  let chosen = null;
  let elapsed = 0;
  let remaining = timerSecs;
  let tick = null;
  const wrongItems = [];

  openOverlay({
    title,
    subtitle: `سؤال 1 من ${qs.length}`,
    headerRight: timerSecs > 0 ? `<span class="tag warn tnum" id="qz-timer">${formatTimer(remaining)}</span>` : '',
    html: `<div id="qz-runner-box"></div>`,
    onClose() {
      if (tick) clearInterval(tick);
      reloadState().then(() => rerender());
    },
    onMount(body, close, headEl) {
      const box = body.querySelector('#qz-runner-box');
      const timerEl = headEl.querySelector('#qz-timer');

      tick = setInterval(() => {
        elapsed++;
        if (timerSecs > 0) {
          remaining--;
          if (timerEl) timerEl.textContent = formatTimer(remaining);
          if (remaining <= 0) {
            clearInterval(tick);
            tick = null;
            idx = qs.length;
            renderStep();
          }
        }
      }, 1000);

      const recordMistake = async (q, selectedAns) => {
        const existing = state.mistakes.find((m) => m.questionId === q.id);
        await db.put('mistakes', {
          id: existing?.id || uid('mst'),
          questionId: q.id,
          subjectId: q.subjectId,
          lessonId: q.lessonId,
          selectedAnswer: selectedAns || 'إجابة غير صحيحة',
          mistakeReason: existing?.mistakeReason || '',
          status: 'active',
          count: (existing?.count || 0) + 1,
          lastWrongAt: Date.now(),
        });
      };

      const renderStep = async () => {
        const subEl = headEl.querySelector('.header-sub');

        if (idx >= qs.length) {
          if (tick) {
            clearInterval(tick);
            tick = null;
          }
          if (state.settings.soundEnabled) playChime('done');
          const pct = Math.round((correctCount / qs.length) * 100);
          await db.put('examHistory', {
            id: uid('ex'),
            subjectId: qs[0]?.subjectId || '',
            mode,
            total: qs.length,
            correct: correctCount,
            durationSec: elapsed,
            createdAt: Date.now(),
          });
          await db.put('studySessions', {
            id: uid('ses'),
            subjectId: qs[0]?.subjectId || '',
            lessonId: qs[0]?.lessonId || '',
            durationMins: Math.max(2, Math.ceil(elapsed / 60)),
            dateKey: getTodayKey(),
            type: 'quiz',
            createdAt: Date.now(),
          });
          await reloadState();

          if (subEl) subEl.textContent = 'النتيجة النهائية';
          box.innerHTML = `
            <div class="surface" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px;padding:28px 18px;">
              <div style="font-size:44px;font-weight:800;color:${pct >= 75 ? 'var(--success)' : pct >= 50 ? 'var(--accent)' : 'var(--danger)'};" class="tnum">${pct}%</div>
              <strong style="font-size:17px;">جاوبت ${correctCount} من ${qs.length} صح</strong>
              <span class="text-xs text-muted tnum">الزمن: ${formatTimer(elapsed)}</span>
              ${
                wrongItems.length
                  ? `<div class="mistake-reason-box" style="width:100%;text-align:right;">
                       تمت إضافة <strong>${wrongItems.length}</strong> سؤال غلط لـ <strong>خزنة الأخطاء</strong> تلقائياً عشان تراجعهم ليلة الامتحان.
                     </div>`
                  : `<span class="tag ok">ممتاز! مفيش أخطاء</span>`
              }
              <button type="button" class="btn btn-primary btn-block" id="qz-done-btn">العودة</button>
            </div>
          `;
          box.querySelector('#qz-done-btn')?.addEventListener('click', close);
          return;
        }

        const q = qs[idx];
        const subj = getSubjectById(q.subjectId);
        if (subEl) subEl.textContent = `سؤال ${idx + 1} من ${qs.length}`;
        const opts = q.type === 'tf' ? ['صح', 'خطأ'] : q.options || [];

        box.innerHTML = `
          <div class="progress-track" style="margin-bottom:14px;">
            <div class="progress-fill" style="width:${Math.round((idx / qs.length) * 100)}%"></div>
          </div>
          <div class="row-between" style="margin-bottom:10px;">
            <span class="tag accent">${escapeHtml(subj?.name || '')}</span>
            <span class="tag">${q.type === 'mcq' ? 'اختيار من متعدد' : q.type === 'tf' ? 'صح / خطأ' : 'مقالي'}</span>
          </div>
          <div class="surface" style="margin-bottom:14px;">
            <h2 style="font-size:16.5px;font-weight:700;line-height:1.6;">${escapeHtml(q.prompt)}</h2>
          </div>

          ${
            q.type === 'essay'
              ? `<div class="list-stack">
                   <textarea id="qz-essay-input" class="textarea" rows="3" placeholder="اكتب إجابتك باختصار للمقارنة..." ${answered ? 'disabled' : ''}>${escapeHtml(chosen || '')}</textarea>
                   ${
                     !answered
                       ? `<button type="button" class="btn btn-primary btn-block" id="qz-reveal-essay">إظهار الإجابة النموذجية</button>`
                       : `<div class="surface-elev" style="border-color:rgba(107,155,242,.3);">
                            <div class="text-xs text-secondary" style="margin-bottom:4px;">الإجابة النموذجية:</div>
                            <strong style="font-size:13.5px;line-height:1.6;">${escapeHtml(q.correctAnswer)}</strong>
                            ${q.explanation ? `<p class="text-xs text-muted" style="margin-top:6px;">${escapeHtml(q.explanation)}</p>` : ''}
                          </div>
                          <div class="grid-2">
                            <button type="button" class="btn btn-success" id="qz-essay-ok">عرفتها صح</button>
                            <button type="button" class="btn btn-danger" id="qz-essay-no">غلطت / نسيت</button>
                          </div>`
                   }
                 </div>`
              : `<div class="list-stack">
                   ${opts
                     .map((opt, optIdx) => {
                       let cls = '';
                       if (answered) {
                         if (opt.trim() === String(q.correctAnswer).trim()) cls = 'correct';
                         else if (opt === chosen) cls = 'wrong';
                       }
                       return `<button type="button" class="quiz-option ${cls}" data-opt-idx="${optIdx}" ${answered ? 'disabled' : ''}>${escapeHtml(opt)}</button>`;
                     })
                     .join('')}
                 </div>
                 ${
                   answered
                     ? `<div class="surface-elev" style="margin-top:12px;">
                          <strong style="font-size:13px;color:${String(chosen).trim() === String(q.correctAnswer).trim() ? 'var(--success)' : 'var(--danger)'};">
                            ${String(chosen).trim() === String(q.correctAnswer).trim() ? 'إجابة صحيحة' : `خطأ — الإجابة الصحيحة: ${escapeHtml(q.correctAnswer)}`}
                          </strong>
                          ${q.explanation ? `<p class="text-xs text-secondary" style="margin-top:6px;line-height:1.6;">${escapeHtml(q.explanation)}</p>` : ''}
                        </div>
                        <button type="button" class="btn btn-primary btn-block" id="qz-next-btn" style="margin-top:12px;">
                          ${idx + 1 < qs.length ? 'السؤال التالي' : 'عرض النتيجة'}
                        </button>`
                     : ''
                 }`
          }
        `;

        box.querySelectorAll('[data-opt-idx]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (answered) return;
            chosen = opts[Number(btn.dataset.optIdx)];
            answered = true;
            const isCorrect = String(chosen).trim() === String(q.correctAnswer).trim();
            if (isCorrect) {
              correctCount++;
              if (state.settings.soundEnabled) playChime('correct');
              // Resolve mistake if existed
              const oldM = state.mistakes.find((m) => m.questionId === q.id && m.status === 'active');
              if (oldM) await db.put('mistakes', { ...oldM, status: 'resolved' });
            } else {
              wrongItems.push(q);
              if (state.settings.soundEnabled) playChime('wrong');
              await recordMistake(q, chosen);
            }
            await db.put('questions', {
              ...q,
              attempts: (q.attempts || 0) + 1,
              correctCount: (q.correctCount || 0) + (isCorrect ? 1 : 0),
              lastAttemptAt: Date.now(),
            });
            await reloadState();
            renderStep();
          });
        });

        box.querySelector('#qz-reveal-essay')?.addEventListener('click', () => {
          chosen = box.querySelector('#qz-essay-input').value;
          answered = true;
          renderStep();
        });
        box.querySelector('#qz-essay-ok')?.addEventListener('click', async () => {
          correctCount++;
          await db.put('questions', { ...q, attempts: (q.attempts || 0) + 1, correctCount: (q.correctCount || 0) + 1, lastAttemptAt: Date.now() });
          const oldM = state.mistakes.find((m) => m.questionId === q.id && m.status === 'active');
          if (oldM) await db.put('mistakes', { ...oldM, status: 'resolved' });
          idx++;
          answered = false;
          chosen = null;
          renderStep();
        });
        box.querySelector('#qz-essay-no')?.addEventListener('click', async () => {
          wrongItems.push(q);
          await recordMistake(q, chosen || 'نسيت الإجابة النموذجية');
          await db.put('questions', { ...q, attempts: (q.attempts || 0) + 1, lastAttemptAt: Date.now() });
          idx++;
          answered = false;
          chosen = null;
          renderStep();
        });
        box.querySelector('#qz-next-btn')?.addEventListener('click', () => {
          idx++;
          answered = false;
          chosen = null;
          renderStep();
        });
      };

      renderStep();
    },
  });
}

function openFlashcardForm(existing = null) {
  if (!state.subjects.length) {
    showToast('أضف مادة الأول من تبويب المواد', 'error');
    return;
  }
  const defSubj = existing?.subjectId || (state.studySubjectFilter !== 'all' ? state.studySubjectFilter : state.subjects[0].id);

  openSheet({
    title: existing ? 'تعديل البطاقة' : 'بطاقة فلاش كارد جديدة',
    html: `
      <div class="grid-2">
        <div class="field">
          <label for="fcf-subj">المادة</label>
          <select id="fcf-subj" class="select">
            ${state.subjects.map((s) => `<option value="${s.id}" ${s.id === defSubj ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="fcf-les">الدرس</label>
          <select id="fcf-les" class="select"></select>
        </div>
      </div>
      <div class="field">
        <label for="fcf-front">الوجه (السؤال / المصطلح)</label>
        <textarea id="fcf-front" class="textarea" rows="2" placeholder="اكتب السؤال أو المصطلح...">${escapeHtml(existing?.front || '')}</textarea>
      </div>
      <div class="field">
        <label for="fcf-back">الظهر (الإجابة / التعريف)</label>
        <textarea id="fcf-back" class="textarea" rows="3" placeholder="اكتب الإجابة المختصرة الدقيقة...">${escapeHtml(existing?.back || '')}</textarea>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="fcf-save">${existing ? 'حفظ التعديلات' : 'إضافة البطاقة'}</button>
    `,
    onMount(body, close) {
      const subjSel = body.querySelector('#fcf-subj');
      const lesSel = body.querySelector('#fcf-les');
      const fillLessons = () => {
        const list = state.lessons.filter((l) => l.subjectId === subjSel.value);
        lesSel.innerHTML = list.length
          ? list.map((l) => `<option value="${l.id}" ${l.id === existing?.lessonId ? 'selected' : ''}>${escapeHtml(l.title)}</option>`).join('')
          : '<option value="">عام</option>';
      };
      subjSel.addEventListener('change', fillLessons);
      fillLessons();

      body.querySelector('#fcf-save')?.addEventListener('click', async () => {
        const front = body.querySelector('#fcf-front').value.trim();
        const back = body.querySelector('#fcf-back').value.trim();
        if (!front || !back) {
          showToast('اكتب السؤال والإجابة', 'error');
          return;
        }
        await db.put('flashcards', {
          id: existing?.id || uid('fc'),
          subjectId: subjSel.value,
          lessonId: lesSel.value,
          front,
          back,
          easeFactor: existing?.easeFactor ?? 2.5,
          intervalDays: existing?.intervalDays ?? 0,
          repetitions: existing?.repetitions ?? 0,
          lastRating: existing?.lastRating ?? null,
          nextReviewAt: existing?.nextReviewAt ?? Date.now(),
          createdAt: existing?.createdAt || Date.now(),
        });
        await reloadState();
        showToast(existing ? 'تم تعديل البطاقة' : 'تمت إضافة البطاقة', 'ok');
        close();
        rerender();
      });
    },
  });
}

function openQuestionForm(existing = null) {
  if (!state.subjects.length) {
    showToast('أضف مادة الأول من تبويب المواد', 'error');
    return;
  }
  const defSubj = existing?.subjectId || (state.studySubjectFilter !== 'all' ? state.studySubjectFilter : state.subjects[0].id);
  const defType = existing?.type || 'mcq';

  openSheet({
    title: existing ? 'تعديل السؤال' : 'إضافة سؤال لبنك الأسئلة',
    html: `
      <div class="grid-2">
        <div class="field">
          <label for="qf-subj">المادة</label>
          <select id="qf-subj" class="select">
            ${state.subjects.map((s) => `<option value="${s.id}" ${s.id === defSubj ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="qf-type">النوع</label>
          <select id="qf-type" class="select">
            <option value="mcq" ${defType === 'mcq' ? 'selected' : ''}>اختياري (MCQ)</option>
            <option value="tf" ${defType === 'tf' ? 'selected' : ''}>صح / خطأ</option>
            <option value="essay" ${defType === 'essay' ? 'selected' : ''}>مقالي</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label for="qf-les">الدرس</label>
        <select id="qf-les" class="select"></select>
      </div>
      <div class="field">
        <label for="qf-prompt">نص السؤال</label>
        <textarea id="qf-prompt" class="textarea" rows="2" placeholder="اكتب السؤال...">${escapeHtml(existing?.prompt || '')}</textarea>
      </div>
      <div id="qf-dynamic-fields" style="display:flex;flex-direction:column;gap:10px;"></div>
      <div class="field">
        <label for="qf-exp">الشرح / مرجع الصفحة (اختياري)</label>
        <input id="qf-exp" class="input" type="text" placeholder="مثال: لأنه عند الرنين XL = XC (ص ٤٣)" value="${escapeHtml(existing?.explanation || '')}" />
      </div>
      <button type="button" class="btn btn-primary btn-block" id="qf-save">${existing ? 'حفظ التعديلات' : 'إضافة السؤال'}</button>
    `,
    onMount(body, close) {
      const subjSel = body.querySelector('#qf-subj');
      const lesSel = body.querySelector('#qf-les');
      const typeSel = body.querySelector('#qf-type');
      const dyn = body.querySelector('#qf-dynamic-fields');

      const fillLessons = () => {
        const list = state.lessons.filter((l) => l.subjectId === subjSel.value);
        lesSel.innerHTML = list.length
          ? list.map((l) => `<option value="${l.id}" ${l.id === existing?.lessonId ? 'selected' : ''}>${escapeHtml(l.title)}</option>`).join('')
          : '<option value="">عام</option>';
      };

      const renderDynamic = () => {
        const t = typeSel.value;
        if (t === 'mcq') {
          const opts = existing?.options?.length ? [...existing.options, '', '', '', ''].slice(0, 4) : ['', '', '', ''];
          const existingIdx = existing?.correctAnswer
            ? Math.max(0, opts.findIndex((o) => o.trim() === String(existing.correctAnswer).trim()))
            : 0;
          dyn.innerHTML = `
            <div class="field">
              <label>الاختيارات الأربعة</label>
              <div class="grid-2">
                ${opts.map((o, i) => `<input class="input" data-qopt="${i}" placeholder="اختيار ${i + 1}" value="${escapeHtml(o)}" />`).join('')}
              </div>
            </div>
            <div class="field">
              <label for="qf-ans-idx">حدد رقم الإجابة الصحيحة (لضمان التطابق ١٠٠%)</label>
              <select id="qf-ans-idx" class="select">
                ${[0, 1, 2, 3].map((i) => `<option value="${i}" ${i === existingIdx ? 'selected' : ''}>الاختيار رقم ${i + 1}</option>`).join('')}
              </select>
            </div>
          `;
        } else if (t === 'tf') {
          const ans = existing?.correctAnswer === 'خطأ' ? 'خطأ' : 'صح';
          dyn.innerHTML = `
            <div class="field">
              <label for="qf-ans">الإجابة الصحيحة</label>
              <select id="qf-ans" class="select">
                <option value="صح" ${ans === 'صح' ? 'selected' : ''}>صح</option>
                <option value="خطأ" ${ans === 'خطأ' ? 'selected' : ''}>خطأ</option>
              </select>
            </div>
          `;
        } else {
          dyn.innerHTML = `
            <div class="field">
              <label for="qf-ans">الإجابة النموذجية</label>
              <textarea id="qf-ans" class="textarea" rows="3" placeholder="اكتب الإجابة الكاملة للمقارنة...">${escapeHtml(existing?.correctAnswer || '')}</textarea>
            </div>
          `;
        }
      };

      subjSel.addEventListener('change', fillLessons);
      typeSel.addEventListener('change', renderDynamic);
      fillLessons();
      renderDynamic();

      body.querySelector('#qf-save')?.addEventListener('click', async () => {
        const prompt = body.querySelector('#qf-prompt').value.trim();
        const type = typeSel.value;
        let correctAnswer = '';
        let options = [];

        if (!prompt) {
          showToast('اكتب نص السؤال الأول', 'error');
          return;
        }

        if (type === 'mcq') {
          const rawOpts = [...body.querySelectorAll('[data-qopt]')].map((el) => el.value.trim());
          const selIdx = Number(body.querySelector('#qf-ans-idx').value);
          correctAnswer = rawOpts[selIdx] || '';
          options = rawOpts.filter(Boolean);
          if (options.length < 2) {
            showToast('اكتب اختيارين على الأقل', 'error');
            return;
          }
          if (!correctAnswer) {
            showToast(`الاختيار رقم ${selIdx + 1} فاضي — اكتبه أو اختار إجابة تانية`, 'error');
            return;
          }
        } else {
          correctAnswer = body.querySelector('#qf-ans').value.trim();
          if (!correctAnswer) {
            showToast('اكتب الإجابة الصحيحة', 'error');
            return;
          }
          if (type === 'tf') options = ['صح', 'خطأ'];
        }
        await db.put('questions', {
          id: existing?.id || uid('q'),
          subjectId: subjSel.value,
          lessonId: lesSel.value,
          type,
          prompt,
          options,
          correctAnswer,
          explanation: body.querySelector('#qf-exp').value.trim(),
          difficulty: existing?.difficulty || 'medium',
          isImportant: existing?.isImportant ?? false,
          attempts: existing?.attempts ?? 0,
          correctCount: existing?.correctCount ?? 0,
          lastAttemptAt: existing?.lastAttemptAt ?? null,
          createdAt: existing?.createdAt || Date.now(),
        });
        await reloadState();
        showToast(existing ? 'تم تعديل السؤال' : 'تمت إضافة السؤال', 'ok');
        close();
        rerender();
      });
    },
  });
}
