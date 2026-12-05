/**
 * Automated check for AC-16 and AC-17 (mountain ridge geometry).
 * Run:  npx tsx scripts/check-ridge.ts
 * (tsx is downloaded on demand by npx; it is not a project dependency.)
 */
import raw from '../src/content/peaks.json';
import { buildRidge, buildFacets, validateRidge } from '../src/lib/ridge';

let failures = 0;
function check(name: string, peaks: { slug: string; altitude: number }[]) {
  const ridge = buildRidge(peaks);
  const problems = validateRidge(ridge);
  const facets = buildFacets(ridge);
  const ok = problems.length === 0;
  if (!ok) failures++;
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${name}: ${peaks.length} peaks, ${ridge.points.length} ridge points, ` +
      `${facets.snow.length} snow caps${ok ? '' : '\n      ' + problems.join('\n      ')}`
  );
}

// 1. the real data file
check('peaks.json (real data)', raw.peaks);

// 2. a determinism check: same data twice gives identical geometry
const a = JSON.stringify(buildRidge(raw.peaks));
const b = JSON.stringify(buildRidge(raw.peaks));
if (a !== b) {
  failures++;
  console.log('FAIL  determinism: two runs differ');
} else {
  console.log('PASS  determinism: two runs are identical');
}

// 3. AC-12 style: one more peak adds exactly one summit
const more = [...raw.peaks, { slug: 'test-peak', altitude: 3900 }];
const r1 = buildRidge(raw.peaks).summits.length;
const r2 = buildRidge(more).summits.length;
if (r2 !== r1 + 1) {
  failures++;
  console.log(`FAIL  adding a peak: ${r1} -> ${r2}`);
} else {
  console.log(`PASS  adding a peak: ${r1} -> ${r2} summits`);
}

// 4. stress test: many random data sets with 1..20 peaks
let seed = 12345;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
for (let n = 1; n <= 20; n++) {
  for (let rep = 0; rep < 25; rep++) {
    const peaks = Array.from({ length: n }, (_, i) => ({
      slug: `p${n}-${rep}-${i}`,
      altitude: 1500 + Math.round(rnd() * 3000),
    }));
    const problems = validateRidge(buildRidge(peaks));
    if (problems.length) {
      failures++;
      console.log(`FAIL  random n=${n} rep=${rep}: ${problems[0]}`);
    }
  }
}
console.log(failures === 0 ? 'PASS  stress test: 500 random data sets (1-20 peaks)' : 'stress test had failures');

process.exit(failures === 0 ? 0 : 1);
