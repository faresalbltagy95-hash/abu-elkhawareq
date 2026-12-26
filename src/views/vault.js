import {
  state,
  rerender,
  reloadState,
  openOverlay,
  openSheet,
  showToast,
  getQuestionById,
  getSubjectById,
  getLessonById,
} from '../appState.js';
import { db } from '../db.js';
import { icons } from '../icons.js';
import { escapeHtml, getFormulaDir, truncateText } from '../utils.js';
import { openFlashcardPlayer, openQuizRunner } from './study.js';

export function renderVault(container) {
  const filter = state.vaultFilter;
  const sFilter = state.vaultSubjectFilter;

  const list = state.mistakes.filter((m) => {
    if (filter !== 'all' && m.status !== filter) return false;
    if (sFilter !== 'all' && m.subjectId !== sFilter) return false;
    return true;
  });

  const activeCount = state.mistakes.filter((m) => m.status === 'active').length;

  container.innerHTML = `
    <div class="row-between">
      <div>
        <h1 style="font-size:19px;font-weight:800;">خزنة الأخطاء</h1>
        <p class="text-xs text-muted">كل غلطة محفوظة بسببها عشان متتكررش في الامتحان</p>
      </div>
      <span class="tag ${activeCount ? 'danger' : 'ok'} tnum">${activeCount} نشط</span>
    </div>

    <button type="button" class="cram-cta" id="vault-cram-btn">
      <div class="cram-cta-icon">${icons.zap(20)}</div>
      <div class="cram-cta-text">
        <strong>تشغيل وضع ليلة الامتحان</strong>
        <span>يعرض القوانين + نقاط الضعف + الأخطاء فقط</span>
      </div>
      ${icons.chevronLeft(18)}
    </button>

    <div class="segmented">
      <button type="button" class="seg-btn ${filter === 'active' ? 'active' : ''}" data-vf="active">محتاج مراجعة</button>
      <button type="button" class="seg-btn ${filter === 'resolved' ? 'active' : ''}" data-vf="resolved">تم إتقانها</button>
      <button type="button" class="seg-btn ${filter === 'all' ? 'active' : ''}" data-vf="all">الكل</button>
    </div>

    <div class="chip-row">
      <button type="button" class="chip ${sFilter === 'all' ? 'active' : ''}" data-vsf="all">كل المواد</button>
      ${state.subjects
        .map((s) => `<button type="button" class="chip ${sFilter === s.id ? 'active' : ''}" data-vsf="${s.id}">${escapeHtml(s.name)}</button>`)
        .join('')}
    </div>

    ${
      list.some((m) => m.status === 'active')
        ? `<button type="button" class="btn btn-primary btn-block btn-sm" id="vault-retest-all">
             ${icons.rotate(15)} إعادة اختبار الأخطاء النشطة الآن
           </button>`
        : ''
    }

    ${
      list.length
        ? `<div class="list-stack">
            ${list
              .map((m) => {
                const q = getQuestionById(m.questionId);
                const subj = getSubjectById(m.subjectId);
                const les = getLessonById(m.lessonId);
                if (!q) return '';
                return `
                  <article class="mistake-card">
                    <div class="row-between">
                      <div class="row" style="flex-wrap:wrap;">
                        <span class="tag accent">${escapeHtml(subj?.name || '')}</span>
                        ${les ? `<span class="tag">${escapeHtml(les.title)}</span>` : ''}
                        <span class="tag ${m.status === 'active' ? 'danger' : 'ok'}">${m.status === 'active' ? `تكرر ${m.count || 1}×` : 'متقن'}</span>
                      </div>
                      <button type="button" class="btn-ghost" data-mdel="${m.id}" style="padding:4px;color:var(--text-muted);" aria-label="حذف">${icons.trash(14)}</button>
                    </div>
                    <strong style="font-size:14px;line-height:1.5;">${escapeHtml(q.prompt)}</strong>
                    <div class="text-xs text-muted">
                      إجابتك السابقة: <span style="color:var(--danger);">${escapeHtml(m.selectedAnswer || '—')}</span>
                      • الصح: <span style="color:var(--success);">${escapeHtml(q.correctAnswer)}</span>
                    </div>
                    ${
                      m.mistakeReason
                        ? `<div class="mistake-reason-box"><strong>سبب الغلطة:</strong> ${escapeHtml(m.mistakeReason)}</div>`
                        : `<div class="text-xs text-muted">لم تضف سبب الغلطة بعد.</div>`
                    }
                    <div class="row" style="flex-wrap:wrap;">
                      <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-mreason="${m.id}">${icons.edit(14)} ${m.mistakeReason ? 'تعديل السبب' : 'اكتب السبب'}</button>
                      <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-mretry="${m.id}">${icons.rotate(14)} أعد المحاولة</button>
                      <button type="button" class="btn ${m.status === 'active' ? 'btn-success' : 'btn-secondary'} btn-sm" data-mtoggle="${m.id}">
                        ${icons.check(14)} ${m.status === 'active' ? 'أتقنته' : 'إرجاع'}
                      </button>
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>`
        : `<div class="empty-state">
             ${icons.shield(28)}
             <strong>${filter === 'active' ? 'مفيش أخطاء نشطة — عاش!' : 'مفيش عناصر هنا'}</strong>
             <p>أي سؤال تغلط فيه أثناء الحل أو الامتحان التجريبي هيتحفظ هنا تلقائياً.</p>
           </div>`
    }
  `;

  container.querySelector('#vault-cram-btn')?.addEventListener('click', () => openCramMode(sFilter));
  container.querySelectorAll('[data-vf]').forEach((b) => {
    b.addEventListener('click', () => {
      state.vaultFilter = b.dataset.vf;
      rerender();
    });
  });
  container.querySelectorAll('[data-vsf]').forEach((b) => {
    b.addEventListener('click', () => {
      state.vaultSubjectFilter = b.dataset.vsf;
      rerender();
    });
  });

  container.querySelector('#vault-retest-all')?.addEventListener('click', () => {
    const qs = list
      .filter((m) => m.status === 'active')
      .map((m) => getQuestionById(m.questionId))
      .filter(Boolean);
    if (qs.length) openQuizRunner(qs, { mode: 'cram', title: 'اختبار خزنة الأخطاء' });
  });

  container.querySelectorAll('[data-mretry]').forEach((b) => {
    b.addEventListener('click', () => {
      const m = state.mistakes.find((x) => x.id === b.dataset.mretry);
      const q = m && getQuestionById(m.questionId);
      if (q) openQuizRunner([q], { mode: 'cram', title: 'إعادة اختبار السؤال' });
    });
  });

  container.querySelectorAll('[data-mtoggle]').forEach((b) => {
    b.addEventListener('click', async () => {
      const m = state.mistakes.find((x) => x.id === b.dataset.mtoggle);
      if (!m) return;
      await db.put('mistakes', { ...m, status: m.status === 'active' ? 'resolved' : 'active' });
      await reloadState();
      rerender();
    });
  });

  container.querySelectorAll('[data-mdel]').forEach((b) => {
    b.addEventListener('click', async () => {
      await db.delete('mistakes', b.dataset.mdel);
      await reloadState();
      rerender();
    });
  });

  container.querySelectorAll('[data-mreason]').forEach((b) => {
    b.addEventListener('click', () => {
      const m = state.mistakes.find((x) => x.id === b.dataset.mreason);
      if (!m) return;
      openSheet({
        title: 'سبب الغلطة عشان متتكررش',
        html: `
          <div class="field">
            <label for="mr-input">إيه اللي لخبطك في السؤال ده؟</label>
            <textarea id="mr-input" class="textarea" rows="3" placeholder="مثال: نسيت أحول الوحدات أو اتلخبطت بين القانونين...">${escapeHtml(m.mistakeReason || '')}</textarea>
          </div>
          <button type="button" class="btn btn-primary btn-block" id="mr-save">حفظ الملاحظة</button>
        `,
        onMount(body, close) {
          body.querySelector('#mr-save')?.addEventListener('click', async () => {
            await db.put('mistakes', { ...m, mistakeReason: body.querySelector('#mr-input').value.trim() });
            await reloadState();
            showToast('تم حفظ سبب الغلطة', 'ok');
            close();
            rerender();
          });
        },
      });
    });
  });
}

/**
 * Fullscreen Cram Mode («وضع ليلة الامتحان»)
 * One unified zero-distraction screen: Important Laws + Weak Lessons + Unresolved Mistakes + Hard Flashcards
 */
export function openCramMode(subjectFilter = 'all') {
  const bySubj = (item) => subjectFilter === 'all' || item.subjectId === subjectFilter;
  const weakLessons = state.lessons.filter((l) => bySubj(l) && l.isWeak);
  const lawsEntries = [];
  state.lessons.filter(bySubj).forEach((l) => {
    (l.laws || []).forEach((law) => {
      lawsEntries.push({ law, lessonTitle: l.title, subjectName: getSubjectById(l.subjectId)?.name || '' });
    });
  });
  const activeMistakes = state.mistakes.filter((m) => bySubj(m) && m.status === 'active');
  const hardCards = state.flashcards.filter(
    (c) => bySubj(c) && (c.lastRating === 0 || c.lastRating === 1 || (c.intervalDays || 0) === 0)
  );
  const subjName = subjectFilter === 'all' ? 'كل المواد' : getSubjectById(subjectFilter)?.name || '';

  openOverlay({
    title: 'وضع ليلة الامتحان',
    subtitle: `${subjName} • تركيز صافي بدون تشتيت`,
    html: `
      <div class="stat-strip">
        <div class="stat-tile">
          <div class="stat-num accent">${lawsEntries.length}</div>
          <div class="stat-lbl">قوانين مهمة</div>
        </div>
        <div class="stat-tile">
          <div class="stat-num warn">${weakLessons.length}</div>
          <div class="stat-lbl">نقاط ضعف</div>
        </div>
        <div class="stat-tile">
          <div class="stat-num" style="color:var(--danger);">${activeMistakes.length}</div>
          <div class="stat-lbl">أخطاء نشطة</div>
        </div>
      </div>

      <div class="grid-2">
        <button type="button" class="btn btn-primary btn-sm" id="cram-quiz-btn" ${!activeMistakes.length ? 'disabled style="opacity:.45;"' : ''}>
          ${icons.rotate(14)} اختبر أخطائي (${activeMistakes.length})
        </button>
        <button type="button" class="btn btn-secondary btn-sm" id="cram-fc-btn" ${!hardCards.length ? 'disabled style="opacity:.45;"' : ''}>
          ${icons.layers(14)} البطاقات الصعبة (${hardCards.length})
        </button>
      </div>

      ${
        lawsEntries.length
          ? `<section class="surface" style="display:flex;flex-direction:column;gap:8px;">
               <h2 class="section-title">${icons.formula(16)} ورقة القوانين السريعة</h2>
               ${lawsEntries
                 .map(
                   (e) => `
                   <div class="law-item" style="flex-direction:column;align-items:stretch;gap:3px;">
                     <span class="law-formula" dir="${getFormulaDir(e.law)}" style="font-size:14px;">${escapeHtml(e.law)}</span>
                     <span class="text-xs text-muted">${escapeHtml(e.subjectName)} • ${escapeHtml(e.lessonTitle)}</span>
                   </div>
                 `
                 )
                 .join('')}
             </section>`
          : ''
      }

      ${
        weakLessons.length
          ? `<section class="surface" style="display:flex;flex-direction:column;gap:8px;">
               <h2 class="section-title" style="color:var(--danger);">${icons.alert(16)} دروس محددة كنقاط ضعف</h2>
               ${weakLessons
                 .map(
                   (l) => `
                   <button type="button" class="lesson-row" data-cram-les="${l.id}" data-cram-subj="${l.subjectId}">
                     <div class="lesson-body">
                       <div class="lesson-title">${escapeHtml(l.title)}</div>
                       <div class="lesson-sub">${escapeHtml(getSubjectById(l.subjectId)?.name || '')} • ${escapeHtml(truncateText(l.summary || '', 72))}</div>
                     </div>
                     ${icons.chevronLeft(16)}
                   </button>
                 `
                 )
                 .join('')}
             </section>`
          : ''
      }

      ${
        activeMistakes.length
          ? `<section class="surface" style="display:flex;flex-direction:column;gap:8px;">
               <h2 class="section-title" style="color:var(--warning);">${icons.shield(16)} تذكير بأخطائك السابقة</h2>
               ${activeMistakes
                 .map((m) => {
                   const q = getQuestionById(m.questionId);
                   if (!q) return '';
                   return `
                     <div class="surface-elev" style="display:flex;flex-direction:column;gap:4px;">
                       <strong style="font-size:13px;">${escapeHtml(q.prompt)}</strong>
                       <div class="text-xs" style="color:var(--success);">الصح: ${escapeHtml(q.correctAnswer)}</div>
                       ${m.mistakeReason ? `<div class="text-xs" style="color:var(--warning);">انتبه: ${escapeHtml(m.mistakeReason)}</div>` : ''}
                     </div>
                   `;
                 })
                 .join('')}
             </section>`
          : ''
      }

      ${
        !lawsEntries.length && !weakLessons.length && !activeMistakes.length
          ? `<div class="empty-state"><strong>ملخصك جاهز ورايق!</strong><p>أضف قوانين لدروسك أو علم على الدروس الصعبة عشان تظهر هنا ليلة الامتحان.</p></div>`
          : ''
      }
    `,
    onMount(body, close) {
      body.querySelector('#cram-quiz-btn')?.addEventListener('click', () => {
        const qs = activeMistakes.map((m) => getQuestionById(m.questionId)).filter(Boolean);
        close();
        if (qs.length) openQuizRunner(qs, { mode: 'cram', title: 'اختبار ليلة الامتحان' });
      });
      body.querySelector('#cram-fc-btn')?.addEventListener('click', () => {
        close();
        if (hardCards.length) openFlashcardPlayer(hardCards);
      });
      body.querySelectorAll('[data-cram-les]').forEach((b) => {
        b.addEventListener('click', () => {
          close();
          state.tab = 'subjects';
          state.selectedSubjectId = b.dataset.cramSubj;
          state.selectedLessonId = b.dataset.cramLes;
          rerender();
        });
      });
    },
  });
}
