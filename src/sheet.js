// ---------- تركيب ورقة العمل ----------
// sheet({ seed, level, dict = 6, drills = 4, reading = true })
// قسم إملاء: كلمات من بنك الجمل (المعلم يملي، والمفتاح مشكول).
// قسم تشكيل: تدريبات خاتمة من محرك «تشكيل» الموروث (بدائل وسبب).
// قسم قراءة: نص طلاقة من بنك «طلاقة» بعدد كلماته.
// كل شيء حتمي بالبذرة: نفس البذرة تعيد الورقة نفسها.

import { SENTENCES, BANK_STATS } from './bank.js';
import { canon, kindOf, variantsFor } from './endings.js';
import { reasonFor } from './engine.js';
import { PASSAGES } from './passages.js';
import { makeRng } from './rng.js';

const levelWords = (level) => {
  const out = [];
  for (const s of SENTENCES) {
    if (s.level > level) continue;
    for (const x of s.words) out.push({ w: canon(x.w), level: s.level });
  }
  return out;
};

export const dictation = (rng, level, n) => {
  const pool = levelWords(level);
  const seen = new Set();
  const out = [];
  let guard = n * 50;
  while (out.length < n && guard-- > 0) {
    const x = rng.pick(pool);
    if (seen.has(x.w)) continue;
    seen.add(x.w);
    out.push(x.w);
  }
  return out;
};

export const drills = (rng, level, n) => {
  const pool = [];
  for (const s of SENTENCES) {
    if (s.level > level) continue;
    s.words.forEach((x, i) => { if (kindOf(x.w, x.sign) !== 'mabni') pool.push({ s, x, i }); });
  }
  const out = [];
  const seen = new Set();
  let guard = n * 60;
  while (out.length < n && guard-- > 0) {
    const { s, x, i } = rng.pick(pool);
    const v = variantsFor(x.w, x.sign);
    if (v.correct !== canon(x.w) || seen.has(v.correct)) continue;
    seen.add(v.correct);
    const choices = rng.shuffle([v.correct, ...v.distractors]);
    out.push({
      stem: v.stem, choices, answer: choices.indexOf(v.correct),
      word: v.correct, reason: reasonFor(x),
      context: s.words.map((w2, j) => (j === i ? '«' + v.stem + '»' : canon(w2.w))).join(' '),
    });
  }
  return out;
};

export const reading = (rng, level) => {
  const pool = PASSAGES.filter((p) => p.level <= level);
  return pool.length ? rng.pick(pool) : null;
};

export const sheet = ({ seed = 1, level = 3, dict = 6, drills: n = 4, reading: withReading = true } = {}) => {
  const rng = makeRng(seed);
  const sec = {
    seed, level,
    dictation: dictation(rng, level, dict),
    drills: drills(rng, level, n),
    reading: withReading ? reading(rng, level) : null,
  };
  return sec;
};

export { BANK_STATS };
