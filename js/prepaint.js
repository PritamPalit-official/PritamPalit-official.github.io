(function () {
  try {
    var params = new URLSearchParams(window.location.search);
    var validThemes = ['emerald', 'violet', 'amber', 'crimson', 'arctic'];
    var qTheme = (params.get('theme') || '').toLowerCase();
    var savedTheme = (localStorage.getItem('obs-theme') || '').toLowerCase();
    var theme = validThemes.indexOf(qTheme) !== -1 ? qTheme : validThemes.indexOf(savedTheme) !== -1 ? savedTheme : 'emerald';

    var contrast = params.get('contrast') || localStorage.getItem('obs-contrast') || 'standard';
    if (contrast !== 'aaa' && contrast !== 'standard') contrast = 'standard';

    var accentMap = {
      emerald: { e: '#10b981', c: '#22d3ee' },
      violet: { e: '#c084fc', c: '#38bdf8' },
      amber: { e: '#f59e0b', c: '#fb7185' },
      crimson: { e: '#f43f5e', c: '#fb923c' },
      arctic: { e: '#38bdf8', c: '#a5f3fc' }
    };
    var pair = accentMap[theme] || accentMap.emerald;
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-contrast', contrast);
    root.style.setProperty('--emerald', pair.e);
    root.style.setProperty('--cyan', pair.c);
    localStorage.setItem('obs-theme', theme);
    window.__OBS_BOOT = {
      theme: theme,
      contrast: contrast,
      warroom: params.get('warroom') || null,
      focus: params.get('focus') || null
    };
  } catch (e) {
    // Graceful fallback when storage/URLSearchParams are restricted
  }
})();
