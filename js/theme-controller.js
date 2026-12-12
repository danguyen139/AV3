export const THEME_STORAGE_KEY = 'av3_theme_v1';

const VALID_MODES = new Set(['system', 'light', 'dark']);

function readStoredTheme(storage) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(THEME_STORAGE_KEY);
    return raw === 'light' || raw === 'dark' ? raw : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(mode, storage) {
  if (!storage) return;
  try {
    if (mode === 'light' || mode === 'dark') {
      storage.setItem(THEME_STORAGE_KEY, mode);
    } else {
      storage.removeItem(THEME_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (e.g. Safari Private Browsing).
  }
}

function getSafeStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function initThemeController(doc = document) {
  const storage = getSafeStorage();
  const meta = doc.querySelector('meta[name="color-scheme"]');
  const quickBtn = doc.getElementById('theme-toggle-btn');
  const choiceBtns = Array.from(doc.querySelectorAll('[data-theme-choice]'));
  const darkQuery = globalThis.matchMedia?.('(prefers-color-scheme: dark)');

  function getSystemScheme() {
    return darkQuery?.matches ? 'dark' : 'light';
  }

  function getCurrentMode() {
    return readStoredTheme(storage) ?? 'system';
  }

  function syncUi() {
    const mode = getCurrentMode();
    const effective = mode === 'system' ? getSystemScheme() : mode;
    if (quickBtn) {
      quickBtn.setAttribute(
        'aria-label',
        effective === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
    for (const btn of choiceBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === mode));
    }
  }

  function applyDomScheme(mode) {
    if (mode === 'light' || mode === 'dark') {
      if (meta) meta.setAttribute('content', mode);
      doc.documentElement.dataset.theme = mode;
    } else {
      if (meta) meta.setAttribute('content', 'light dark');
      delete doc.documentElement.dataset.theme;
    }
    syncUi();
  }

  function applyTheme(mode) {
    const normalized = VALID_MODES.has(mode) ? mode : 'system';
    writeStoredTheme(normalized, storage);
    applyDomScheme(normalized);
  }

  function toggleQuickTheme() {
    const systemScheme = getSystemScheme();
    const rendered = readStoredTheme(storage) ?? systemScheme;
    const target = rendered === 'dark' ? 'light' : 'dark';
    applyTheme(target === systemScheme ? 'system' : target);
  }

  quickBtn?.addEventListener('click', toggleQuickTheme);
  for (const btn of choiceBtns) {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themeChoice || 'system');
    });
  }

  darkQuery?.addEventListener('change', syncUi);
  globalThis.addEventListener?.('storage', (event) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      applyDomScheme(getCurrentMode());
    }
  });

  applyDomScheme(getCurrentMode());
  return { applyTheme, toggleQuickTheme, getCurrentMode };
}
