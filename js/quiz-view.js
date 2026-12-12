import { OPTION_LETTERS } from './quiz-engine.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_ATTRS = {
  class: 'icon', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
};

function createSvgIcon(kind) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  for (const [k, v] of Object.entries(SVG_ATTRS)) svg.setAttribute(k, v);
  const paths = kind === 'check' ? ['M20 6 9 17l-5-5'] : ['M18 6 6 18', 'm6 6 12 12'];
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function createOptionButton(optionText, idx) {
  const btn = createEl('button', 'option-btn');
  btn.type = 'button';
  btn.dataset.index = String(idx);
  const iconSlot = createEl('span', 'option-status-icon');
  iconSlot.setAttribute('aria-hidden', 'true');
  btn.append(
    createEl('span', 'option-letter', OPTION_LETTERS[idx]),
    createEl('span', 'option-text', optionText),
    iconSlot
  );
  return btn;
}

export function createQuizView(doc = document) {
  const byId = (id) => doc.getElementById(id);
  const els = {
    statTotal: byId('stat-total'),
    statCorrect: byId('stat-correct'),
    statWrong: byId('stat-wrong'),
    statAccuracy: byId('stat-accuracy'),
    resetBtn: byId('reset-session-btn'),
    headerMenuBtn: byId('header-menu-btn'),
    headerMenu: byId('header-menu'),
    statusPanel: byId('status-panel'),
    quizCard: byId('quiz-card'),
    focusIndicator: byId('exam-focus-indicator'),
    prompt: byId('question-prompt'),
    optionsList: byId('options-list'),
    feedbackBanner: byId('feedback-banner'),
    revealPanel: byId('answer-reveal-panel'),
    srAnnouncer: byId('sr-announcer'),
    actionBar: byId('action-bar'),
    revealBtn: byId('reveal-answer-btn'),
    nextBtn: byId('next-question-btn'),
    resetDialog: byId('reset-dialog'),
  };

  function getOptionButtons() {
    return Array.from(els.optionsList.querySelectorAll('button.option-btn'));
  }

  function setBanner(toneClass, iconKind, message) {
    els.feedbackBanner.className = `feedback-banner ${toneClass}`;
    els.feedbackBanner.replaceChildren(createSvgIcon(iconKind), createEl('span', '', message));
    els.feedbackBanner.hidden = false;
  }

  function populateRevealPanel(prefix, questionView, isSuccessTone) {
    const letter = OPTION_LETTERS[questionView.correctIndex];
    const correctText = questionView.options[questionView.correctIndex];
    const children = [createEl('p', 'reveal-answer-line', `${prefix}: ${letter}. ${correctText}`)];
    if (questionView.explanation) {
      children.push(createEl('p', 'reveal-explanation', questionView.explanation));
    }
    els.revealPanel.className = isSuccessTone ? 'reveal-panel is-success-tone' : 'reveal-panel';
    els.revealPanel.replaceChildren(...children);
    els.revealPanel.hidden = false;
  }

  function markButtonState(index, stateClass, iconKind) {
    const btn = getOptionButtons()[index];
    if (!btn) return;
    btn.disabled = true;
    btn.classList.add(stateClass);
    btn.querySelector('.option-status-icon')?.replaceChildren(createSvgIcon(iconKind));
  }

  return {
    els,

    renderStats(stats, accuracy) {
      els.statTotal.textContent = String(stats.total);
      els.statCorrect.textContent = String(stats.correct);
      els.statWrong.textContent = String(stats.wrong);
      els.statAccuracy.textContent = `${accuracy}%`;
    },

    renderLoading() {
      els.quizCard.hidden = true;
      els.actionBar.hidden = true;
      els.statusPanel.replaceChildren(createEl('p', '', 'Loading English 3 question bank...'));
      els.statusPanel.hidden = false;
    },

    renderError(message, onRetry) {
      els.quizCard.hidden = true;
      els.actionBar.hidden = true;
      const retryBtn = createEl('button', 'btn btn-primary', 'Try again');
      retryBtn.type = 'button';
      retryBtn.addEventListener('click', onRetry);
      els.statusPanel.replaceChildren(createEl('p', '', message), retryBtn);
      els.statusPanel.hidden = false;
    },

    renderQuestion(questionView) {
      els.statusPanel.replaceChildren();
      els.statusPanel.hidden = true;
      els.feedbackBanner.replaceChildren();
      els.feedbackBanner.className = 'feedback-banner';
      els.feedbackBanner.hidden = true;
      els.revealPanel.replaceChildren();
      els.revealPanel.className = 'reveal-panel';
      els.revealPanel.hidden = true;
      els.revealBtn.hidden = true;
      els.revealBtn.setAttribute('aria-expanded', 'false');
      els.nextBtn.disabled = true;
      els.srAnnouncer.textContent = '';

      els.focusIndicator.hidden = !questionView.examFocus;
      els.prompt.textContent = questionView.prompt;
      const fragment = doc.createDocumentFragment();
      questionView.options.forEach((text, idx) => fragment.append(createOptionButton(text, idx)));
      els.optionsList.replaceChildren(fragment);
      els.quizCard.hidden = false;
      els.actionBar.hidden = false;
    },

    markOptionWrong(chosenIndex) {
      const wasFocused = getOptionButtons()[chosenIndex] === doc.activeElement;
      markButtonState(chosenIndex, 'is-wrong', 'x');
      const letter = OPTION_LETTERS[chosenIndex];
      setBanner('is-error', 'x', 'Incorrect. Try again or tap Show answer.');
      els.revealBtn.hidden = false;
      els.revealBtn.setAttribute('aria-expanded', 'false');
      els.srAnnouncer.textContent = `Option ${letter} is incorrect. Try again or tap Show answer.`;
      if (wasFocused) {
        (getOptionButtons().find((b) => !b.disabled) || els.revealBtn).focus({ preventScroll: true });
      }
    },

    revealCorrectAnswer(questionView) {
      const hadFocusInOptions = els.optionsList.contains(doc.activeElement);
      getOptionButtons().forEach((btn) => { btn.disabled = true; });
      markButtonState(questionView.correctIndex, 'is-correct', 'check');
      populateRevealPanel('Correct answer', questionView, false);
      els.revealBtn.setAttribute('aria-expanded', 'true');
      els.nextBtn.disabled = false;
      const letter = OPTION_LETTERS[questionView.correctIndex];
      els.srAnnouncer.textContent = `Correct answer: ${letter}. ${questionView.options[questionView.correctIndex]}`;
      if (hadFocusInOptions) els.nextBtn.focus({ preventScroll: true });
    },

    toggleRevealPanel() {
      const willOpen = els.revealPanel.hidden;
      els.revealPanel.hidden = !willOpen;
      els.revealBtn.setAttribute('aria-expanded', String(willOpen));
    },

    markSolved(questionView, chosenIndex, wasRetried) {
      const hadFocusInOptions = els.optionsList.contains(doc.activeElement);
      getOptionButtons().forEach((btn) => { btn.disabled = true; });
      markButtonState(chosenIndex, 'is-correct', 'check');
      els.revealBtn.hidden = true;
      els.revealBtn.setAttribute('aria-expanded', 'false');
      const feedbackText = wasRetried ? 'Correct on retry!' : 'Correct!';
      setBanner('is-success', 'check', feedbackText);
      populateRevealPanel('Answer', questionView, true);
      els.nextBtn.disabled = false;
      const letter = OPTION_LETTERS[questionView.correctIndex];
      els.srAnnouncer.textContent = `${feedbackText} Answer: ${letter}. ${questionView.options[questionView.correctIndex]}`;
      if (hadFocusInOptions) els.nextBtn.focus({ preventScroll: true });
    },

    focusPrompt() {
      els.prompt.focus({ preventScroll: true });
    },
  };
}
