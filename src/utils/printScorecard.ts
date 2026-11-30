import { escapeHtml, formatTime } from './format';
import type { ExamStats } from './scoring';
import { MOTIVATIONAL_QUOTES } from '../config/quotes';

interface PrintArgs {
  name: string;
  email: string;
  subject: string;
  topic: string;
  stats: ExamStats;
  timeSpentSeconds: number;
}

/** Opens a print window with the 2-page scorecard. Returns false if the popup was blocked. */
export function printScorecard(a: PrintArgs): boolean {
  const w = window.open('', '_blank', 'width=950,height=800');
  if (!w) return false;

  const { stats } = a;
  const perQ = Math.round(a.timeSpentSeconds / (stats.total || 1));
  const e = escapeHtml;

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8" />
<title>NEET Mastery Scorecard - ${e(a.name)}</title>
<style>
body{font-family:Arial,sans-serif;padding:40px;color:#1e293b;line-height:1.6;background:#fff}
.page{page-break-after:always;min-height:95vh;display:flex;flex-direction:column;justify-content:space-between}
.header{border-bottom:3px solid #059669;padding-bottom:18px;margin-bottom:25px}
.header h1{color:#059669;margin:0;font-size:26px;font-weight:900}
.header .sub{font-size:12px;font-weight:bold;color:#64748b;text-transform:uppercase}
.meta{font-size:13px;color:#334155;margin-top:10px;font-family:monospace;background:#f1f5f9;padding:12px;border-radius:8px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px;margin:25px 0}
.card{border:1px solid #cbd5e1;padding:20px;border-radius:12px;background:#f8fafc}
.card h3{margin:0 0 8px;font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:.8px}
.card .val{font-size:30px;font-weight:900;color:#0f172a}
.note{font-size:11px;color:#64748b;margin-top:4px}
.section{margin-top:20px;padding:22px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0}
.section h2{font-size:15px;text-transform:uppercase;margin:0 0 12px;border-bottom:2px solid #e2e8f0;padding-bottom:6px}
.section ul{margin:0;padding-left:20px;font-size:13px;color:#334155}.section li{margin-bottom:8px}
.motivation{background:#ecfdf5;border:1.5px solid #a7f3d0;padding:20px;border-radius:12px;margin-top:20px}
.motivation h3{color:#065f46;margin:0 0 8px;font-size:13px;text-transform:uppercase}
.motivation p{margin:0;font-size:14px;color:#047857;font-style:italic;font-weight:bold}
.footer{border-top:1px solid #cbd5e1;padding-top:15px;font-size:11px;color:#64748b;font-family:monospace;display:flex;justify-content:space-between;margin-top:30px}
@media print{body{padding:0}}
</style></head><body>
<div class="page"><div>
  <div class="header"><h1>NEET Mastery - Official CBT Scorecard</h1><div class="sub">National Testing Agency Merit Simulation Protocol</div></div>
  <div class="meta"><strong>Candidate:</strong> ${e(a.name)} (${e(a.email)})<br/>
  <strong>Subject:</strong> ${e(a.subject)} • <strong>Topic:</strong> ${e(a.topic)}<br/>
  <strong>Timestamp:</strong> ${e(new Date().toLocaleString())}</div>
  <div class="grid">
    <div class="card"><h3>Total Exam Score</h3><div class="val" style="color:#e11d48">${stats.score} / 60</div><div class="note">Marking: +4 Correct, -1 Incorrect</div></div>
    <div class="card"><h3>Overall Accuracy</h3><div class="val" style="color:#059669">${stats.accuracy}%</div><div class="note">${stats.correct} correct out of ${stats.attempted} attempted</div></div>
    <div class="card"><h3>Time Taken</h3><div class="val" style="color:#4f46e5;font-family:monospace">${formatTime(a.timeSpentSeconds)}</div><div class="note">Target cadence: ~60s per question</div></div>
    <div class="card"><h3>Question Breakdown</h3><div style="font-size:14px;font-weight:bold;margin-top:10px"><span style="color:#059669">${stats.correct} Correct</span> • <span style="color:#e11d48">${stats.wrong} Wrong</span> • <span style="color:#64748b">${stats.skipped} Skipped</span></div></div>
  </div>
  <div class="section"><h2>Pace Summary</h2><p style="font-size:13px;margin:0">Average response time: <strong>${perQ}s per question</strong>.</p></div>
</div><div class="footer"><span>Page 1 of 2</span><span>NEET Mastery</span></div></div>
<div class="page"><div>
  <div class="header"><h1>Diagnostic Analysis &amp; Action Plan</h1><div class="sub">Personalized Growth Roadmap</div></div>
  <div class="section"><h2>Weak Areas</h2><ul>${
    stats.weakAreas.length
      ? stats.weakAreas.slice(0, 5).map((x) => `<li>${e(x)}</li>`).join('')
      : '<li>No NCERT-referenced mistakes recorded. Review chapter tables and diagrams.</li>'
  }</ul></div>
  <div class="section"><h2>Action Tips</h2><ul>
    <li>Re-read the NCERT pages where negative marks were lost.</li>
    <li>Keep a Mistakes Notebook for recurring conceptual traps.</li>
    <li>${stats.skipped} question(s) were left unattempted — a blank costs 0, a wild guess can cost 5 marks.</li>
  </ul></div>
  <div class="motivation"><h3>Aspirant Motivation</h3><p>"${e(MOTIVATIONAL_QUOTES[0].quote)}"</p></div>
</div><div class="footer"><span>Page 2 of 2</span><span>NEET Mastery</span></div></div>
<script>window.onload=function(){setTimeout(function(){window.print()},400)}</script>
</body></html>`;

  w.document.write(html);
  w.document.close();
  return true;
}
