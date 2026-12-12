import { loadQuestionBank } from './question-bank.js';
import {
  evaluateAttempt,
  pickNextQuestion,
  prepareQuestionView,
} from './quiz-engine.js';
import { createQuizView } from './quiz-view.js';
import {
  getAccuracy,
  loadSessionStats,
  pushRecentId,
  recordFirstAttempt,
  resetSessionStats,
} from './session-stats.js';

const view = createQuizView();
let bank = null;
let stats = loadSessionStats();
let currentView = null;
let phase = 'loading';
let hasScoredCurrent = false;
let isAdvancing = false;

function syncStatsBar() {
  view.renderStats(stats, getAccuracy(stats));
}

function showNextQuestion({ moveFocus = false } = {}) {
  if (!bank || isAdvancing) {
    return;
  }
  isAdvancing = true;
  try {
    const picked = pickNextQuestion(bank.part2Pool, bank.part1Pool, stats.recentIds);
    currentView = prepareQuestionView(picked);
    hasScoredCurrent = false;
    phase = 'idle';

    stats = pushRecentId(stats, picked.id);
    view.renderQuestion(currentView);
    if (moveFocus) {
      view.focusPrompt();
    }
  } finally {
    isAdvancing = false;
  }
}

function handleOptionPick(chosenIndex) {
  if (!currentView || (phase !== 'idle' && phase !== 'wrong-thinking')) {
    return;
  }
  const result = evaluateAttempt(currentView, chosenIndex);
  const isFirstAttempt = !hasScoredCurrent;

  if (isFirstAttempt) {
    hasScoredCurrent = true;
    stats = recordFirstAttempt(stats, result.isCorrect);
    syncStatsBar();
  }

  if (result.isCorrect) {
    const wasRetried = phase === 'wrong-thinking';
    phase = 'solved';
    view.markSolved(currentView, chosenIndex, wasRetried);
  } else {
    phase = 'wrong-thinking';
    view.markOptionWrong(chosenIndex);
  }
}

function handleRevealClick() {
  if (!currentView) {
    return;
  }
  if (phase === 'wrong-thinking') {
    phase = 'revealed';
    view.revealCorrectAnswer(currentView);
  } else if (phase === 'revealed') {
    view.toggleRevealPanel();
  }
}

async function initQuiz() {
  phase = 'loading';
  syncStatsBar();
  view.renderLoading();
  try {
    bank = await loadQuestionBank();
    showNextQuestion({ moveFocus: false });
  } catch (error) {
    phase = 'error';
    const message = error instanceof Error
      ? error.message
      : 'Không thể tải câu hỏi. Vui lòng thử lại.';
    view.renderError(message, initQuiz);
  }
}

view.els.optionsList.addEventListener('click', (event) => {
  const btn = event.target.closest('button.option-btn');
  if (!btn || btn.disabled) {
    return;
  }
  const idx = Number(btn.dataset.index);
  if (Number.isInteger(idx)) {
    handleOptionPick(idx);
  }
});

view.els.revealBtn.addEventListener('click', handleRevealClick);

view.els.nextBtn.addEventListener('click', () => {
  if (phase === 'solved' || phase === 'revealed') {
    showNextQuestion({ moveFocus: true });
  }
});

view.els.resetBtn.addEventListener('click', () => {
  if (!view.els.resetDialog.open) {
    view.els.resetDialog.showModal();
  }
});

view.els.resetDialog.addEventListener('close', () => {
  const decision = view.els.resetDialog.returnValue;
  view.els.resetDialog.returnValue = '';
  if (decision === 'confirm') {
    stats = resetSessionStats();
    syncStatsBar();
    if (bank) {
      showNextQuestion({ moveFocus: true });
    }
  }
});

document.addEventListener('keydown', (event) => {
  if (view.els.resetDialog.open || event.ctrlKey || event.metaKey || event.altKey || event.repeat) {
    return;
  }
  if (event.key >= '1' && event.key <= '4') {
    if (phase === 'idle' || phase === 'wrong-thinking') {
      const idx = Number(event.key) - 1;
      const btn = view.els.optionsList.querySelector(`button[data-index="${idx}"]`);
      if (btn && !btn.disabled) {
        event.preventDefault();
        handleOptionPick(idx);
      }
    }
    return;
  }
  if (event.key === 'Enter' && (phase === 'solved' || phase === 'revealed')) {
    if (!event.target.closest('button, a, dialog, summary, input, select, textarea')) {
      event.preventDefault();
      showNextQuestion({ moveFocus: true });
    }
  }
});

initQuiz();
