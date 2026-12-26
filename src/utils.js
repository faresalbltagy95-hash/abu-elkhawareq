// Shared utilities, SM-2 algorithm, mastery math, streak, countdown plan & offline extractor

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function truncateText(str, maxLen = 80) {
  const clean = String(str || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

/**
 * Detect if a law/formula line starts with Latin math symbols/digits so BiDi renders it LTR cleanly
 */
export function getFormulaDir(str) {
  const s = String(str || '').trim();
  if (/^[\u0600-\u06FF]/.test(s)) return 'rtl';
  return 'ltr';
}

export function getTodayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysKey(dateKey, days) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return getTodayKey(dt);
}

export function daysUntil(dateKey) {
  if (!dateKey) return null;
  const today = getTodayKey();
  const [ty, tm, td] = today.split('-').map(Number);
  const [ey, em, ed] = dateKey.split('-').map(Number);
  const t = new Date(ty, tm - 1, td);
  const e = new Date(ey, em - 1, ed);
  return Math.round((e - t) / (1000 * 60 * 60 * 24));
}

export function formatArabicDate(dateKey) {
  if (!dateKey) return 'غير محدد';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  try {
    return dt.toLocaleDateString('ar-EG', { weekday: 'short', day: 'numeric', month: 'short' });
  } catch {
    return dateKey;
  }
}

export function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} بايت`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} ك.ب`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} م.ب`;
}

export function formatTimer(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCountdownLabel(days) {
  if (days === null || days === undefined) return 'بدون موعد';
  if (days < 0) return 'انتهى الموعد';
  if (days === 0) return 'اليوم الامتحان';
  if (days === 1) return 'باقي يوم واحد';
  if (days === 2) return 'باقي يومان';
  if (days <= 10) return `باقي ${days} أيام`;
  return `باقي ${days} يوماً`;
}

/**
 * SM-2 Spaced Repetition Algorithm
 * rating: 0 = again (نسيت), 1 = hard (صعب), 2 = good (متوسط/جيد), 3 = easy (سهل)
 */
export function calculateNextReview(card, rating) {
  const now = Date.now();
  let ease = Number(card.easeFactor ?? 2.5);
  let interval = Number(card.intervalDays ?? 0);
  let reps = Number(card.repetitions ?? 0);

  if (rating === 0) {
    // Again: review in 10 minutes
    reps = 0;
    interval = 0;
    ease = Math.max(1.3, ease - 0.2);
    return {
      ...card,
      easeFactor: Number(ease.toFixed(2)),
      intervalDays: 0,
      repetitions: 0,
      lastRating: rating,
      nextReviewAt: now + 10 * 60 * 1000,
    };
  }

  if (rating === 1) {
    // Hard
    reps = Math.max(1, reps);
    interval = reps === 1 ? 1 : Math.max(1, Math.round(interval * 1.2));
    ease = Math.max(1.3, ease - 0.14);
  } else if (rating === 2) {
    // Good
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 4;
    else interval = Math.max(1, Math.round(interval * ease));
    reps += 1;
  } else {
    // Easy
    if (reps === 0) interval = 4;
    else if (reps === 1) interval = 7;
    else interval = Math.max(4, Math.round(interval * ease * 1.3));
    reps += 1;
    ease = ease + 0.15;
  }

  return {
    ...card,
    easeFactor: Number(ease.toFixed(2)),
    intervalDays: interval,
    repetitions: reps,
    lastRating: rating,
    nextReviewAt: now + interval * 24 * 60 * 60 * 1000,
  };
}

export function formatIntervalHint(card, rating) {
  const preview = calculateNextReview(card, rating);
  if (rating === 0) return '١٠ د';
  const d = preview.intervalDays;
  if (d === 1) return 'يوم';
  if (d === 2) return 'يومين';
  if (d <= 10) return `${d} أيام`;
  return `${d} يوم`;
}

/**
 * Real Mastery % for a lesson:
 * - Quiz accuracy (50% weight when questions exist)
 * - Flashcard retention (30% weight when flashcards exist)
 * - Active review / completed / Feynman voice note (20% weight)
 */
export function computeLessonMastery(lesson, state) {
  const questions = state.questions.filter((q) => q.lessonId === lesson.id);
  const cards = state.flashcards.filter((c) => c.lessonId === lesson.id);
  const voices = state.voiceNotes.filter((v) => v.lessonId === lesson.id);
  const activeMistakes = state.mistakes.filter((m) => m.lessonId === lesson.id && m.status === 'active');

  let totalWeight = 0;
  let score = 0;

  if (questions.length > 0) {
    const attempted = questions.filter((q) => (q.attempts || 0) > 0);
    const quizPct = attempted.length
      ? attempted.reduce((acc, q) => acc + (q.correctCount || 0) / q.attempts, 0) / questions.length
      : 0;
    score += quizPct * 50;
    totalWeight += 50;
  }

  if (cards.length > 0) {
    const cardPct =
      cards.reduce((acc, c) => {
        if ((c.intervalDays || 0) >= 4) return acc + 1;
        if ((c.intervalDays || 0) >= 1) return acc + 0.65;
        if (c.lastRating === 0) return acc + 0.1;
        return acc;
      }, 0) / cards.length;
    score += cardPct * 30;
    totalWeight += 30;
  }

  // Engagement / study signal (20% weight)
  let engage = 0;
  if (lesson.completed) engage += 0.55;
  if ((lesson.notes || '').trim().length > 25) engage += 0.25;
  if (voices.length > 0) engage += 0.2;
  score += Math.min(1, engage) * 20;
  totalWeight += 20;

  let pct = totalWeight > 0 ? Math.round((score / totalWeight) * 100) : 0;
  // Slight penalty if there are unresolved mistakes
  if (activeMistakes.length > 0) {
    pct = Math.max(0, pct - Math.min(15, activeMistakes.length * 5));
  }
  return Math.max(0, Math.min(100, pct));
}

export function computeSubjectMastery(subjectId, state) {
  const lessons = state.lessons.filter((l) => l.subjectId === subjectId);
  if (!lessons.length) return 0;
  const total = lessons.reduce((acc, l) => acc + computeLessonMastery(l, state), 0);
  return Math.round(total / lessons.length);
}

export function computeOverallMastery(state) {
  if (!state.lessons.length) return 0;
  const total = state.lessons.reduce((acc, l) => acc + computeLessonMastery(l, state), 0);
  return Math.round(total / state.lessons.length);
}

/**
 * Compute consecutive study streak (days)
 */
export function computeStreak(studySessions) {
  const activeDays = new Set(studySessions.map((s) => s.dateKey).filter(Boolean));
  if (!activeDays.size) return { current: 0, studiedToday: false, last7: [] };

  const today = getTodayKey();
  const studiedToday = activeDays.has(today);
  let cursor = studiedToday ? today : addDaysKey(today, -1);
  let streak = 0;
  while (activeDays.has(cursor)) {
    streak++;
    cursor = addDaysKey(cursor, -1);
  }

  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const dk = addDaysKey(today, -i);
    const mins = studySessions
      .filter((s) => s.dateKey === dk)
      .reduce((acc, s) => acc + (s.durationMins || 0), 0);
    last7.push({ dateKey: dk, mins, active: mins > 0 });
  }

  return { current: streak, studiedToday, last7 };
}

/**
 * Countdown Study Plan generator:
 * Distributes uncompleted lessons across days left before examDate,
 * reserving the final 1-2 days for review & Cram Mode.
 */
export function generateSubjectPlan(subject, lessons) {
  const daysLeft = daysUntil(subject.examDate);
  if (daysLeft === null || daysLeft <= 0) return [];
  const pendingLessons = lessons
    .filter((l) => l.subjectId === subject.id && !l.completed)
    .sort((a, b) => (b.isWeak ? 1 : 0) - (a.isWeak ? 1 : 0) || (a.order || 0) - (b.order || 0));

  const today = getTodayKey();
  const reviewDaysCount = daysLeft >= 5 ? 2 : daysLeft >= 3 ? 1 : 0;
  const studyDaysCount = Math.max(1, daysLeft - reviewDaysCount);
  const plan = [];

  for (let i = 0; i < daysLeft; i++) {
    const dk = addDaysKey(today, i);
    const isReview = i >= studyDaysCount;
    plan.push({
      id: `plan_${subject.id}_${dk}`,
      subjectId: subject.id,
      dateKey: dk,
      lessonIds: [],
      completedLessonIds: [],
      isReviewDay: isReview,
    });
  }

  if (pendingLessons.length > 0) {
    pendingLessons.forEach((lesson, idx) => {
      const bucket = idx % studyDaysCount;
      plan[bucket].lessonIds.push(lesson.id);
    });
  }

  return plan;
}

/**
 * Offline Smart Extractor:
 * Parses Arabic/English lesson notes or text sources into Flashcard drafts & key formulas.
 */
export function extractSmartStudyItems(text) {
  const lines = String(text || '')
    .split(/\r?\n+/)
    .map((l) => l.replace(/^[-•*\d.)\s]+/, '').trim())
    .filter((l) => l.length >= 6);

  const ignorePrefixRe = /^(مرجع|المصدر|مصدر|ملاحظه|ملاحظة|ملحوظه|ملحوظة|مثال|صفحه|صفحة|ص\s|تاريخ|عنوان|تنبيه|رقم|الوحدة|الوحدات|ملف|رابط|http|https|note|ref|page|source)/i;
  const cards = [];
  const laws = [];

  for (const line of lines) {
    // Skip URLs or metadata/page references
    if (/https?:\/\//i.test(line)) continue;
    if (ignorePrefixRe.test(line)) continue;

    // Definition patterns: "Term: definition" (exclude timestamps like 10:30)
    const colonIdx = line.indexOf(':');
    const eqIdx = line.indexOf('=');

    if (colonIdx > 2 && colonIdx < 50 && colonIdx < line.length - 4 && !/^\d{1,2}:\d{2}/.test(line)) {
      const front = line.slice(0, colonIdx).trim();
      const back = line.slice(colonIdx + 1).trim();
      if (
        front.length >= 2 &&
        back.length >= 5 &&
        !ignorePrefixRe.test(front) &&
        !/^ص\s*[\d٠-٩]+/.test(back)
      ) {
        cards.push({ front: `ما المقصود بـ: ${front}؟`, back });
      }
      continue;
    }

    if (eqIdx > 0 && eqIdx < line.length - 1 && line.length < 95) {
      laws.push(line);
      const lhs = line.slice(0, eqIdx).trim();
      const rhs = line.slice(eqIdx + 1).trim();
      if (lhs.length >= 1 && rhs.length >= 1 && !/\s{3,}/.test(lhs)) {
        cards.push({ front: `ما هو قانون / قيمة ${lhs}؟`, back: line });
      }
      continue;
    }

    const whoMatch = line.match(/^(.{3,40}?)\s+(هو|هي|يعرف بأنه|يُعرَّف بأنه|تُعرَّف بأنها)\s+(.{6,})$/);
    if (whoMatch && !ignorePrefixRe.test(whoMatch[1].trim())) {
      cards.push({ front: `ما المقصود بـ: ${whoMatch[1].trim()}؟`, back: line });
    }
  }

  // Deduplicate by normalized front
  const seen = new Set();
  const uniqueCards = cards.filter((c) => {
    const key = normalizeArabic(c.front);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const uniqueLaws = Array.from(new Set(laws));
  return { cards: uniqueCards.slice(0, 12), laws: uniqueLaws.slice(0, 8) };
}

/**
 * Gentle Web Audio chime (offline, no mp3 files needed)
 */
let audioCtx = null;
export function playChime(type = 'done') {
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const notes =
      type === 'done'
        ? [523.25, 659.25, 783.99] // C5 E5 G5 soft calm chord
        : type === 'correct'
          ? [587.33, 880]
          : [311.13, 261.63];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.0001, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.09 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.45);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.5);
    });
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function normalizeArabic(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // strip tashkeel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}
