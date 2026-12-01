// ---------- محرك التحقق ----------
// يفحص كل جملة في البنك: العلامة تطابق رسم آخر الكلمة، الدور يبيح العلامة،
// والبنية سليمة. يعيد قائمة أخطاء؛ الفارغة تعني جملة سليمة.

import { parse } from './letters.js';
import { ROLE_SIGNS, SIGN_NAME, ROLES } from './grammar.js';

// العلامة ← حالتها واسم إعرابها
export const SIGN_CASE = {
  d: ['مرفوع', 'رفعه'], w: ['مرفوع', 'رفعه'], a: ['مرفوع', 'رفعه'], n: ['مرفوع', 'رفعه'],
  f: ['منصوب', 'نصبه'], p: ['منصوب', 'نصبه'], y: ['منصوبًا أو مجرورًا', 'نصبه أو جره'],
  k: ['مجرور', 'جره'], b: ['مبني', ''], s: ['مجزوم أو مبني على السكون', ''],
};

// هل رسم آخر الكلمة يطابق العلامة المدّعاة؟
// (في قَلَمًا تقف ألف التنوين بعد الحرف المنون، فالعلامة على آخر حرف متحرك)
export const signMatches = (w, sign) => {
  const L = parse(w);
  const last = L[L.length - 1];
  const before = L[L.length - 2];
  const before2 = L[L.length - 3];
  const lastVoweled = [...L].reverse().find((l) => l.v);
  switch (sign) {
    case 'd': return !!lastVoweled && lastVoweled.v === 'd';
    case 'f': return !!lastVoweled && lastVoweled.v === 'f';
    case 'k': return !!lastVoweled && lastVoweled.v === 'k';
    case 'p': return !!lastVoweled && lastVoweled.v === 'k'; // كسرة النصب لجمع المؤنث السالم
    case 's': return last.v === 's';
    case 'w': return !!before && before.c === 'و' && last.c === 'ن' && last.v === 'f' && !!before2 && before2.v === 'd';
    case 'a': return !!before && before.c === 'ا' && last.c === 'ن' && last.v === 'k';
    case 'y': return !!before && before.c === 'ي' && last.c === 'ن' && (last.v === 'f' || last.v === 'k');
    case 'n': return !!before && (before.c === 'و' || before.c === 'ي') && last.c === 'ن' && (last.v === 'f' || last.v === 'k');
    case 'b': return true; // مبني: لا علامة مطلوبة
    default: return false;
  }
};

const CASE_CLASS = { d: 'رفع', w: 'رفع', a: 'رفع', n: 'رفع', f: 'نصب', p: 'نصب', k: 'جر', b: 'بناء', s: 'جزم' };
const caseClassOf = (x) => x.sign === 'y'
  ? (ROLE_SIGNS[x.role] && ['اسم مجرور', 'مضاف إليه'].includes(x.role) ? 'جر' : 'نصب')
  : CASE_CLASS[x.sign];

export const verifySentence = (s) => {
  const errors = [];
  if (![1, 2, 3].includes(s.level)) errors.push('مستوى غير صحيح');
  if (!s.words.length) errors.push('جملة فارغة');

  s.words.forEach((x, i) => {
    if (!Object.values(ROLES).includes(x.role)) errors.push(`دور غير معروف: ${x.role} (${x.w})`);
    const allowed = ROLE_SIGNS[x.role] || [];
    if (!allowed.includes(x.sign)) errors.push(`الدور ${x.role} لا يبيح العلامة ${x.sign} (${x.w})`);
    if (!signMatches(x.w, x.sign)) errors.push(`رسم ${x.w} لا يطابق العلامة ${x.sign}`);

    if (x.role === ROLES.HARF_JAR) {
      const next = s.words[i + 1];
      if (!next || next.role !== ROLES.MAJRUR) errors.push(`حرف الجر ${x.w} لا يليه اسم مجرور`);
    }
    if (x.role === ROLES.NA3T) {
      const target = typeof x.of === 'number' ? s.words[x.of] : null;
      if (!target) errors.push(`نعت بلا منعوت: ${x.w}`);
      else if (caseClassOf(x) !== caseClassOf(target)) errors.push(`النعت ${x.w} لا يتبع منعوته في الحالة`);
    }
  });

  const has = (r) => s.words.some((x) => x.role === r);
  const noteHas = (t) => s.words.some((x) => x.note && x.note.includes(t));
  if (has(ROLES.MUBTADA) && !has(ROLES.KHABAR) && !noteHas('خبر')) errors.push('مبتدأ بلا خبر');
  const hasVerb = has(ROLES.FI3L_MADI) || has(ROLES.FI3L_MUDARI) || has(ROLES.FI3L_AMR);
  if (hasVerb && !has(ROLES.FA3IL) && !noteHas('فاعل')) errors.push('فعل بلا فاعل');

  return errors;
};

// سبب جاهز لكل كلمة: «فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره؛ ...»
export const reasonFor = (x) => {
  if (x.sign === 'b') {
    return x.role + ' مبني' + (x.note ? '؛ ' + x.note : '');
  }
  const c = SIGN_CASE[x.sign];
  const base = x.role + ' ' + c[0] + (c[1] ? ' وعلامة ' + c[1] + ' ' + SIGN_NAME[x.sign] : '');
  return base + (x.note ? '؛ ' + x.note : '');
};
