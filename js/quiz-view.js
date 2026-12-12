import { OPTION_LETTERS } from './quiz-engine.js?v=3';

const SVG_NS = 'http://www.w3.org/2000/svg';
const ICON_DEFS = {
  check: ['none', 'currentColor', ['M20 6 9 17l-5-5']],
  x: ['none', 'currentColor', ['M18 6 6 18', 'm6 6 12 12']],
  star: ['currentColor', 'none', ['M12 2.5l2.85 5.77 6.37.93-4.61 4.49 1.09 6.34L12 17.03l-5.7 3 1.09-6.34L2.78 9.2l6.37-.93L12 2.5z']],
  bookmark: ['none', 'currentColor', ['M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z']],
  book: ['none', 'currentColor', ['M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z']],
};

function createSvgIcon(kind, extraClass = '') {
  const [fill, stroke, paths] = ICON_DEFS[kind] || ICON_DEFS.check;
  const svg = document.createElementNS(SVG_NS, 'svg');
  const attrs = {
    class: extraClass ? `icon ${extraClass}` : 'icon', viewBox: '0 0 24 24', fill, stroke,
    'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
  };
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v);
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
}

function createEl(tag, className, text, lang) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  if (lang) el.lang = lang;
  return el;
}

function createOptionButton(optionText, idx) {
  const btn = createEl('button', 'option-btn');
  btn.type = 'button';
  btn.dataset.index = String(idx);
  const iconSlot = createEl('span', 'option-status-icon');
  iconSlot.setAttribute('aria-hidden', 'true');
  btn.append(createEl('span', 'option-letter', OPTION_LETTERS[idx]), createEl('span', 'option-text', optionText), iconSlot);
  return btn;
}

function getTierConfig(questionView) {
  if (questionView.examFocus) return ['tier-exam-focus', 'star', 'Exam Focus'];
  if (questionView.source === 'part2') return ['tier-exam-bank', 'bookmark', 'Exam Bank'];
  return ['tier-practice', 'book', 'Practice'];
}

export function createQuizView(doc = document) {
  const byId = (id) => doc.getElementById(id);
  const els = {
    statTotal: byId('stat-total'), statCorrect: byId('stat-correct'),
    statWrong: byId('stat-wrong'), statAccuracy: byId('stat-accuracy'),
    resetBtn: byId('reset-session-btn'), headerMenuBtn: byId('header-menu-btn'),
    headerMenu: byId('header-menu'), statusPanel: byId('status-panel'),
    quizCard: byId('quiz-card'), tierBadge: byId('question-tier-badge'),
    prompt: byId('question-prompt'), optionsList: byId('options-list'),
    feedbackBanner: byId('feedback-banner'), revealPanel: byId('answer-reveal-panel'),
    srAnnouncer: byId('sr-announcer'), actionBar: byId('action-bar'),
    revealBtn: byId('reveal-answer-btn'), nextBtn: byId('next-question-btn'),
    resetDialog: byId('reset-dialog'),
  };

  const getOptionButtons = () => Array.from(els.optionsList.querySelectorAll('button.option-btn'));

  function setBanner(toneClass, iconKind, message) {
    els.feedbackBanner.className = `feedback-banner ${toneClass}`;
    els.feedbackBanner.replaceChildren(createSvgIcon(iconKind), createEl('span', '', message));
    els.feedbackBanner.hidden = false;
  }

  function markButtonState(index, stateClass, iconKind) {
    const btn = getOptionButtons()[index];
    if (!btn) return;
    btn.disabled = true;
    btn.classList.add(stateClass);
    btn.querySelector('.option-status-icon')?.replaceChildren(createSvgIcon(iconKind));
  }

  function resetPanels() {
    els.statusPanel.replaceChildren();
    els.statusPanel.hidden = true;
    els.feedbackBanner.replaceChildren();
    els.feedbackBanner.className = 'feedback-banner';
    els.feedbackBanner.hidden = true;
    els.revealPanel.replaceChildren();
    els.revealPanel.className = 'reveal-panel';
    els.revealPanel.hidden = true;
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
      resetPanels();
      els.revealBtn.hidden = true;
      els.revealBtn.setAttribute('aria-expanded', 'false');
      els.nextBtn.disabled = true;
      els.srAnnouncer.textContent = '';

      const [tierCls, tierIcon, tierLabel] = getTierConfig(questionView);
      els.tierBadge.className = `tier-badge ${tierCls}`;
      els.tierBadge.replaceChildren(createSvgIcon(tierIcon, 'icon-sm'), createEl('span', '', tierLabel));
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
      setBanner('is-error', 'x', 'Incorrect. Try again or tap Show answer.');
      els.revealBtn.hidden = false;
      els.revealBtn.setAttribute('aria-expanded', 'false');
      els.srAnnouncer.textContent = `Option ${OPTION_LETTERS[chosenIndex]} is incorrect. Try again or tap Show answer.`;
      if (wasFocused) (getOptionButtons().find((b) => !b.disabled) || els.revealBtn).focus({ preventScroll: true });
    },

    revealCorrectAnswer(questionView) {
      const hadFocus = els.optionsList.contains(doc.activeElement);
      getOptionButtons().forEach((btn) => { btn.disabled = true; });
      markButtonState(questionView.correctIndex, 'is-correct', 'check');
      const letter = OPTION_LETTERS[questionView.correctIndex];
      const correctText = questionView.options[questionView.correctIndex];
      const children = [createEl('p', 'reveal-answer-line', `Correct answer: ${letter}. ${correctText}`)];
      if (questionView.explanation) children.push(createEl('p', 'reveal-explanation', questionView.explanation, 'vi'));
      els.revealPanel.className = 'reveal-panel';
      els.revealPanel.replaceChildren(...children);
      els.revealPanel.hidden = false;
      els.revealBtn.setAttribute('aria-expanded', 'true');
      els.nextBtn.disabled = false;
      els.srAnnouncer.textContent = `Correct answer: ${letter}. ${correctText}`;
      if (hadFocus) els.nextBtn.focus({ preventScroll: true });
    },

    toggleRevealPanel() {
      const willOpen = els.revealPanel.hidden;
      els.revealPanel.hidden = !willOpen;
      els.revealBtn.setAttribute('aria-expanded', String(willOpen));
    },

    markSolved(questionView, chosenIndex, wasRetried) {
      const hadFocus = els.optionsList.contains(doc.activeElement);
      getOptionButtons().forEach((btn) => { btn.disabled = true; });
      markButtonState(chosenIndex, 'is-correct', 'check');
      els.revealBtn.hidden = true;
      els.revealBtn.setAttribute('aria-expanded', 'false');
      const feedbackText = wasRetried ? 'Correct on retry!' : 'Correct!';
      setBanner('is-success', 'check', feedbackText);
      if (questionView.explanation) {
        els.revealPanel.className = 'reveal-panel is-success-tone';
        els.revealPanel.replaceChildren(createEl('p', 'reveal-explanation', questionView.explanation, 'vi'));
        els.revealPanel.hidden = false;
      } else {
        els.revealPanel.replaceChildren();
        els.revealPanel.hidden = true;
      }
      els.nextBtn.disabled = false;
      const letter = OPTION_LETTERS[questionView.correctIndex];
      els.srAnnouncer.textContent = `${feedbackText} Answer: ${letter}. ${questionView.options[questionView.correctIndex]}`;
      if (hadFocus) els.nextBtn.focus({ preventScroll: true });
    },

    focusPrompt() {
      els.prompt.focus({ preventScroll: true });
    },
  };
}
