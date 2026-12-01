// ---------- الحركة الداخلية ----------
// يُخفى حركة داخل الكلمة (ليست حركة الإعراب) ويختار التلميذ الحركة الصحيحة.
// الإجابة معجمية: تُحفظ مع رسم الكلمة، والسبب يقول ذلك صراحة.

import { parse, render } from './letters.js';
import { canon } from './endings.js';

export const MARKS = ['َ', 'ُ', 'ِ', 'ْ'];
const MARK_CHAR = { f: 'َ', d: 'ُ', k: 'ِ', s: 'ْ' };

// مواضع الحركات الداخلية القابلة للتخفية: حروف عليها حركة، ليست آخر حرف متحرك.
export const interiorSpots = (w) => {
  const L = parse(w);
  let lastV = -1;
  for (let i = L.length - 1; i >= 0; i--) if (L[i].v) { lastV = i; break; }
  const spots = [];
  L.forEach((l, i) => {
    if (i < lastV && l.v && !l.tanwin) spots.push(i);
  });
  return { L, spots };
};

// إخفاء الحركة في الموضع i: يعيد الكلمة مقنّعة والحركة الصحيحة.
export const maskInterior = (wRaw, i) => {
  const w = canon(wRaw);
  const L = parse(w).map((l) => ({ ...l }));
  const mark = MARK_CHAR[L[i].v];
  if (!mark) return null;
  L[i] = { ...L[i], v: '' };
  return { masked: render(L), answer: mark, original: w };
};
