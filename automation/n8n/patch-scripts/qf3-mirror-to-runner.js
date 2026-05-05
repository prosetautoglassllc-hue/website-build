// V3.6 Phase 2: mirror qf3_append.php into proset-runner.php between the
// "QUOTE FORM V3 — Standard customer quote form" header and the
// "FLEET QUOTE V1 — B2B single-page form" header.
const fs = require('fs');

const runnerPath = 'C:\\Users\\benkn\\projects\\proset-website-rebuild\\runner\\proset-runner.php';
const qf3Path    = 'C:\\Users\\benkn\\projects\\proset-website-rebuild\\runner\\qf3_append.php';

let runnerBuf = fs.readFileSync(runnerPath);
let qf3Buf    = fs.readFileSync(qf3Path);

// Strip UTF-8 BOM (EF BB BF) from qf3_append.php — it breaks PHP parser when
// concat'd into the middle of proset-runner.php.
if (qf3Buf[0] === 0xEF && qf3Buf[1] === 0xBB && qf3Buf[2] === 0xBF) {
  qf3Buf = qf3Buf.slice(3);
  console.log('Stripped UTF-8 BOM (3 bytes) from qf3_append.php buffer');
}

// Strip UTF-8 BOM from runner buffer if at front (defensive)
if (runnerBuf[0] === 0xEF && runnerBuf[1] === 0xBB && runnerBuf[2] === 0xBF) {
  console.log('NOTE: runner has BOM at start — preserving');
}

const runner = runnerBuf.toString('utf8');
const qf3raw = qf3Buf.toString('utf8');

// Also defensively strip a U+FEFF char if Node's utf8 decoder kept it (it does).
const qf3 = qf3raw.charCodeAt(0) === 0xFEFF ? qf3raw.slice(1) : qf3raw;

const runnerLines = runner.split(/\r?\n/);

let startLine = -1;
let endLine   = -1;

for (let i = 0; i < runnerLines.length; i++) {
  if (startLine === -1 && /QUOTE FORM V3.*Standard customer quote form/.test(runnerLines[i])) {
    startLine = i - 1;
  }
  if (startLine !== -1 && /FLEET QUOTE V1.*B2B single-page form/.test(runnerLines[i])) {
    endLine = i - 1;
    break;
  }
}

if (startLine === -1 || endLine === -1) {
  console.error('Could not locate QF3 boundaries. start=' + startLine + ' end=' + endLine);
  process.exit(2);
}

console.log('runner total lines:', runnerLines.length);
console.log('QF3 block: runner lines (1-based) ' + (startLine + 1) + ' .. ' + endLine + ' (replacing ' + (endLine - startLine) + ' lines)');
console.log('   start anchor:', runnerLines[startLine].slice(0, 80));
console.log('   end-1 anchor:', runnerLines[endLine - 1].slice(0, 80));
console.log('   end anchor   :', runnerLines[endLine].slice(0, 80));

// Trim leading whitespace/newlines/BOM of qf3 (file may start with BOM + blank line).
let qf3Content = qf3;
// Defense in depth: strip any combo of leading BOM + whitespace, repeatedly.
while (qf3Content.length > 0 && (qf3Content.charCodeAt(0) === 0xFEFF || /\s/.test(qf3Content.charAt(0)))) {
  qf3Content = qf3Content.slice(1);
}
// Also trim trailing whitespace, then add one blank line as separator.
qf3Content = qf3Content.replace(/\s+$/, '') + '\n\n';

// Strip lingering BOM lines / blank lines from the tail of `before` so we don't
// re-introduce a U+FEFF char when stitching.
let beforeLines = runnerLines.slice(0, startLine);
while (beforeLines.length > 0) {
  const last = beforeLines[beforeLines.length - 1];
  if (last === '' || last === '﻿' || /^[\s﻿]*$/.test(last)) {
    beforeLines.pop();
  } else {
    break;
  }
}
const before = beforeLines.join('\n');
const after  = runnerLines.slice(endLine).join('\n');

const out = before + '\n\n' + qf3Content + after;
fs.writeFileSync(runnerPath, out, 'utf8');
console.log('Written. New runner size:', out.length, 'bytes,', out.split(/\r?\n/).length, 'lines.');
