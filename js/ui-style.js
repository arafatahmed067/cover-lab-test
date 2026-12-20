/* Apply saved CoverLab colour theme and UI style on secondary pages before first paint. */
(function () {
  try {
    var raw = localStorage.getItem('coverlab2');
    if (!raw) return;
    var data = JSON.parse(raw);
    var s = data && data.S;
    if (!s || typeof s !== 'object') return;
    var themes = ['terminal', 'dark', 'light', 'cyan', 'rose', 'peach'];
    var styles = ['glass', 'neu', 'clay', 'brutal', 'chunky', 'sketch'];
    var root = document.documentElement;
    if (themes.indexOf(s.theme) !== -1) root.dataset.theme = s.theme;
    /* the Theme decides light or dark for every UI style */
    var isDark = ['terminal', 'dark', 'cyan'].indexOf(root.dataset.theme || s.theme) !== -1;
    root.dataset.mode = isDark ? 'dark' : 'light';
    if (styles.indexOf(s.uiStyle) !== -1 && s.uiStyle !== 'glass') {
      root.dataset.style = s.uiStyle;
    } else {
      delete root.dataset.style;
    }
    var meta = document.querySelector('meta[name=theme-color]');
    if (meta) {
      var dark = isDark;
      var styleColors = {
        neu: dark ? '#232833' : '#e0e5ec',
        clay: dark ? '#2a1d28' : '#ffe8f1',
        brutal: dark ? '#16161a' : '#fff3c4',
        chunky: dark ? '#131a33' : '#eef2ff',
        sketch: dark ? '#1f2023' : '#fbf8f0'
      };
      var themeColors = {
        terminal: '#0f1f10', dark: '#0f0f0f', light: '#ffffff',
        cyan: '#071a21', rose: '#fff5f8', peach: '#fff8f1'
      };
      meta.content = styleColors[root.dataset.style] || themeColors[root.dataset.theme] || '#0f1f10';
    }
  } catch (e) { /* ignore storage errors */ }
})();
