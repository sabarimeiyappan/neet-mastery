// Run from the project root:   node make_paper.cjs NEET_Mock_180_Questions.csv
// Creates:
//   public/paper.enc               encrypted questions WITHOUT answers (safe to commit and deploy)
//   exam-secret/paper-key.txt      the key to paste into Firestore (testKey/main). NEVER commit this.
//   exam-secret/answer-key.csv     the answer key for the grading sheet. NEVER commit this.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const file = process.argv[2];
if (!file) { console.error('Usage: node make_paper.cjs <questions.csv>'); process.exit(1); }

function parseCsv(t) {
  t = t.replace(/^\uFEFF/, '');
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = []; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

const raw = fs.readFileSync(file, 'utf8');
const rows = parseCsv(raw);
const head = rows.shift().map((h) => h.trim());
const col = (n) => { const i = head.indexOf(n); if (i < 0) { console.error('Missing column: ' + n); process.exit(1); } return i; };
const [cNo, cSub, cChap, cQ, cA, cB, cC, cD, cAns] = ['No', 'Subject', 'Chapter', 'Question', 'A', 'B', 'C', 'D', 'Answer'].map(col);

const problems = [];
const q = rows.map((r, i) => {
  const o = [r[cA], r[cB], r[cC], r[cD]].map((x) => (x || '').trim());
  const ans = (r[cAns] || '').trim().toUpperCase();
  if (!r[cQ] || !r[cQ].trim()) problems.push(`Row ${i + 1}: empty question`);
  if (o.some((x) => !x)) problems.push(`Row ${i + 1}: an option is empty`);
  if (new Set(o).size < 4) problems.push(`Row ${i + 1}: two options are the same`);
  if (!['A', 'B', 'C', 'D'].includes(ans)) problems.push(`Row ${i + 1}: Answer must be A, B, C or D`);
  return { n: i + 1, s: r[cSub].trim(), c: r[cChap].trim(), t: r[cQ].trim(), o };
});
if (problems.length) { console.error('Fix these first:\n' + problems.join('\n')); process.exit(1); }
if (q.length !== 180) console.warn(`WARNING: ${q.length} questions found (expected 180).`);

const key = crypto.randomBytes(32);
const iv = crypto.randomBytes(12);
const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
const enc = Buffer.concat([cipher.update(JSON.stringify({ q }), 'utf8'), cipher.final()]);
const out = Buffer.concat([iv, enc, cipher.getAuthTag()]);

fs.mkdirSync('public', { recursive: true });
fs.mkdirSync('exam-secret', { recursive: true });
fs.writeFileSync(path.join('public', 'paper.enc'), out);
fs.writeFileSync(path.join('exam-secret', 'paper-key.txt'), key.toString('base64'));
fs.copyFileSync(file, path.join('exam-secret', 'answer-key.csv'));

console.log(`\nDone. ${q.length} questions encrypted into public/paper.enc (${out.length} bytes).`);
console.log('\nPaste this into Firestore -> testKey -> main -> field "key" (string):\n');
console.log(key.toString('base64'));
console.log('\nAdd "exam-secret/" to .gitignore so the key is never pushed.\n');
