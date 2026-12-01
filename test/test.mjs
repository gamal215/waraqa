// اختبارات الوحدة: تركيب الورقة، حتمية البذرة، صحة المفاتيح، وحدود المستويات.
import { sheet, dictation, drills, reading, SENTENCES, canon, makeRng, PASSAGES } from '../src/all.js';

let pass = 0, fail = 0;
const eq = (a, b, msg) => { if (a === b) pass++; else { fail++; console.log('FAIL', msg, '|', a, '!=', b); } };
const ok = (c, msg) => eq(!!c, true, msg);

const bankWords = new Set();
for (const s of SENTENCES) for (const x of s.words) bankWords.add(canon(x.w));

// 1) التركيب: الأقسام والأحجام
for (const seed of [1, 2, 3, 17, 42]) {
  for (const level of [1, 2, 3]) {
    const s = sheet({ seed, level, dict: 6, drills: 4, reading: true });
    eq(s.dictation.length, 6, 'عدد الإملاء');
    eq(s.drills.length, 4, 'عدد التشكيل');
    ok(s.reading, 'نص قراءة موجود');
    ok(s.reading.level <= level, 'مستوى نص القراءة');
    // مفتاح الإملاء: كل الكلمات من البنك وبلا تكرار
    eq(new Set(s.dictation).size, 6, 'لا تكرار في الإملاء');
    for (const w of s.dictation) ok(bankWords.has(w), 'كلمة الإملاء من البنك');
    // مفتاح التشكيل: الإجابة هي الكلمة، والبدائل بلا تكرار، والسبب موجود
    for (const d of s.drills) {
      eq(d.choices[d.answer], d.word, 'الإجابة هي كلمة البنك');
      ok(bankWords.has(d.word), 'كلمة التدريب من البنك');
      eq(new Set(d.choices).size, d.choices.length, 'بدائل مكررة');
      ok(d.reason.length > 3, 'سبب');
      ok(d.context.includes('«'), 'سياق محدد');
    }
  }
}

// 2) حتمية البذرة
const a = sheet({ seed: 9, level: 3 });
const b = sheet({ seed: 9, level: 3 });
eq(JSON.stringify(a), JSON.stringify(b), 'نفس البذرة نفس الورقة');
const c = sheet({ seed: 10, level: 3 });
ok(JSON.stringify(a) !== JSON.stringify(c), 'بذرة أخرى ورقة أخرى');

// 3) الإعدادات: بلا قراءة، وأعداد مختلفة
const s0 = sheet({ seed: 4, level: 2, dict: 3, drills: 2, reading: false });
eq(s0.dictation.length, 3, 'إملاء ٣');
eq(s0.drills.length, 2, 'تشكيل ٢');
eq(s0.reading, null, 'بلا قراءة');

// 4) البنك الموروث متسق
ok(SENTENCES.length === 78, '٧٨ جملة');
ok(PASSAGES.length === 9, '٩ نصوص');

console.log(`نجح ${pass}، فشل ${fail}`);
process.exit(fail ? 1 : 0);
