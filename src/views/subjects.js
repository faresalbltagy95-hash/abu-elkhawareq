import {
  state,
  rerender,
  reloadState,
  openSheet,
  showToast,
  registerBlobUrl,
  getSubjectById,
  getLessonById,
} from '../appState.js';
import { db } from '../db.js';
import { icons } from '../icons.js';
import {
  computeLessonMastery,
  computeSubjectMastery,
  daysUntil,
  escapeHtml,
  extractSmartStudyItems,
  formatBytes,
  formatCountdownLabel,
  formatTimer,
  generateSubjectPlan,
  getFormulaDir,
  uid,
} from '../utils.js';
import { openSourceViewer } from './overlays.js';
import { openCramMode } from './vault.js';
import { openFlashcardPlayer, openQuizRunner } from './study.js';

const SUBJECT_COLORS = ['#6B9BF2', '#5CB890', '#D9A452', '#E06C6C', '#56B6C2', '#8FA4B8'];

let activeRecorder = null;
let recTimer = null;
let recSeconds = 0;

export function stopActiveRecording() {
  if (activeRecorder && activeRecorder.state === 'recording') {
    activeRecorder.stop();
  }
  if (recTimer) {
    clearInterval(recTimer);
    recTimer = null;
  }
}

export function renderSubjects(container) {
  if (state.selectedLessonId) {
    const lesson = getLessonById(state.selectedLessonId);
    if (lesson) return renderLessonDetail(container, lesson);
    state.selectedLessonId = null;
  }
  if (state.selectedSubjectId) {
    const subject = getSubjectById(state.selectedSubjectId);
    if (subject) return renderSubjectDetail(container, subject);
    state.selectedSubjectId = null;
  }
  return renderSubjectList(container);
}

function renderSubjectList(container) {
  container.innerHTML = `
    <div class="row-between">
      <div>
        <h1 style="font-size:19px;font-weight:800;">المواد والمصادر</h1>
        <p class="text-xs text-muted">كل دروسك وملفاتك وصوتياتك محفوظة أوفلاين</p>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="add-subject-btn">${icons.plus(16)} مادة جديدة</button>
    </div>

    ${
      state.subjects.length
        ? `<div class="list-stack">
            ${state.subjects
              .map((s) => {
                const lessons = state.lessons.filter((l) => l.subjectId === s.id);
                const sourcesCount = state.sources.filter((f) => f.subjectId === s.id).length;
                const cardsCount = state.flashcards.filter((c) => c.subjectId === s.id).length;
                const pct = computeSubjectMastery(s.id, state);
                const dLeft = daysUntil(s.examDate);
                return `
                  <button type="button" class="subject-card" data-subj-open="${s.id}">
                    <div class="subject-top">
                      <div class="subject-dot" style="background:${escapeHtml(s.color || '#6B9BF2')};height:44px;"></div>
                      <div class="subject-info">
                        <div class="subject-name">${escapeHtml(s.name)}</div>
                        ${s.description ? `<div class="text-xs text-secondary">${escapeHtml(s.description)}</div>` : ''}
                        <div class="subject-meta">
                          <span>${lessons.length} دروس</span>
                          <span>•</span>
                          <span>${sourcesCount} ملف</span>
                          <span>•</span>
                          <span>${cardsCount} بطاقة</span>
                          ${s.examDate ? `<span>•</span><span class="tag ${dLeft !== null && dLeft <= 3 ? 'danger' : 'accent'}">${formatCountdownLabel(dLeft)}</span>` : ''}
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
        : `<div class="empty-state">
             ${icons.book(28)}
             <strong>لسه مفيش مواد مضافة</strong>
             <p>ابدأ بإضافة موادك الدراسية وحدد مواعيد الامتحانات.</p>
             <button type="button" class="btn btn-primary btn-sm" id="add-subject-empty">${icons.plus(16)} إضافة أول مادة</button>
           </div>`
    }
  `;

  container.querySelector('#add-subject-btn')?.addEventListener('click', () => openSubjectForm());
  container.querySelector('#add-subject-empty')?.addEventListener('click', () => openSubjectForm());
  container.querySelectorAll('[data-subj-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedSubjectId = btn.dataset.subjOpen;
      state.selectedLessonId = null;
      rerender();
    });
  });
}

function renderSubjectDetail(container, subject) {
  const lessons = state.lessons.filter((l) => l.subjectId === subject.id);
  const pct = computeSubjectMastery(subject.id, state);
  const dLeft = daysUntil(subject.examDate);
  const weakCount = lessons.filter((l) => l.isWeak).length;

  container.innerHTML = `
    <div class="back-bar">
      <button type="button" class="back-btn" id="subj-back-btn">${icons.chevronRight(18)} كل المواد</button>
      <div class="row">
        <button type="button" class="icon-btn" id="subj-edit-btn" aria-label="تعديل المادة">${icons.edit(17)}</button>
        <button type="button" class="icon-btn" id="subj-del-btn" aria-label="حذف المادة" style="color:var(--danger);">${icons.trash(17)}</button>
      </div>
    </div>

    <section class="surface" style="display:flex;flex-direction:column;gap:12px;">
      <div class="row-between" style="align-items:flex-start;">
        <div>
          <h1 style="font-size:20px;font-weight:800;">${escapeHtml(subject.name)}</h1>
          ${subject.description ? `<p class="text-xs text-secondary">${escapeHtml(subject.description)}</p>` : ''}
        </div>
        <div class="subject-pct" style="font-size:22px;">${pct}%</div>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${pct >= 75 ? 'ok' : pct >= 45 ? '' : 'warn'}" style="width:${pct}%"></div>
      </div>
      <div class="row" style="flex-wrap:wrap;">
        <span class="tag accent">${icons.calendar(12)} ${formatCountdownLabel(dLeft)}</span>
        <span class="tag">${lessons.length} دروس</span>
        ${weakCount ? `<span class="tag danger">${weakCount} نقاط ضعف</span>` : ''}
      </div>
      <div class="grid-2">
        <button type="button" class="btn btn-secondary btn-sm" id="subj-cram-btn">${icons.zap(15)} ليلة الامتحان</button>
        <button type="button" class="btn btn-primary btn-sm" id="subj-add-lesson">${icons.plus(15)} درس جديد</button>
      </div>
    </section>

    <section>
      <div class="section-head">
        <h2 class="section-title">الدروس والملخصات</h2>
      </div>
      ${
        lessons.length
          ? `<div class="list-stack">
              ${lessons
                .map((l) => {
                  const lp = computeLessonMastery(l, state);
                  const srcCount = state.sources.filter((f) => f.lessonId === l.id).length;
                  const voiceCount = state.voiceNotes.filter((v) => v.lessonId === l.id).length;
                  return `
                    <div class="lesson-row" style="padding:12px;">
                      <button type="button" class="lesson-check ${l.completed ? 'done' : ''}" data-toggle-done="${l.id}" aria-label="تحديد كمكتمل">
                        ${icons.check(14)}
                      </button>
                      <button type="button" class="lesson-body" data-open-les="${l.id}" style="text-align:right;">
                        <div class="lesson-title">${escapeHtml(l.title)}</div>
                        <div class="lesson-sub">
                          <span class="tnum fw-700" style="color:${lp >= 75 ? 'var(--success)' : lp >= 45 ? 'var(--accent)' : 'var(--warning)'};">${lp}% إتقان</span>
                          ${l.isWeak ? '<span class="tag danger">نقطة ضعف</span>' : ''}
                          ${l.isImportant ? '<span class="tag warn">مهم</span>' : ''}
                          ${srcCount ? `<span>• ${srcCount} ملف</span>` : ''}
                          ${voiceCount ? `<span>• ${voiceCount} صوت</span>` : ''}
                        </div>
                      </button>
                      <button type="button" class="icon-btn" style="width:34px;height:34px;" data-open-les="${l.id}" aria-label="فتح الدرس">${icons.chevronLeft(16)}</button>
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : `<div class="empty-state">
               <strong>لسه مفيش دروس في المادة دي</strong>
               <p>أضف أول درس وابدأ ترفع ملفاتك وملاحظاتك وتسجيلات فاينمان.</p>
             </div>`
      }
    </section>
  `;

  container.querySelector('#subj-back-btn')?.addEventListener('click', () => {
    state.selectedSubjectId = null;
    rerender();
  });
  container.querySelector('#subj-edit-btn')?.addEventListener('click', () => openSubjectForm(subject));
  container.querySelector('#subj-del-btn')?.addEventListener('click', async () => {
    if (!confirm(`حذف مادة "${subject.name}" بكل دروسها وملفاتها وأسئلتها؟`)) return;
    await db.deleteBySubject(subject.id);
    await reloadState();
    state.selectedSubjectId = null;
    showToast('تم حذف المادة');
    rerender();
  });
  container.querySelector('#subj-cram-btn')?.addEventListener('click', () => openCramMode(subject.id));
  container.querySelector('#subj-add-lesson')?.addEventListener('click', () => openLessonForm(subject.id));

  container.querySelectorAll('[data-toggle-done]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const les = getLessonById(btn.dataset.toggleDone);
      if (!les) return;
      await db.put('lessons', { ...les, completed: !les.completed });
      await reloadState();
      rerender();
    });
  });

  container.querySelectorAll('[data-open-les]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedLessonId = btn.dataset.openLes;
      rerender();
    });
  });
}

function renderLessonDetail(container, lesson) {
  const subject = getSubjectById(lesson.subjectId);
  const mastery = computeLessonMastery(lesson, state);
  const sources = state.sources.filter((s) => s.lessonId === lesson.id);
  const voices = state.voiceNotes.filter((v) => v.lessonId === lesson.id);
  const cards = state.flashcards.filter((c) => c.lessonId === lesson.id);
  const questions = state.questions.filter((q) => q.lessonId === lesson.id);
  const laws = Array.isArray(lesson.laws) ? lesson.laws : [];

  container.innerHTML = `
    <div class="back-bar">
      <button type="button" class="back-btn" id="les-back-btn">${icons.chevronRight(18)} ${escapeHtml(subject?.name || 'رجوع')}</button>
      <div class="row">
        <button type="button" class="icon-btn" id="les-edit-btn" aria-label="تعديل الدرس">${icons.edit(17)}</button>
        <button type="button" class="icon-btn" id="les-del-btn" aria-label="حذف الدرس" style="color:var(--danger);">${icons.trash(17)}</button>
      </div>
    </div>

    <section class="surface" style="display:flex;flex-direction:column;gap:12px;">
      <div class="row-between" style="align-items:flex-start;">
        <div style="flex:1;">
          <h1 style="font-size:18.5px;font-weight:800;line-height:1.3;">${escapeHtml(lesson.title)}</h1>
          ${lesson.summary ? `<p class="text-xs text-secondary" style="margin-top:4px;">${escapeHtml(lesson.summary)}</p>` : ''}
        </div>
        <div class="subject-pct" style="font-size:20px;">${mastery}%</div>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${mastery >= 75 ? 'ok' : mastery >= 45 ? '' : 'warn'}" style="width:${mastery}%"></div>
      </div>
      <div class="row" style="flex-wrap:wrap;">
        <button type="button" class="chip ${lesson.completed ? 'active' : ''}" id="les-toggle-complete">${icons.check(13)} ${lesson.completed ? 'مكتمل' : 'تحديد كمكتمل'}</button>
        <button type="button" class="chip ${lesson.isWeak ? 'active' : ''}" id="les-toggle-weak" style="${lesson.isWeak ? 'color:var(--danger);border-color:rgba(224,108,108,.4);background:var(--danger-soft);' : ''}">${icons.alert(13)} نقطة ضعف</button>
        <button type="button" class="chip ${lesson.isImportant ? 'active' : ''}" id="les-toggle-imp" style="${lesson.isImportant ? 'color:var(--warning);border-color:rgba(217,164,82,.4);background:var(--warning-soft);' : ''}">${icons.star(13)} مهم للامتحان</button>
      </div>
      <div class="grid-2">
        <button type="button" class="btn btn-secondary btn-sm" id="les-play-fc">${icons.layers(15)} بطاقات (${cards.length})</button>
        <button type="button" class="btn btn-secondary btn-sm" id="les-play-quiz">${icons.help(15)} اختبر نفسك (${questions.length})</button>
      </div>
    </section>

    <!-- Grounded Notes -->
    <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
      <div class="row-between">
        <h2 class="section-title">${icons.file(16)} الملاحظات والملخص (مبني على مصادرك)</h2>
        <button type="button" class="btn btn-ghost btn-sm" id="les-extract-btn" style="color:var(--accent);">${icons.sparkles(14)} استخراج بطاقات</button>
      </div>
      <textarea id="les-notes-area" class="textarea" rows="6" placeholder="اكتب ملخصك مع رقم الصفحة (مثلاً: مرجع الكتاب ص ١٤) — كل تعريف بصيغة 'المصطلح: التعريف' أو قانون فيه '=' تقدر تستخرج منه بطاقات فوراً أوفلاين!">${escapeHtml(lesson.notes || '')}</textarea>
      <button type="button" class="btn btn-primary btn-sm" id="les-save-notes">حفظ الملاحظات</button>
    </section>

    <!-- Key Laws / Formulas -->
    <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
      <div class="row-between">
        <h2 class="section-title">${icons.formula(16)} القوانين والنقاط المهمة</h2>
        <span class="tag accent">تظهر في ليلة الامتحان</span>
      </div>
      <div class="list-stack" id="les-laws-list">
        ${
          laws.length
            ? laws
                .map(
                  (law, idx) => `
                  <div class="law-item">
                    <span class="law-formula" dir="${getFormulaDir(law)}" style="flex:1;">${escapeHtml(law)}</span>
                    <button type="button" class="btn-ghost" data-del-law="${idx}" aria-label="حذف القانون" style="padding:4px;color:var(--text-muted);">${icons.x(15)}</button>
                  </div>
                `
                )
                .join('')
            : `<p class="text-xs text-muted">أضف أهم القوانين أو التعاريف هنا عشان تظهرلك بضغطة واحدة ليلة الامتحان.</p>`
        }
      </div>
      <div class="row">
        <input id="les-new-law" class="input" type="text" placeholder="مثال: V = I × R أو قانون مهم..." style="flex:1;" />
        <button type="button" class="btn btn-secondary btn-sm" id="les-add-law" aria-label="إضافة قانون" style="min-height:44px;">${icons.plus(16)}</button>
      </div>
    </section>

    <!-- Source Files (PDF, Images, Text) -->
    <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
      <div class="row-between">
        <h2 class="section-title">${icons.upload(16)} المصادر والملفات (${sources.length})</h2>
        <button type="button" class="btn btn-secondary btn-sm" id="les-upload-btn">${icons.plus(15)} إرفاق ملف</button>
        <input id="les-file-input" type="file" accept=".pdf,image/*,.txt,.md,text/plain" class="hide" multiple />
      </div>
      ${
        sources.length
          ? `<div class="list-stack">
              ${sources
                .map((src) => {
                  const isImg = (src.mimeType || '').startsWith('image/');
                  return `
                    <div class="source-item">
                      <div class="source-icon">${isImg ? icons.image(17) : icons.file(17)}</div>
                      <button type="button" class="source-info" data-view-src="${src.id}" style="text-align:right;">
                        <div class="source-name">${escapeHtml(src.name)}</div>
                        <div class="source-meta">${formatBytes(src.size)} • محفوظ محلياً</div>
                      </button>
                      <button type="button" class="icon-btn" style="width:34px;height:34px;" data-view-src="${src.id}" aria-label="عرض">${icons.eye(15)}</button>
                      <button type="button" class="icon-btn" style="width:34px;height:34px;color:var(--danger);" data-del-src="${src.id}" aria-label="حذف">${icons.trash(15)}</button>
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : `<p class="text-xs text-muted">ارفع ملفات PDF أو صور السبورة/الملزمة أو ملفات نصية وتُحفظ على موبايلك أوفلاين.</p>`
      }
    </section>

    <!-- Feynman Technique Voice Notes -->
    <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
      <div class="row-between">
        <h2 class="section-title">${icons.mic(16)} تقنية فاينمان (اشرح بصوتك)</h2>
        <span class="tag ok">${voices.length} تسجيل</span>
      </div>
      <p class="text-xs text-muted">اشرح فكرة الدرس ببساطة بصوتك في ٣٠ ثانية — لو عرفت تشرحها، تبقى فهمتها ١٠٠%.</p>
      <div class="voice-recorder">
        <div>
          <strong id="rec-status" style="font-size:13px;">اضغط للتسجيل الصوتي</strong>
          <div id="rec-timer" class="text-xs text-muted tnum">00:00</div>
        </div>
        <button type="button" class="rec-btn" id="les-rec-btn" aria-label="بدء أو إيقاف التسجيل">${icons.mic(20)}</button>
      </div>
      ${
        voices.length
          ? `<div class="list-stack">
              ${voices
                .map((v) => {
                  const audioUrl = v.blob ? registerBlobUrl(v.blob) : '';
                  return `
                    <div class="voice-item">
                      <div class="row-between">
                        <strong style="font-size:12.5px;">${escapeHtml(v.title || 'شرح فاينمان')}</strong>
                        <div class="row">
                          <span class="text-xs text-muted tnum">${formatTimer(v.durationSec || 0)}</span>
                          <button type="button" class="btn-ghost" data-del-voice="${v.id}" style="padding:4px;color:var(--danger);">${icons.trash(14)}</button>
                        </div>
                      </div>
                      ${audioUrl ? `<audio controls preload="metadata" src="${audioUrl}"></audio>` : '<span class="text-xs text-muted">تعذر قراءة الملف الصوتي</span>'}
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : ''
      }
    </section>
  `;

  container.querySelector('#les-back-btn')?.addEventListener('click', () => {
    stopActiveRecording();
    state.selectedLessonId = null;
    rerender();
  });
  container.querySelector('#les-edit-btn')?.addEventListener('click', () => openLessonForm(lesson.subjectId, lesson));
  container.querySelector('#les-del-btn')?.addEventListener('click', async () => {
    if (!confirm(`حذف درس "${lesson.title}" وكل مرفقاته؟`)) return;
    stopActiveRecording();
    await db.deleteByLesson(lesson.id);
    await reloadState();
    state.selectedLessonId = null;
    showToast('تم حذف الدرس');
    rerender();
  });

  const toggleFlag = async (field) => {
    await db.put('lessons', { ...lesson, [field]: !lesson[field] });
    await reloadState();
    rerender();
  };
  container.querySelector('#les-toggle-complete')?.addEventListener('click', () => toggleFlag('completed'));
  container.querySelector('#les-toggle-weak')?.addEventListener('click', () => toggleFlag('isWeak'));
  container.querySelector('#les-toggle-imp')?.addEventListener('click', () => toggleFlag('isImportant'));

  container.querySelector('#les-play-fc')?.addEventListener('click', () => {
    if (!cards.length) {
      showToast('لسه مفيش بطاقات للدرس ده — جرب زر "استخراج بطاقات"!');
      return;
    }
    openFlashcardPlayer(cards);
  });
  container.querySelector('#les-play-quiz')?.addEventListener('click', () => {
    if (!questions.length) {
      showToast('لسه مفيش أسئلة للدرس ده — أضفها من تبويب المذاكرة.');
      return;
    }
    openQuizRunner(questions, { mode: 'quiz', title: `اختبار: ${lesson.title}` });
  });

  container.querySelector('#les-save-notes')?.addEventListener('click', async () => {
    const notes = container.querySelector('#les-notes-area').value;
    await db.put('lessons', { ...lesson, notes });
    await reloadState();
    showToast('تم حفظ الملاحظات أوفلاين', 'ok');
    rerender();
  });

  // Offline Smart Extractor
  container.querySelector('#les-extract-btn')?.addEventListener('click', async () => {
    const noteText = container.querySelector('#les-notes-area').value;
    const sourcesText = sources.map((s) => s.extractedText || '').join('\n');
    const result = extractSmartStudyItems(`${noteText}\n${sourcesText}`);
    if (!result.cards.length && !result.laws.length) {
      showToast('اكتب سطور فيها "المصطلح: التعريف" أو معادلات فيها "=" لاستخراج البطاقات تلقائياً');
      return;
    }
    openSheet({
      title: 'استخراج تلقائي أوفلاين',
      html: `
        <p class="text-xs text-secondary">تم اكتشاف ${result.cards.length} بطاقة مقترحة و ${result.laws.length} قانون من ملاحظاتك وملفاتك النصية.</p>
        <div class="list-stack" style="max-height:46dvh;overflow-y:auto;">
          ${result.cards
            .map(
              (c, i) => `
              <label class="surface-elev" style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;">
                <input type="checkbox" checked data-ext-card="${i}" style="margin-top:4px;accent-color:var(--accent);" />
                <div style="font-size:12.5px;">
                  <strong>${escapeHtml(c.front)}</strong>
                  <div class="text-secondary">${escapeHtml(c.back)}</div>
                </div>
              </label>
            `
            )
            .join('')}
        </div>
        <button type="button" class="btn btn-primary btn-block" id="ext-save-btn">إضافة البطاقات المحددة للدرس</button>
      `,
      onMount(body, close) {
        body.querySelector('#ext-save-btn')?.addEventListener('click', async () => {
          const checked = [...body.querySelectorAll('[data-ext-card]:checked')].map((el) => result.cards[Number(el.dataset.extCard)]);
          const now = Date.now();
          const newCards = checked.map((c) => ({
            id: uid('fc'),
            subjectId: lesson.subjectId,
            lessonId: lesson.id,
            front: c.front,
            back: c.back,
            easeFactor: 2.5,
            intervalDays: 0,
            repetitions: 0,
            lastRating: null,
            nextReviewAt: now,
            createdAt: now,
          }));
          await db.putMany('flashcards', newCards);
          if (result.laws.length) {
            const mergedLaws = Array.from(new Set([...(lesson.laws || []), ...result.laws]));
            await db.put('lessons', { ...lesson, laws: mergedLaws });
          }
          await reloadState();
          showToast(`تمت إضافة ${newCards.length} بطاقة جاهزة للمراجعة`, 'ok');
          close();
          rerender();
        });
      },
    });
  });

  // Laws add/remove
  container.querySelector('#les-add-law')?.addEventListener('click', async () => {
    const inp = container.querySelector('#les-new-law');
    const val = inp.value.trim();
    if (!val) return;
    await db.put('lessons', { ...lesson, laws: [...laws, val] });
    await reloadState();
    showToast('تمت إضافة القانون لليلة الامتحان', 'ok');
    rerender();
  });
  container.querySelectorAll('[data-del-law]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.delLaw);
      const next = laws.filter((_, i) => i !== idx);
      await db.put('lessons', { ...lesson, laws: next });
      await reloadState();
      rerender();
    });
  });

  // Source File Upload
  const fileInput = container.querySelector('#les-file-input');
  container.querySelector('#les-upload-btn')?.addEventListener('click', () => fileInput?.click());
  fileInput?.addEventListener('change', async () => {
    const files = Array.from(fileInput.files || []);
    if (!files.length) return;
    for (const file of files) {
      let extractedText = '';
      if ((file.type || '').startsWith('text/') || /\.(txt|md)$/i.test(file.name)) {
        try {
          extractedText = await file.text();
        } catch {
          extractedText = '';
        }
      }
      await db.put('sources', {
        id: uid('src'),
        subjectId: lesson.subjectId,
        lessonId: lesson.id,
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        blob: file,
        extractedText,
        createdAt: Date.now(),
      });
    }
    await reloadState();
    showToast(`تم حفظ ${files.length} ملف أوفلاين`, 'ok');
    rerender();
  });

  container.querySelectorAll('[data-view-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = sources.find((s) => s.id === btn.dataset.viewSrc);
      if (src) openSourceViewer(src);
    });
  });
  container.querySelectorAll('[data-del-src]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('حذف الملف من التطبيق؟')) return;
      await db.delete('sources', btn.dataset.delSrc);
      await reloadState();
      rerender();
    });
  });

  // Feynman Voice Recording
  const recBtn = container.querySelector('#les-rec-btn');
  const recStatus = container.querySelector('#rec-status');
  const recTimerEl = container.querySelector('#rec-timer');

  recBtn?.addEventListener('click', async () => {
    if (activeRecorder && activeRecorder.state === 'recording') {
      stopActiveRecording();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('التسجيل الصوتي غير مدعوم على المتصفح ده', 'error');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const recorder = new MediaRecorder(stream);
      activeRecorder = recorder;
      recSeconds = 0;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recTimer) {
          clearInterval(recTimer);
          recTimer = null;
        }
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size > 0) {
          await db.put('voiceNotes', {
            id: uid('vc'),
            subjectId: lesson.subjectId,
            lessonId: lesson.id,
            title: `شرح فاينمان #${voices.length + 1}`,
            durationSec: recSeconds,
            mimeType: blob.type,
            blob,
            createdAt: Date.now(),
          });
          await reloadState();
          showToast('تم حفظ تسجيل فاينمان أوفلاين', 'ok');
        }
        activeRecorder = null;
        rerender();
      };

      recorder.start();
      recBtn.classList.add('recording');
      recBtn.innerHTML = icons.stop(18);
      recStatus.textContent = 'جارٍ التسجيل... اضغط للإيقاف';
      recTimer = setInterval(() => {
        recSeconds++;
        recTimerEl.textContent = formatTimer(recSeconds);
      }, 1000);
    } catch {
      showToast('اسمح بالوصول للميكروفون عشان تسجل شرحك', 'error');
    }
  });

  container.querySelectorAll('[data-del-voice]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('حذف التسجيل الصوتي؟')) return;
      await db.delete('voiceNotes', btn.dataset.delVoice);
      await reloadState();
      rerender();
    });
  });
}

export function openSubjectForm(existing = null) {
  let chosenColor = existing?.color || SUBJECT_COLORS[0];
  openSheet({
    title: existing ? 'تعديل المادة' : 'إضافة مادة جديدة',
    html: `
      <div class="field">
        <label for="sf-name">اسم المادة</label>
        <input id="sf-name" class="input" type="text" placeholder="مثال: الفيزياء، التفاضل، التشريح..." value="${escapeHtml(existing?.name || '')}" />
      </div>
      <div class="field">
        <label for="sf-desc">وصف مختصر (اختياري)</label>
        <input id="sf-desc" class="input" type="text" placeholder="مثال: الباب الأول والثاني" value="${escapeHtml(existing?.description || '')}" />
      </div>
      <div class="grid-2">
        <div class="field">
          <label for="sf-date">تاريخ الامتحان</label>
          <input id="sf-date" class="input" type="date" value="${escapeHtml(existing?.examDate || '')}" />
        </div>
        <div class="field">
          <label for="sf-mins">دقائق يومياً</label>
          <input id="sf-mins" class="input tnum" type="number" min="15" max="300" value="${existing?.dailyTargetMins || 45}" />
        </div>
      </div>
      <div class="field">
        <label>لون المادة</label>
        <div class="color-swatches">
          ${SUBJECT_COLORS.map((c) => `<button type="button" class="swatch ${c === chosenColor ? 'active' : ''}" data-color="${c}" style="background:${c};" aria-label="${c}"></button>`).join('')}
        </div>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="sf-save">${existing ? 'حفظ التعديلات' : 'إضافة المادة'}</button>
    `,
    onMount(body, close) {
      body.querySelectorAll('[data-color]').forEach((sw) => {
        sw.addEventListener('click', () => {
          chosenColor = sw.dataset.color;
          body.querySelectorAll('[data-color]').forEach((x) => x.classList.remove('active'));
          sw.classList.add('active');
        });
      });
      body.querySelector('#sf-save')?.addEventListener('click', async () => {
        const name = body.querySelector('#sf-name').value.trim();
        if (!name) {
          showToast('اكتب اسم المادة الأول', 'error');
          return;
        }
        const record = {
          id: existing?.id || uid('subj'),
          name,
          description: body.querySelector('#sf-desc').value.trim(),
          examDate: body.querySelector('#sf-date').value || '',
          dailyTargetMins: Number(body.querySelector('#sf-mins').value) || 45,
          color: chosenColor,
          createdAt: existing?.createdAt || Date.now(),
        };
        await db.put('subjects', record);
        // Auto-refresh study plan if exam date is set
        if (record.examDate) {
          const allLessons = await db.getAll('lessons');
          const oldPlans = (await db.getAll('studyPlan')).filter((p) => p.subjectId === record.id);
          for (const op of oldPlans) await db.delete('studyPlan', op.id);
          const nextPlan = generateSubjectPlan(record, allLessons);
          await db.putMany('studyPlan', nextPlan);
        }
        await reloadState();
        showToast(existing ? 'تم تعديل المادة' : 'تمت إضافة المادة', 'ok');
        close();
        rerender();
      });
    },
  });
}

function openLessonForm(subjectId, existing = null) {
  openSheet({
    title: existing ? 'تعديل الدرس' : 'إضافة درس جديد',
    html: `
      <div class="field">
        <label for="lf-title">عنوان الدرس</label>
        <input id="lf-title" class="input" type="text" placeholder="مثال: الحث الكهرومغناطيسي" value="${escapeHtml(existing?.title || '')}" />
      </div>
      <div class="field">
        <label for="lf-summary">ملخص في سطر</label>
        <textarea id="lf-summary" class="textarea" rows="3" placeholder="أهم فكرة في الدرس...">${escapeHtml(existing?.summary || '')}</textarea>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="lf-save">${existing ? 'حفظ التعديلات' : 'إضافة الدرس'}</button>
    `,
    onMount(body, close) {
      body.querySelector('#lf-save')?.addEventListener('click', async () => {
        const title = body.querySelector('#lf-title').value.trim();
        if (!title) {
          showToast('اكتب عنوان الدرس', 'error');
          return;
        }
        const count = state.lessons.filter((l) => l.subjectId === subjectId).length;
        const record = {
          id: existing?.id || uid('les'),
          subjectId,
          title,
          summary: body.querySelector('#lf-summary').value.trim(),
          notes: existing?.notes || '',
          laws: existing?.laws || [],
          isImportant: existing?.isImportant ?? false,
          isWeak: existing?.isWeak ?? false,
          completed: existing?.completed ?? false,
          order: existing?.order ?? count + 1,
          createdAt: existing?.createdAt || Date.now(),
        };
        await db.put('lessons', record);
        await reloadState();
        showToast(existing ? 'تم تحديث الدرس' : 'تمت إضافة الدرس', 'ok');
        close();
        rerender();
      });
    },
  });
}
