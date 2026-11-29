// Runs in <head> before the page paints, so there is no flash of the wrong theme.
// Theme: the visitor's saved choice, else their system setting.
(function () {
  var root = document.documentElement;
  var theme = null;
  try { theme = localStorage.getItem('aic-theme'); } catch (e) {}
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  root.setAttribute('data-theme', theme);
})();
