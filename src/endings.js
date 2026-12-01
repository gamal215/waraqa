// ---------- أواخر الكلمات: تجريد وبناء وبدائل ----------
// قلب الأداة: من الكلمة المشكولة وعلامتها يستخرج الجذع (الكلمة بلا إعراب)،
// ويبني الصور البديلة لنفس الكلمة في الحالات الأخرى.
// الاختبارات تتحقق أن build(strip(w), formOf(w)) === w لكل كلمة في البنك.

import { parse, render } from './letters.js';

const VOWEL_SIGNS = ['d', 'f', 'k', 'p'];

// آخر حرف يحمل حركة حقيقية (فتحة/ضمة/كسرة/سكون)، يتجاوز ألف التنوين الساكنة.
const lastVoweledIndex = (L) => {
  for (let i = L.length - 1; i >= 0; i--) if (L[i].v && L[i].v !== 's') return i;
  return -1;
};

const isSilentAlif = (l) => l && l.c === 'ا' && !l.v && !l.shadda && !l.tanwin;

// نوع الخاتمة: حركة (vowel) | مثنى (dual) | جمع مذكر سالم (plural) | الأفعال الخمسة (verb5) | مبني (mabni)
export const kindOf = (wRaw, sign) => {
  const w = canon(wRaw);
  if (sign === 'b' || sign === 's') return 'mabni';
  if (VOWEL_SIGNS.includes(sign)) return 'vowel';
  if (sign === 'w') return 'plural';
  if (sign === 'a') return 'dual';
  if (sign === 'n') return 'verb5';
  if (sign === 'y') {
    const L = parse(w);
    const ya = L[L.length - 2];
    return ya && ya.c === 'ي' && ya.v === 's' ? 'dual' : 'plural';
  }
  return 'mabni';
};

// الجذع: الكلمة بلا علامة الإعراب (ما يُعرَض للتلميذ).
export const stripEnding = (wRaw, sign) => {
  const w = canon(wRaw);
  const kind = kindOf(w, sign);
  const L = parse(w);
  if (kind === 'mabni') return w;
  if (kind === 'vowel') {
    const i = lastVoweledIndex(L);
    if (i < 0) return w;
    // غير قابلة للتجريد (مقصورة ونحوها): تُعاد كما هي، وvariantsFor يستبعدها
    const afterTanwinAlif0 = L[i].tanwin && L[i].v === 'f' && isSilentAlif(L[i + 1]);
    if (i < L.length - 1 && !afterTanwinAlif0) return w;
    const x = { ...L[i], v: '', tanwin: false };
    let out = [...L.slice(0, i), x, ...L.slice(i + 1)];
    // ألف التنوين تُحذف مع التنوين: صَبَاحًا ← صَبَاح
    if (L[i].tanwin && L[i].v === 'f' && isSilentAlif(L[i + 1])) out = out.filter((_, j) => j !== i + 1);
    return render(out);
  }
  // الحروف: نحذف لاحقة الإعراب وحركة ما قبلها.
  const drop = kind === 'dual' ? 2 : 2; // انِ/ينِ أو ونَ/ينَ: حرفان دائمًا
  let out = L.slice(0, L.length - drop);
  const last = out[out.length - 1];
  if (last && last.v) out = [...out.slice(0, -1), { ...last, v: '', tanwin: false }];
  return render(out);
};

const clone = (L) => L.map((l) => ({ ...l }));

// بناء صورة الكلمة بحالة معطاة من الجذع.
// form: d | f | k (حركات، ومنها p بوصفها كسرة) | w | a | yDual | yPlural | nRaf | nNasb
export const buildForm = (stem, form, { tanwin = false, feminineTa = false } = {}) => {
  const L = parse(stem);
  const put = (v, tn) => {
    const last = { ...L[L.length - 1], v, tanwin: tn };
    const out = [...clone(L.slice(0, -1)), last];
    // ألف التنوين: تُزاد بعد تنوين الفتح إلا بعد تاء مربوطة
    if (tn && v === 'f' && !feminineTa) out.push({ c: 'ا', v: '', shadda: false, tanwin: false });
    return render(out);
  };
  const push = (s) => render(clone(L)) + s;
  switch (form) {
    case 'd': return put('d', tanwin);
    case 'f': return put('f', tanwin);
    case 'k': return put('k', tanwin);
    case 'w': return push('ُونَ');
    case 'yPlural': return push('ِينَ');
    case 'a': return push('َانِ');
    case 'yDual': return push('َيْنِ');
    case 'nNasb': { // نصب الأفعال الخمسة: حذف النون وألف الفارقة
      const last = { ...L[L.length - 1], v: 'd', tanwin: false };
      return render([...clone(L.slice(0, -1)), last]) + 'وا';
    }
    default: return stem;
  }
};

// التطبيع: نفس الكلمة بترتيب علامات قياسي (شدة ثم حركة) حتى تطابق المقارنة النصية.
export const canon = (w) => render(parse(w));

// الصورة الصحيحة لكلمة البنك: اسم form الذي يعيد بناءها من جذعها.
export const formOf = (wRaw, sign) => {
  const w = canon(wRaw);
  const kind = kindOf(w, sign);
  if (kind === 'vowel') {
    const L = parse(w);
    const i = lastVoweledIndex(L);
    return i >= 0 ? L[i].v : '';
  }
  if (kind === 'plural') return sign === 'y' ? 'yPlural' : 'w';
  if (kind === 'dual') return sign === 'y' ? 'yDual' : 'a';
  if (kind === 'verb5') return 'w'; // الرفع بثبوت النون: نفس رسم ونَ
  return '';
};

// بدائل التدريب: الصورة الصحيحة أولًا ثم المشتتات.
export const variantsFor = (wRaw, sign) => {
  const w = canon(wRaw);
  const kind = kindOf(w, sign);
  const stem = stripEnding(w, sign);
  if (kind === 'vowel') {
    // كلمة تنتهي بحرف علة ساكن (مقصورة/منقوصة): لا تدريب خاتمة عليها؛
    // حركتها مقدرة ولا يصح تجريدها حرفيًا. تُعرض جاهزة كالمبني.
    const L0 = parse(w);
    const iLast = lastVoweledIndex(L0);
    const afterTanwinAlif = iLast >= 0 && L0[iLast].tanwin && L0[iLast].v === 'f' && isSilentAlif(L0[iLast + 1]);
    if (iLast >= 0 && iLast < L0.length - 1 && !afterTanwinAlif) return { stem: w, kind: 'lexical', correct: w, distractors: [] };
    const L = parse(w);
    const i = lastVoweledIndex(L);
    const tanwin = i >= 0 && L[i].tanwin;
    const feminineTa = i >= 0 && L[i].c === 'ة';
    const correct = formOf(w, sign); // d | f | k
    const others = ['d', 'f', 'k'].filter((c) => c !== correct);
    return {
      stem, kind, correct: buildForm(stem, correct, { tanwin, feminineTa }),
      distractors: others.map((c) => buildForm(stem, c, { tanwin, feminineTa })),
    };
  }
  if (kind === 'plural') {
    const correct = sign === 'y' ? 'yPlural' : 'w';
    const other = correct === 'w' ? 'yPlural' : 'w';
    return { stem, kind, correct: buildForm(stem, correct), distractors: [buildForm(stem, other)] };
  }
  if (kind === 'dual') {
    const correct = sign === 'y' ? 'yDual' : 'a';
    const other = correct === 'a' ? 'yDual' : 'a';
    return { stem, kind, correct: buildForm(stem, correct), distractors: [buildForm(stem, other)] };
  }
  if (kind === 'verb5') {
    return { stem, kind, correct: buildForm(stem, 'w'), distractors: [buildForm(stem, 'nNasb')] };
  }
  return { stem: w, kind, correct: w, distractors: [] };
};
