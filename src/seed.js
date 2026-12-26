import { db } from './db.js';
import { addDaysKey, getTodayKey, generateSubjectPlan } from './utils.js';

export async function seedInitialDataIfNeeded() {
  const alreadySeeded = await db.getSetting('seeded_v1', false);
  if (alreadySeeded) return;

  const existingSubjects = await db.getAll('subjects');
  if (existingSubjects.length > 0) {
    await db.setSetting('seeded_v1', true);
    return;
  }

  const today = getTodayKey();
  const now = Date.now();

  const subjects = [
    {
      id: 'subj_physics',
      name: 'الفيزياء',
      color: '#6B9BF2',
      examDate: addDaysKey(today, 9),
      dailyTargetMins: 60,
      description: 'الكهربية والتيار المتردد والفيزياء الحديثة',
      createdAt: now - 86400000 * 5,
    },
    {
      id: 'subj_biology',
      name: 'الأحياء',
      color: '#5CB890',
      examDate: addDaysKey(today, 14),
      dailyTargetMins: 45,
      description: 'الوراثة الجزيئية والحمض النووي DNA',
      createdAt: now - 86400000 * 4,
    },
  ];

  const lessons = [
    {
      id: 'les_ohm',
      subjectId: 'subj_physics',
      title: 'قانون أوم والدوائر الكهربية',
      summary: 'العلاقة بين فرق الجهد وشدة التيار والمقاومة وتوصيل المقاومات توالي وتوازي.',
      notes: `مرجع الكتاب: ص ١٤ - ص ٢١

قانون أوم: عند ثبوت درجة الحرارة تتناسب شدة التيار المار في موصل تناسباً طردياً مع فرق الجهد بين طرفيه.
V = I × R
القدرة الكهربية: معدل استهلاك الطاقة الكهربية في الدائرة.
P = V × I = I² × R = V² / R
التوصيل على التوالي: المقاومة المكافئة أكبر من أكبر مقاومة، وشدة التيار ثابتة.
التوصيل على التوازي: المقاومة المكافئة أصغر من أصغر مقاومة، وفرق الجهد ثابت.`,
      laws: ['V = I × R', 'P = V × I = I² × R = V² / R', 'R_eq (توالي) = R₁ + R₂ + ...', '1/R_eq (توازي) = 1/R₁ + 1/R₂'],
      isImportant: true,
      isWeak: false,
      order: 1,
      completed: true,
      createdAt: now - 86400000 * 4,
    },
    {
      id: 'les_ac',
      subjectId: 'subj_physics',
      title: 'التيار المتردد ودوائر الرنين',
      summary: 'المفاعلة الحثية والسعوية، المعاوقة الكلية، وشرط حدوث الرنين في دائرة RLC.',
      notes: `مرجع الملزمة: ص ٣٨ - ص ٤٥

المفاعلة الحثية: الممانعة التي يلقاها التيار المتردد في ملف الحث.
XL = 2πfL
المفاعلة السعوية: الممانعة التي يلقاها التيار المتردد في المكثف.
XC = 1 / (2πfC)
حالة الرنين: تحدث عندما تتساوى المفاعلة الحثية مع السعوية فتصبح المعاوقة أقل ما يمكن (Z = R) وشدة التيار أكبر ما يمكن.`,
      laws: ['XL = 2πfL', 'XC = 1 / (2πfC)', 'Z = √(R² + (XL − XC)²)', 'f₀ = 1 / (2π√(LC))'],
      isImportant: true,
      isWeak: true,
      order: 2,
      completed: false,
      createdAt: now - 86400000 * 3,
    },
    {
      id: 'les_kirchhoff',
      subjectId: 'subj_physics',
      title: 'قانونا كيرشوف',
      summary: 'حفظ الشحنة (كيرشوف الأول) وحفظ الطاقة (كيرشوف الثاني) لتحليل الدوائر المعقدة.',
      notes: `مرجع الكتاب: ص ٢٤ - ص ٢٩

قانون كيرشوف الأول: مجموع التيارات الداخلة إلى نقطة تفرع يساوي مجموع التيارات الخارجة منها (مبدأ حفظ الشحنة).
قانون كيرشوف الثاني: المجموع الجبري لفروق الجهد حول أي مسار مغلق يساوي الصفر (مبدأ حفظ الطاقة).`,
      laws: ['Σ I_in = Σ I_out', 'Σ V_B = Σ I × R'],
      isImportant: true,
      isWeak: true,
      order: 3,
      completed: false,
      createdAt: now - 86400000 * 2,
    },
    {
      id: 'les_dna',
      subjectId: 'subj_biology',
      title: 'تركيب الحمض النووي DNA وتضاعفه',
      summary: 'النموذج الحلزوني المزدوج، القواعد النيتروجينية، ودور الإنزيمات في التضاعف.',
      notes: `مرجع المذكرة: ص ٨ - ص ١٦

النيوكليوتيدة: وحدة بناء الحمض النووي وتتكون من سكر خماسي (ديوكسي ريبوز) ومجموعة فوسفات وقاعدة نيتروجينية.
قاعدة الازدواج: يرتبط الأدينين A بالثايمين T برابطتين هيدروجينيتين، والجوانين G بالسيتوزين C بثلاث روابط.
إنزيم اللولب: يكسر الروابط الهيدروجينية لفصل شريطي DNA قبل التضاعف.
إنزيم البلمرة: يبني الشريط الجديد دائماً في الاتجاه 5' → 3' (بمقابلة القالب 3' → 5').`,
      laws: ['A = T (رابطتان هيدروجينيتان)', 'G ≡ C (٣ روابط هيدروجينية)', 'اتجاه البلمرة: 5\' → 3\''],
      isImportant: true,
      isWeak: false,
      order: 1,
      completed: true,
      createdAt: now - 86400000 * 3,
    },
    {
      id: 'les_protein',
      subjectId: 'subj_biology',
      title: 'تخليق البروتين والشفرة الوراثية',
      summary: 'عملية النسخ في النواة والترجمة في السيتوبلازم وكودونات البدء والوقف.',
      notes: `مرجع المذكرة: ص ٢٠ - ص ٢٨

النسخ: نقل المعلومات الوراثية من DNA إلى mRNA داخل النواة.
كودون البدء: AUG ويشفر الحمض الأميني ميثيونين (Met).
كودونات الوقف: UAA و UAG و UGA ولا تشفر أحماضاً أمينية.`,
      laws: ['كودون البدء = AUG', 'كودونات الوقف = UAA, UAG, UGA'],
      isImportant: true,
      isWeak: false,
      order: 2,
      completed: false,
      createdAt: now - 86400000 * 2,
    },
  ];

  const flashcards = [
    {
      id: 'fc_1',
      subjectId: 'subj_physics',
      lessonId: 'les_ac',
      front: 'متى تحدث حالة الرنين في دائرة RLC متوالية؟',
      back: 'عندما تتساوى المفاعلة الحثية مع السعوية (XL = XC)، فتكون المعاوقة Z = R (أقل ما يمكن) والتيار أكبر ما يمكن.',
      easeFactor: 2.5,
      intervalDays: 0,
      repetitions: 0,
      lastRating: null,
      nextReviewAt: now - 1000 * 60,
      createdAt: now - 86400000 * 2,
    },
    {
      id: 'fc_2',
      subjectId: 'subj_physics',
      lessonId: 'les_ohm',
      front: 'ما هي وحدة قياس المقاومة النوعية وما علاقتها بطول الموصل؟',
      back: 'الوحدة: أوم.متر (Ω·m) — وهي خاصية مميزة للمادة تتوقف على نوع المادة ودرجة الحرارة فقط، ولا تتوقف على طول الموصل أو مساحة مقطعه.',
      easeFactor: 2.5,
      intervalDays: 4,
      repetitions: 2,
      lastRating: 2,
      nextReviewAt: now + 86400000 * 2,
      createdAt: now - 86400000 * 3,
    },
    {
      id: 'fc_3',
      subjectId: 'subj_physics',
      lessonId: 'les_kirchhoff',
      front: 'على أي مبدأ فيزيائي يعتمد قانون كيرشوف الثاني؟',
      back: 'مبدأ حفظ الطاقة: مجموع القوى الدافعة الكهربية يساوي مجموع فروق الجهد عبر المقاومات في المسار المغلق.',
      easeFactor: 2.3,
      intervalDays: 0,
      repetitions: 0,
      lastRating: 0,
      nextReviewAt: now - 1000 * 30,
      createdAt: now - 86400000 * 2,
    },
    {
      id: 'fc_4',
      subjectId: 'subj_biology',
      lessonId: 'les_dna',
      front: 'كم رابطة هيدروجينية تربط الجوانين (G) بالسيتوزين (C)؟',
      back: '٣ روابط هيدروجينية (أما الأدينين A والثايمين T فيرتبطان برابطتين فقط).',
      easeFactor: 2.6,
      intervalDays: 5,
      repetitions: 2,
      lastRating: 3,
      nextReviewAt: now + 86400000 * 3,
      createdAt: now - 86400000 * 2,
    },
    {
      id: 'fc_5',
      subjectId: 'subj_biology',
      lessonId: 'les_protein',
      front: 'اذكر كودونات الوقف الثلاثة على شريط mRNA.',
      back: 'UAA — UAG — UGA (ولا تمثل شفرة لأي حمض أميني بل يرتبط بها عامل الإطلاق).',
      easeFactor: 2.5,
      intervalDays: 0,
      repetitions: 0,
      lastRating: null,
      nextReviewAt: now - 1000 * 10,
      createdAt: now - 86400000 * 1,
    },
  ];

  const questions = [
    {
      id: 'q_1',
      subjectId: 'subj_physics',
      lessonId: 'les_ac',
      type: 'mcq',
      prompt: 'في دائرة RLC في حالة رنين، إذا زاد تردد المصدر للضعف فإن المعاوقة الكلية للدائرة:',
      options: ['تقل للنصف', 'تزداد', 'تبقى ثابتة', 'تصبح صفراً'],
      correctAnswer: 'تزداد',
      explanation: 'عند الرنين تكون المعاوقة أقل ما يمكن (Z = R). أي تغيير في التردد (زيادة أو نقصان) يخل بالشرط XL = XC فتزداد المعاوقة. (ص ٤٣)',
      difficulty: 'medium',
      isImportant: true,
      attempts: 2,
      correctCount: 0,
      lastAttemptAt: now - 86400000,
      createdAt: now - 86400000 * 2,
    },
    {
      id: 'q_2',
      subjectId: 'subj_physics',
      lessonId: 'les_ohm',
      type: 'mcq',
      prompt: 'إذا زاد طول سلك معدني إلى الضعف وقلّت مساحة مقطعه إلى النصف فإن مقاومته:',
      options: ['تظل ثابتة', 'تزداد للضعف', 'تزداد ٤ أمثال', 'تقل للنصف'],
      correctAnswer: 'تزداد ٤ أمثال',
      explanation: 'من القانون R = ρL/A: مضاعفة L تعطي 2x، وخفض A للنصف يعطي 2x أخرى، فالمقاومة تصبح 4R. (ص ١٦)',
      difficulty: 'easy',
      isImportant: true,
      attempts: 2,
      correctCount: 2,
      lastAttemptAt: now - 86400000,
      createdAt: now - 86400000 * 3,
    },
    {
      id: 'q_3',
      subjectId: 'subj_physics',
      lessonId: 'les_kirchhoff',
      type: 'tf',
      prompt: 'قانون كيرشوف الأول هو تطبيق لمبدأ حفظ الشحنة الكهربية.',
      options: ['صح', 'خطأ'],
      correctAnswer: 'صح',
      explanation: 'مجموع الشحنات (وبالتالي التيارات) الداخلة لأي عقدة يساوي الخارجة منها لأنه لا تتراكم شحنة عند النقطة. (ص ٢٥)',
      difficulty: 'easy',
      isImportant: false,
      attempts: 1,
      correctCount: 1,
      lastAttemptAt: now - 86400000,
      createdAt: now - 86400000 * 2,
    },
    {
      id: 'q_4',
      subjectId: 'subj_biology',
      lessonId: 'les_dna',
      type: 'mcq',
      prompt: 'ما الإنزيم المسؤول عن كسر الروابط الهيدروجينية بين شريطي DNA أثناء التضاعف؟',
      options: ['إنزيم البلمرة', 'إنزيم اللولب', 'إنزيم الربط', 'إنزيم النسخ'],
      correctAnswer: 'إنزيم اللولب',
      explanation: 'إنزيم اللولب يتحرك على طول الحلزون ويفصل الشريطين بكسر الروابط الهيدروجينية. (ص ١٢)',
      difficulty: 'easy',
      isImportant: true,
      attempts: 1,
      correctCount: 1,
      lastAttemptAt: now - 86400000,
      createdAt: now - 86400000 * 2,
    },
    {
      id: 'q_5',
      subjectId: 'subj_biology',
      lessonId: 'les_protein',
      type: 'essay',
      prompt: 'اشرح باختصار دور كودون البدء AUG في عملية الترجمة.',
      options: [],
      correctAnswer: 'يمثل نقطة بداية ترجمة mRNA إلى سلسلة عديد ببتيد ويشفر الحمض الأميني ميثيونين (Met) دائماً في أول السلسلة.',
      explanation: 'يبدأ الريبوسوم القراءة من عند AUG ولا يترجم أي نيوكليوتيدات قبله. (ص ٢٣)',
      difficulty: 'medium',
      isImportant: true,
      attempts: 1,
      correctCount: 0,
      lastAttemptAt: now - 86400000,
      createdAt: now - 86400000 * 1,
    },
  ];

  const mistakes = [
    {
      id: 'mst_1',
      questionId: 'q_1',
      subjectId: 'subj_physics',
      lessonId: 'les_ac',
      selectedAnswer: 'تقل للنصف',
      mistakeReason: 'اتلخبطت وافتكرت إن زيادة التردد تقلل المعاوقة زي المكثف بس — لازم أفتكر إن الرنين أقل معاوقة أصلاً.',
      status: 'active',
      count: 2,
      lastWrongAt: now - 3600000 * 12,
    },
    {
      id: 'mst_2',
      questionId: 'q_5',
      subjectId: 'subj_biology',
      lessonId: 'les_protein',
      selectedAnswer: 'نسيت أذكر الحمض الأميني ميثيونين',
      mistakeReason: 'في المقالي لازم أكتب الوظيفة + اسم الحمض الأميني (ميثيونين) عشان آخد الدرجة كاملة.',
      status: 'active',
      count: 1,
      lastWrongAt: now - 3600000 * 18,
    },
  ];

  const studySessions = [
    {
      id: 'ses_1',
      subjectId: 'subj_physics',
      lessonId: 'les_ohm',
      durationMins: 35,
      dateKey: addDaysKey(today, -2),
      type: 'pomodoro',
      createdAt: now - 86400000 * 2,
    },
    {
      id: 'ses_2',
      subjectId: 'subj_biology',
      lessonId: 'les_dna',
      durationMins: 25,
      dateKey: addDaysKey(today, -1),
      type: 'flashcards',
      createdAt: now - 86400000 * 1,
    },
    {
      id: 'ses_3',
      subjectId: 'subj_physics',
      lessonId: 'les_ac',
      durationMins: 25,
      dateKey: today,
      type: 'pomodoro',
      createdAt: now - 3600000 * 2,
    },
  ];

  const examHistory = [
    {
      id: 'ex_1',
      subjectId: 'subj_physics',
      mode: 'quiz',
      total: 4,
      correct: 3,
      durationSec: 210,
      createdAt: now - 86400000,
    },
  ];

  const plan = [
    ...generateSubjectPlan(subjects[0], lessons),
    ...generateSubjectPlan(subjects[1], lessons),
  ];

  await db.putMany('subjects', subjects);
  await db.putMany('lessons', lessons);
  await db.putMany('flashcards', flashcards);
  await db.putMany('questions', questions);
  await db.putMany('mistakes', mistakes);
  await db.putMany('studySessions', studySessions);
  await db.putMany('examHistory', examHistory);
  await db.putMany('studyPlan', plan);
  await db.setSetting('seeded_v1', true);
  await db.setSetting('dailyGoalMins', 60);
  await db.setSetting('pomodoroMins', 25);
  await db.setSetting('breakMins', 5);
  await db.setSetting('soundEnabled', true);
}
