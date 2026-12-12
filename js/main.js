import { loadQuestionBank } from './question-bank.js?v=4';
import {
  evaluateAttempt,
  pickNextQuestion,
  prepareQuestionView,
} from './quiz-engine.js?v=3';
import { createQuizView } from './quiz-view.js?v=3';
import {
  getAccuracy,
  loadSessionStats,
  pushRecentId,
  recordFirstAttempt,
  resetSessionStats,
} from './session-stats.js?v=3';
import { initThemeController } from './theme-controller.js?v=3';

const view = createQuizView();
initThemeController();

let bank = null;
let stats = loadSessionStats();
let currentView = null;
let phase = 'loading';
let hasScoredCurrent = false;
let isAdvancing = false;

const supportsNativePopover =
  typeof view.els.headerMenu?.showPopover === 'function';

function isHeaderMenuOpen() {
  const menu = view.els.headerMenu;
  if (!menu) return false;
  return supportsNativePopover
    ? menu.matches(':popover-open')
    : menu.classList.contains('is-open');
}

function hideHeaderMenu() {
  const menu = view.els.headerMenu;
  if (!menu || !isHeaderMenuOpen()) return;
  if (supportsNativePopover) {
    menu.hidePopover();
  } else {
    menu.classList.remove('is-open');
    view.els.headerMenuBtn?.setAttribute('aria-expanded', 'false');
  }
}

if (!supportsNativePopover && view.els.headerMenuBtn && view.els.headerMenu) {
  view.els.headerMenuBtn.setAttribute('aria-expanded', 'false');
  view.els.headerMenuBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const nextOpen = !view.els.headerMenu.classList.contains('is-open');
    view.els.headerMenu.classList.toggle('is-open', nextOpen);
    view.els.headerMenuBtn.setAttribute('aria-expanded', String(nextOpen));
  });
  document.addEventListener('click', (event) => {
    if (isHeaderMenuOpen() && !view.els.headerMenu.contains(event.target)) {
      hideHeaderMenu();
    }
  });
}

function syncStatsBar() {
  view.renderStats(stats, getAccuracy(stats));
}

function showNextQuestion({ moveFocus = false } = {}) {
  if (!bank || isAdvancing) return;
  isAdvancing = true;
  try {
    const picked = pickNextQuestion(bank.part2Pool, bank.part1Pool, stats.recentIds);
    currentView = prepareQuestionView(picked);
    hasScoredCurrent = false;
    phase = 'idle';

    stats = pushRecentId(stats, picked.id);
    view.renderQuestion(currentView);
    if (moveFocus) view.focusPrompt();
  } finally {
    isAdvancing = false;
  }
}

function handleOptionPick(chosenIndex) {
  if (!currentView || (phase !== 'idle' && phase !== 'wrong-thinking')) return;
  const result = evaluateAttempt(currentView, chosenIndex);
  if (!hasScoredCurrent) {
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
  if (!currentView) return;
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
      : 'Could not load questions. Please try again.';
    view.renderError(message, initQuiz);
  }
}

view.els.optionsList.addEventListener('click', (event) => {
  const btn = event.target.closest('button.option-btn');
  if (!btn || btn.disabled) return;
  const idx = Number(btn.dataset.index);
  if (Number.isInteger(idx)) handleOptionPick(idx);
});

view.els.revealBtn.addEventListener('click', handleRevealClick);

view.els.nextBtn.addEventListener('click', () => {
  if (phase === 'solved' || phase === 'revealed') {
    showNextQuestion({ moveFocus: true });
  }
});

view.els.resetBtn.addEventListener('click', () => {
  hideHeaderMenu();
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
    if (bank) showNextQuestion({ moveFocus: true });
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !supportsNativePopover && isHeaderMenuOpen()) {
    hideHeaderMenu();
    view.els.headerMenuBtn?.focus();
    return;
  }
  if (
    view.els.resetDialog.open ||
    isHeaderMenuOpen() ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.repeat
  ) {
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
