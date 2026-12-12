const PART2_PATH = './data/questions-part2.json';
const PART1_PATH = './data/questions-part1-generated.json';

/**
 * Validate an individual question object loaded from JSON.
 * Ensures malformed data fails fast instead of causing NaN or runtime crashes.
 */
function assertValidQuestion(item, index, label) {
  if (!item || typeof item !== 'object') {
    throw new Error(`Dữ liệu ${label}[${index}] không hợp lệ.`);
  }
  if (typeof item.id !== 'string' || !item.id.trim()) {
    throw new Error(`Thiếu mã câu hỏi tại ${label}[${index}].`);
  }
  if (typeof item.prompt !== 'string' || !item.prompt.trim()) {
    throw new Error(`Thiếu nội dung câu hỏi tại ${item.id}.`);
  }
  if (!Array.isArray(item.options) || item.options.length !== 4) {
    throw new Error(`Câu ${item.id} phải có đúng 4 phương án.`);
  }
  for (const option of item.options) {
    if (typeof option !== 'string' || !option.trim()) {
      throw new Error(`Câu ${item.id} có phương án trống.`);
    }
  }
  if (!Number.isInteger(item.answerIndex) || item.answerIndex < 0 || item.answerIndex > 3) {
    throw new Error(`Câu ${item.id} có answerIndex không hợp lệ.`);
  }
  if (typeof item.weight !== 'number' || !Number.isFinite(item.weight) || item.weight <= 0) {
    throw new Error(`Câu ${item.id} có weight không hợp lệ.`);
  }
  if (typeof item.examFocus !== 'boolean' || typeof item.preserveOptionOrder !== 'boolean') {
    throw new Error(`Câu ${item.id} thiếu cờ boolean bắt buộc.`);
  }
}

async function fetchJsonPool(path, label) {
  let response;
  try {
    response = await fetch(path);
  } catch {
    throw new Error(`Không thể kết nối để tải ${label}. Hãy kiểm tra mạng và thử lại.`);
  }
  if (!response.ok) {
    throw new Error(`Lỗi tải ${label} (HTTP ${response.status}).`);
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Dữ liệu ${label} không phải JSON hợp lệ.`);
  }
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`Ngân hàng ${label} rỗng hoặc sai định dạng.`);
  }
  data.forEach((item, index) => assertValidQuestion(item, index, label));
  return data;
}

/**
 * Load both Part 2 (80% source) and Part 1 generated variants (20% source).
 */
export async function loadQuestionBank() {
  const [part2Pool, part1Pool] = await Promise.all([
    fetchJsonPool(PART2_PATH, 'ngân hàng Phần 2'),
    fetchJsonPool(PART1_PATH, 'biến thể Phần 1'),
  ]);
  return { part2Pool, part1Pool };
}
