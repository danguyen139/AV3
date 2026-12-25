const PART2_PATH = './data/questions-part2.json?v=5';
const UNIT56_PATH = './data/questions-unit5-6-focus.json?v=5';
const PART1_PATH = './data/questions-part1-generated.json?v=5';

/**
 * Validate an individual question object loaded from JSON.
 * Ensures malformed data fails fast instead of causing NaN or runtime crashes.
 */
function assertValidQuestion(item, index, label) {
  if (!item || typeof item !== 'object') {
    throw new Error(`Invalid item at ${label}[${index}].`);
  }
  if (typeof item.id !== 'string' || !item.id.trim()) {
    throw new Error(`Missing question id at ${label}[${index}].`);
  }
  if (typeof item.prompt !== 'string' || !item.prompt.trim()) {
    throw new Error(`Missing question prompt for ${item.id}.`);
  }
  if (!Array.isArray(item.options) || item.options.length !== 4) {
    throw new Error(`Question ${item.id} must have exactly 4 options.`);
  }
  for (const option of item.options) {
    if (typeof option !== 'string' || !option.trim()) {
      throw new Error(`Question ${item.id} contains an empty option.`);
    }
  }
  if (!Number.isInteger(item.answerIndex) || item.answerIndex < 0 || item.answerIndex > 3) {
    throw new Error(`Question ${item.id} has an invalid answerIndex.`);
  }
  if (typeof item.weight !== 'number' || !Number.isFinite(item.weight) || item.weight <= 0) {
    throw new Error(`Question ${item.id} has an invalid weight.`);
  }
  if (typeof item.examFocus !== 'boolean' || typeof item.preserveOptionOrder !== 'boolean') {
    throw new Error(`Question ${item.id} is missing required boolean flags.`);
  }
}

async function fetchJsonPool(path, label) {
  let response;
  try {
    response = await fetch(path);
  } catch {
    throw new Error(`Could not connect to load ${label}. Check your connection and try again.`);
  }
  if (!response.ok) {
    throw new Error(`Failed to load ${label} (HTTP ${response.status}).`);
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Invalid JSON format in ${label}.`);
  }
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`${label} is empty or malformed.`);
  }
  data.forEach((item, index) => assertValidQuestion(item, index, label));
  return data;
}

/**
 * Load the 90% Exam Pool (Part 2 + Unit 5-6 Zoom focus) and 10% Part 1 practice pool.
 */
export async function loadQuestionBank() {
  const [part2ExamBank, unit56Focus, part1Pool] = await Promise.all([
    fetchJsonPool(PART2_PATH, 'Part 2 exam bank'),
    fetchJsonPool(UNIT56_PATH, 'Unit 5-6 Zoom focus bank'),
    fetchJsonPool(PART1_PATH, 'Part 1 practice bank'),
  ]);
  return { part2Pool: [...part2ExamBank, ...unit56Focus], part1Pool };
}
