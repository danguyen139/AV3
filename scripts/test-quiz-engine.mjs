import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PART2_PROBABILITY,
  evaluateAttempt,
  pickNextQuestion,
  prepareQuestionView,
} from '../js/quiz-engine.js';
import {
  MAX_RECENT_IDS,
  STORAGE_KEY,
  createEmptyStats,
  getAccuracy,
  loadSessionStats,
  pushRecentId,
  recordFirstAttempt,
  resetSessionStats,
  sanitizeStats,
} from '../js/session-stats.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const part2Raw = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'data', 'questions-part2.json'), 'utf8')
);
const unit56Pool = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'data', 'questions-unit5-6-focus.json'), 'utf8')
);
const part2Pool = [...part2Raw, ...unit56Pool];
const part1Pool = JSON.parse(
  fs.readFileSync(path.join(repoRoot, 'data', 'questions-part1-generated.json'), 'utf8')
);

function createSeededRng(seed = 20261212) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
  };
}

function createThrowingStorage() {
  return {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  };
}

// 1. Monte Carlo 10,000 draws with recentIds = []
{
  assert.equal(PART2_PROBABILITY, 0.8);
  const rng = createSeededRng(42);
  const runs = 10000;
  let examPoolCount = 0;
  let part2FocusCount = 0;
  let unit56Count = 0;
  let totalFocusCount = 0;

  for (let i = 0; i < runs; i += 1) {
    const q = pickNextQuestion(part2Pool, part1Pool, [], rng);
    if (q.source === 'part2' || q.source === 'unit5_6_focus') {
      examPoolCount += 1;
      if (q.examFocus) {
        totalFocusCount += 1;
      }
      if (q.source === 'part2' && q.examFocus) {
        part2FocusCount += 1;
      } else if (q.source === 'unit5_6_focus') {
        unit56Count += 1;
      }
    }
  }

  const examPoolPct = (examPoolCount / runs) * 100;
  const part2FocusPct = (part2FocusCount / runs) * 100;
  const unit56Pct = (unit56Count / runs) * 100;
  const totalFocusPct = (totalFocusCount / runs) * 100;
  assert.ok(
    examPoolPct >= 78 && examPoolPct <= 82,
    `Exam pool ratio ${examPoolPct.toFixed(2)}% outside [78%, 82%]`
  );
  assert.ok(
    part2FocusPct >= 24.0 && part2FocusPct <= 28.0,
    `Part 2 [RA THI] ratio ${part2FocusPct.toFixed(2)}% outside [24.0%, 28.0%]`
  );
  assert.ok(
    unit56Pct >= 22.9 && unit56Pct <= 26.9,
    `Unit 5-6 Zoom [RA THI] ratio ${unit56Pct.toFixed(2)}% outside [22.9%, 26.9%]`
  );
  assert.ok(
    totalFocusPct >= 48.5 && totalFocusPct <= 53.3,
    `Total examFocus ratio ${totalFocusPct.toFixed(2)}% outside [48.5%, 53.3%]`
  );
  console.log(
    `Monte Carlo (N=${runs}): Exam Pool = ${examPoolPct.toFixed(2)}%, Part 2 [RA THI] = ${part2FocusPct.toFixed(2)}%, Unit 5-6 Zoom = ${unit56Pct.toFixed(2)}%, Total Exam Focus = ${totalFocusPct.toFixed(2)}%`
  );
}

// 2. recentIds exclusion + full-pool fallback
{
  const smallP2 = part2Pool.slice(0, 3);
  const smallP1 = part1Pool.slice(0, 2);
  const excluded = [smallP2[0].id, smallP2[1].id];
  for (let i = 0; i < 50; i += 1) {
    const picked = pickNextQuestion(smallP2, smallP1, excluded, () => 0.1);
    assert.equal(picked.id, smallP2[2].id);
  }
  const allP2Excluded = smallP2.map((q) => q.id);
  const fallbackPicked = pickNextQuestion(smallP2, smallP1, allP2Excluded, () => 0.1);
  assert.ok(allP2Excluded.includes(fallbackPicked.id));
}

// 3. preserveOptionOrder = true must never shuffle (1,000 runs each)
{
  const preserveIds = ['p2-s3-26', 'p2-s3-27', 'p2-s3-28'];
  const rng = createSeededRng(99);
  for (const id of preserveIds) {
    const q = part2Pool.find((item) => item.id === id);
    assert.ok(q, `Missing ${id}`);
    assert.equal(q.preserveOptionOrder, true);
    for (let i = 0; i < 1000; i += 1) {
      const view = prepareQuestionView(q, rng);
      assert.deepEqual(view.options, q.options);
      assert.equal(view.correctIndex, q.answerIndex);
      assert.equal(view.options[3], 'B & C are correct');
    }
  }
}

// 4. Shuffled question preserves correct text mapping and actually varies order
{
  for (const sample of [part2Pool.find((item) => !item.preserveOptionOrder), unit56Pool[0]]) {
    assert.ok(sample);
    assert.equal(sample.preserveOptionOrder, false);
    const expectedAnswerText = sample.options[sample.answerIndex];
    const rng = createSeededRng(7);
    const seenOrders = new Set();

    for (let i = 0; i < 500; i += 1) {
      const view = prepareQuestionView(sample, rng);
      assert.equal(view.options[view.correctIndex], expectedAnswerText);
      seenOrders.add(view.options.join('|'));
    }
    assert.ok(seenOrders.size > 1, `Expected Fisher-Yates shuffle to vary option order for ${sample.id}`);
  }
}

// 5. evaluateAttempt must not leak answer info
{
  const q = part2Pool[0];
  const view = prepareQuestionView(q, () => 0.5);
  const wrongIdx = (view.correctIndex + 1) % 4;

  const wrongResult = evaluateAttempt(view, wrongIdx);
  assert.deepEqual(Object.keys(wrongResult).sort(), ['chosenIndex', 'isCorrect']);
  assert.equal(wrongResult.isCorrect, false);
  assert.equal(wrongResult.chosenIndex, wrongIdx);

  const rightResult = evaluateAttempt(view, view.correctIndex);
  assert.deepEqual(rightResult, { isCorrect: true, chosenIndex: view.correctIndex });
}

// 6. session-stats validation, storage resilience, and accuracy
{
  assert.equal(getAccuracy(createEmptyStats()), 0);
  assert.equal(getAccuracy({ total: 4, correct: 3, wrong: 1, recentIds: [] }), 75);

  const invalidCases = [
    null,
    [],
    { total: -1, correct: 0, wrong: 0, recentIds: [] },
    { total: 2, correct: 2, wrong: 1, recentIds: [] },
    { total: 1.5, correct: 1, wrong: 0, recentIds: [] },
    { total: 1, correct: 1, wrong: 0, recentIds: [123] },
    { total: 1, correct: 1, wrong: 0, recentIds: [''] },
  ];
  for (const raw of invalidCases) {
    const cleaned = sanitizeStats(raw);
    assert.deepEqual(cleaned, createEmptyStats());
  }

  const withProto = JSON.parse(
    '{"total":1,"correct":1,"wrong":0,"recentIds":["a"],"__proto__":{"polluted":true}}'
  );
  const cleanedProto = sanitizeStats(withProto);
  assert.deepEqual(cleanedProto, { total: 1, correct: 1, wrong: 0, recentIds: ['a'] });
  assert.equal(Object.hasOwn(cleanedProto, '__proto__'), false);
  assert.equal(Object.prototype.polluted, undefined);

  const throwingStore = createThrowingStorage();
  let stats = loadSessionStats(throwingStore);
  assert.deepEqual(stats, createEmptyStats());
  stats = recordFirstAttempt(stats, true, throwingStore);
  assert.equal(stats.total, 1);
  assert.equal(stats.correct, 1);

  const memStore = createMemoryStorage();
  memStore.setItem(STORAGE_KEY, '{corrupt json');
  stats = loadSessionStats(memStore);
  assert.deepEqual(stats, createEmptyStats());

  stats = recordFirstAttempt(stats, false, memStore);
  stats = recordFirstAttempt(stats, true, memStore);
  for (let i = 0; i < 20; i += 1) {
    stats = pushRecentId(stats, `q-${i}`, memStore);
  }
  stats = pushRecentId(stats, 'q-5', memStore);

  const reloaded = loadSessionStats(memStore);
  assert.equal(reloaded.total, 2);
  assert.equal(reloaded.correct, 1);
  assert.equal(reloaded.wrong, 1);
  assert.equal(reloaded.recentIds.length, MAX_RECENT_IDS);
  assert.equal(reloaded.recentIds[reloaded.recentIds.length - 1], 'q-5');

  const reset = resetSessionStats(memStore);
  assert.deepEqual(reset, createEmptyStats());
  assert.deepEqual(loadSessionStats(memStore), createEmptyStats());
}

console.log('All quiz engine and session stats tests PASSED.');
