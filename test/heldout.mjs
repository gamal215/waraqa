// المحجوزة: ثوابت على عشرين بذرة جديدة لم تُستخدم في كتابة المحرك،
// كُتبت الشروط قبل التشغيل وشُغّلت مرة واحدة.
import { sheet, SENTENCES, canon } from '../src/all.js';

let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log('MISS', msg); } };

const bankWords = new Set();
for (const s of SENTENCES) for (const x of s.words) bankWords.add(canon(x.w));

const SEEDS = [101, 202, 303, 404, 505, 606, 707, 808, 909, 1010,
               111, 222, 333, 444, 555, 666, 777, 888, 999, 1234];
for (const seed of SEEDS) {
  const s = sheet({ seed, level: 3, dict: 8, drills: 5, reading: true });
  ok(new Set(s.dictation).size === 8 && s.dictation.every((w) => bankWords.has(w)), `إملاء سليم للبذرة ${seed}`);
  ok(s.drills.length === 5 && s.drills.every((d) => d.choices[d.answer] === d.word), `مفتاح سليم للبذرة ${seed}`);
}
console.log(`المحجوزة: ${pass}/${SEEDS.length * 2}`);
process.exit(fail ? 1 : 0);
