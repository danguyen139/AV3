(() => {
  try {
    const stored = localStorage.getItem('av3_theme_v1');
    if (stored === 'light' || stored === 'dark') {
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute('content', stored);
      document.documentElement.dataset.theme = stored;
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
})();
