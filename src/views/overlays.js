import {
  state,
  openOverlay,
  openSheet,
  reloadState,
  rerender,
  showToast,
  registerBlobUrl,
  getSubjectById,
} from '../appState.js';
import { db, exportFullBackup, importFullBackup } from '../db.js';
import { icons } from '../icons.js';
import { escapeHtml, formatBytes, normalizeArabic, truncateText } from '../utils.js';
import { seedInitialDataIfNeeded } from '../seed.js';

export function openGlobalSearch() {
  openOverlay({
    title: 'البحث الفوري في كل المواد',
    subtitle: 'دروس • ملاحظات • قوانين • مصادر • أسئلة • فلاش كاردز',
    html: `
      <div class="field">
        <input id="gsearch-input" class="input" type="search" placeholder="ابحث عن قانون، مصطلح، درس، أو صفحة..." autocomplete="off" autofocus />
      </div>
      <div id="gsearch-results" class="list-stack"></div>
    `,
    onMount(body, close) {
      const input = body.querySelector('#gsearch-input');
      const resultsEl = body.querySelector('#gsearch-results');

      const renderResults = () => {
        const raw = input.value.trim();
        if (!raw) {
          resultsEl.innerHTML = `
            <div class="empty-state">
              ${icons.search(26)}
              <strong>ابحث في ثانية ومن غير نت</strong>
              <p>اكتب أي كلمة زي "رنين" أو "كيرشوف" أو "DNA" أو "AUG".</p>
            </div>
          `;
          return;
        }
        const q = normalizeArabic(raw);
        const hits = [];

        state.lessons.forEach((l) => {
          const hay = normalizeArabic(`${l.title} ${l.summary} ${l.notes} ${(l.laws || []).join(' ')}`);
          if (hay.includes(q)) {
            hits.push({
              kind: 'درس / ملاحظة',
              title: l.title,
              sub: getSubjectById(l.subjectId)?.name || '',
              snippet: truncateText(l.summary || l.notes || '', 88),
              action: () => {
                close();
                state.tab = 'subjects';
                state.selectedSubjectId = l.subjectId;
                state.selectedLessonId = l.id;
                rerender();
              },
            });
          }
        });

        state.sources.forEach((s) => {
          const hay = normalizeArabic(`${s.name} ${s.extractedText || ''}`);
          if (hay.includes(q)) {
            hits.push({
              kind: 'مصدر / ملف',
              title: s.name,
              sub: getSubjectById(s.subjectId)?.name || '',
              snippet: truncateText(s.extractedText || formatBytes(s.size), 88),
              action: () => {
                close();
                openSourceViewer(s);
              },
            });
          }
        });

        state.flashcards.forEach((c) => {
          const hay = normalizeArabic(`${c.front} ${c.back}`);
          if (hay.includes(q)) {
            hits.push({
              kind: 'فلاش كارد',
              title: c.front,
              sub: getSubjectById(c.subjectId)?.name || '',
              snippet: truncateText(c.back, 88),
              action: () => {
                close();
                state.tab = 'study';
                state.studySubTab = 'flashcards';
                rerender();
              },
            });
          }
        });

        state.questions.forEach((qu) => {
          const hay = normalizeArabic(`${qu.prompt} ${qu.correctAnswer} ${qu.explanation}`);
          if (hay.includes(q)) {
            hits.push({
              kind: 'سؤال',
              title: qu.prompt,
              sub: getSubjectById(qu.subjectId)?.name || '',
              snippet: `الإجابة: ${qu.correctAnswer}`,
              action: () => {
                close();
                state.tab = 'study';
                state.studySubTab = 'quiz';
                rerender();
              },
            });
          }
        });

        if (!hits.length) {
          resultsEl.innerHTML = `<div class="empty-state"><strong>مفيش نتائج مطابقة</strong><p>جرّب كلمة تانية أو أقصر.</p></div>`;
          return;
        }

        resultsEl.innerHTML = hits
          .slice(0, 30)
          .map(
            (h, i) => `
              <button type="button" class="surface-elev" data-hit="${i}" style="text-align:right;display:flex;flex-direction:column;gap:5px;width:100%;">
                <div class="row-between">
                  <span class="tag accent">${escapeHtml(h.kind)}</span>
                  <span class="text-xs text-muted">${escapeHtml(h.sub)}</span>
                </div>
                <strong style="font-size:13.5px;">${escapeHtml(h.title)}</strong>
                <span class="text-xs text-secondary">${escapeHtml(h.snippet)}</span>
              </button>
            `
          )
          .join('');

        resultsEl.querySelectorAll('[data-hit]').forEach((btn) => {
          btn.addEventListener('click', () => hits[Number(btn.dataset.hit)].action());
        });
      };

      input.addEventListener('input', renderResults);
      renderResults();
      setTimeout(() => input.focus(), 60);
    },
  });
}

export function openSourceViewer(source) {
  const isImage = (source.mimeType || '').startsWith('image/');
  const isPdf = (source.mimeType || '').includes('pdf') || (source.name || '').toLowerCase().endsWith('.pdf');
  const url = source.blob ? registerBlobUrl(source.blob) : '';

  let bodyHtml = '';
  if (isImage && url) {
    bodyHtml = `<img src="${url}" alt="${escapeHtml(source.name)}" style="width:100%;border-radius:14px;border:1px solid var(--border-subtle);" />`;
  } else if (isPdf && url) {
    bodyHtml = `
      <div class="surface-elev text-sm text-secondary">لو معاينة الـ PDF مش ظاهرة على متصفح موبايلك، اضغط زر التحميل بالأعلى لفتحه مباشرة.</div>
      <iframe src="${url}" title="${escapeHtml(source.name)}" style="width:100%;height:70dvh;border:1px solid var(--border-subtle);border-radius:14px;background:#fff;"></iframe>
    `;
  } else if (source.extractedText) {
    bodyHtml = `<pre class="surface-elev pre-wrap" style="font-family:inherit;font-size:13.5px;line-height:1.75;overflow-x:auto;">${escapeHtml(source.extractedText)}</pre>`;
  } else {
    bodyHtml = `<div class="empty-state"><strong>ملف محفوظ أوفلاين (${formatBytes(source.size)})</strong><p>اضغط على تحميل لفتح الملف على جهازك.</p></div>`;
  }

  openOverlay({
    title: source.name,
    subtitle: `${formatBytes(source.size)} • محفوظ محلياً`,
    headerRight: url
      ? `<a class="icon-btn accent" href="${url}" download="${escapeHtml(source.name)}" aria-label="تحميل الملف">${icons.download(18)}</a>`
      : '',
    html: bodyHtml,
  });
}

export function openSettingsSheet() {
  const installBtnHtml = state.deferredInstallPrompt
    ? `<button type="button" class="btn btn-primary btn-block" id="set-install-pwa">${icons.download(18)} تثبيت «أبو الخوارق» على الموبايل</button>`
    : `<div class="surface-elev text-xs text-secondary">لتثبيت التطبيق على موبايلك: من قائمة المتصفح اضغط <strong>Add to Home screen</strong> (إضافة للشاشة الرئيسية) وهيفتح شاشة كاملة أوفلاين.</div>`;

  openSheet({
    title: 'الإعدادات والنسخ الاحتياطي',
    html: `
      ${installBtnHtml}
      <div class="divider"></div>
      <div class="row-between">
        <div>
          <strong style="font-size:13.5px;">أصوات التنبيه الهادئة</strong>
          <div class="text-xs text-muted">صوت لطيف عند إنهاء بومودورو أو الإجابة</div>
        </div>
        <button type="button" class="btn btn-sm ${state.settings.soundEnabled ? 'btn-success' : 'btn-secondary'}" id="set-sound-toggle">
          ${state.settings.soundEnabled ? 'مفعّل' : 'مغلق'}
        </button>
      </div>
      <div class="field">
        <label for="set-daily-goal">هدف المذاكرة اليومي (دقيقة)</label>
        <input id="set-daily-goal" class="input tnum" type="number" min="15" max="600" step="5" value="${state.settings.dailyGoalMins}" />
      </div>
      <div class="divider"></div>
      <div class="field">
        <label>النسخ الاحتياطي الكامل (بالمرفقات والصوتيات)</label>
        <div class="grid-2">
          <button type="button" class="btn btn-secondary" id="set-export-btn">${icons.download(16)} تصدير ملف</button>
          <button type="button" class="btn btn-secondary" id="set-import-btn">${icons.upload(16)} استيراد ملف</button>
        </div>
        <input id="set-import-file" type="file" accept=".json,application/json" class="hide" />
      </div>
      <div class="divider"></div>
      <button type="button" class="btn btn-primary btn-block" id="set-save-btn">حفظ الإعدادات</button>
      <button type="button" class="btn btn-danger btn-block btn-sm" id="set-reset-btn">إعادة ضبط البيانات التجريبية</button>
      <div class="text-xs text-muted" style="text-align:center;margin-top:4px;">
        أبو الخوارق v1.0 • خصوصية 100% — كل بياناتك محفوظة محلياً على جهازك فقط.
      </div>
    `,
    onMount(body, close) {
      let soundOn = !!state.settings.soundEnabled;
      const soundBtn = body.querySelector('#set-sound-toggle');
      soundBtn?.addEventListener('click', () => {
        soundOn = !soundOn;
        soundBtn.textContent = soundOn ? 'مفعّل' : 'مغلق';
        soundBtn.className = `btn btn-sm ${soundOn ? 'btn-success' : 'btn-secondary'}`;
      });

      body.querySelector('#set-install-pwa')?.addEventListener('click', async () => {
        if (!state.deferredInstallPrompt) return;
        state.deferredInstallPrompt.prompt();
        await state.deferredInstallPrompt.userChoice;
        state.deferredInstallPrompt = null;
        close();
      });

      body.querySelector('#set-save-btn')?.addEventListener('click', async () => {
        const goal = Math.max(15, Math.min(600, Number(body.querySelector('#set-daily-goal').value) || 60));
        await db.setSetting('dailyGoalMins', goal);
        await db.setSetting('soundEnabled', soundOn);
        await reloadState();
        showToast('تم حفظ الإعدادات', 'ok');
        close();
        rerender();
      });

      body.querySelector('#set-export-btn')?.addEventListener('click', async () => {
        try {
          showToast('جارٍ تجهيز النسخة الاحتياطية...');
          const data = await exportFullBackup();
          const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `abu-elkhawareq-backup-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          showToast('تم تصدير النسخة الاحتياطية بنجاح', 'ok');
        } catch {
          showToast('حدث خطأ أثناء التصدير', 'error');
        }
      });

      const fileInput = body.querySelector('#set-import-file');
      body.querySelector('#set-import-btn')?.addEventListener('click', () => fileInput?.click());
      fileInput?.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          await importFullBackup(parsed);
          await reloadState();
          state.selectedSubjectId = null;
          state.selectedLessonId = null;
          showToast('تم استعادة النسخة الاحتياطية كاملة', 'ok');
          close();
          rerender();
        } catch {
          showToast('الملف غير صالح أو تالف', 'error');
        }
      });

      body.querySelector('#set-reset-btn')?.addEventListener('click', async () => {
        if (!confirm('متأكد؟ هيتم استبدال كل البيانات الحالية بالبيانات التجريبية من جديد.')) return;
        const stores = ['subjects', 'lessons', 'sources', 'voiceNotes', 'flashcards', 'questions', 'mistakes', 'examHistory', 'studySessions', 'studyPlan', 'settings'];
        for (const s of stores) await db.clear(s);
        await seedInitialDataIfNeeded();
        await reloadState();
        state.selectedSubjectId = null;
        state.selectedLessonId = null;
        showToast('تمت إعادة التهيئة', 'ok');
        close();
        rerender();
      });
    },
  });
}
