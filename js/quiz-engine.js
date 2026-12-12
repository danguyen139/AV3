export const PART2_PROBABILITY = 0.8;
export const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Pick one item from a non-empty pool proportional to positive item.weight.
 */
function pickWeighted(pool, rng) {
  let totalWeight = 0;
  for (const item of pool) {
    totalWeight += item.weight;
  }
  let threshold = rng() * totalWeight;
  for (const item of pool) {
    threshold -= item.weight;
    if (threshold <= 0) {
      return item;
    }
  }
  return pool[pool.length - 1];
}

/**
 * Two-stage weighted random question picker:
 * Stage 1: 80% Part 2 pool, 20% Part 1 generated pool.
 * Stage 2: weighted sampling within the chosen pool (examFocus=5, other Part2=3, Part1=1).
 * Excludes recentIds unless every item in the chosen pool was seen recently.
 */
export function pickNextQuestion(part2Pool, part1Pool, recentIds = [], rng = Math.random) {
  const hasPart2 = Array.isArray(part2Pool) && part2Pool.length > 0;
  const hasPart1 = Array.isArray(part1Pool) && part1Pool.length > 0;
  if (!hasPart2 && !hasPart1) {
    throw new Error('No questions available in the question bank.');
  }

  let selectedPool;
  if (hasPart2 && hasPart1) {
    selectedPool = rng() < PART2_PROBABILITY ? part2Pool : part1Pool;
  } else {
    selectedPool = hasPart2 ? part2Pool : part1Pool;
  }

  const recentSet = new Set(recentIds);
  const candidates = selectedPool.filter((question) => !recentSet.has(question.id));
  const activePool = candidates.length > 0 ? candidates : selectedPool;

  return pickWeighted(activePool, rng);
}

/**
 * Prepare a question presentation, shuffling options unless preserveOptionOrder is true.
 */
export function prepareQuestionView(question, rng = Math.random) {
  if (question.preserveOptionOrder === true) {
    return {
      id: question.id,
      source: question.source,
      priority: question.priority,
      prompt: question.prompt,
      options: [...question.options],
      correctIndex: question.answerIndex,
      examFocus: question.examFocus,
      preserveOptionOrder: true,
      explanation: question.explanation || '',
    };
  }

  const indices = [0, 1, 2, 3];
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  const options = indices.map((originalIdx) => question.options[originalIdx]);
  const correctIndex = indices.indexOf(question.answerIndex);

  return {
    id: question.id,
    source: question.source,
    priority: question.priority,
    prompt: question.prompt,
    options,
    correctIndex,
    examFocus: question.examFocus,
    preserveOptionOrder: false,
    explanation: question.explanation || '',
  };
}

/**
 * Evaluate a user's chosen option without leaking the correct answer on a wrong attempt.
 */
export function evaluateAttempt(questionView, chosenIndex) {
  if (!Number.isInteger(chosenIndex) || chosenIndex < 0 || chosenIndex > 3) {
    throw new Error('Invalid option index.');
  }
  return {
    isCorrect: chosenIndex === questionView.correctIndex,
    chosenIndex,
  };
}
