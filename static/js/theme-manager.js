/* ════════════════════════════════════════════════════════════
   ThemeManager — نظام موحّد لإدارة الثيم (auto/light/dark)
   يُستخدم بعد سكربت منع الوميض (FOUC) المضمّن بـ <head> بكل صفحة.
   لا يغيّر مفاتيح localStorage: fc-theme / fc-theme-mode (متوافق
   100% مع القيم المخزنة حاليًا بمتصفحات المستخدمين).
   ════════════════════════════════════════════════════════════ */
(function (window) {
  'use strict';

  var _systemMQ = window.matchMedia('(prefers-color-scheme: dark)');

  function getThemeMode() {
    try { return localStorage.getItem('fc-theme-mode') || 'auto'; }
    catch (e) { return 'auto'; }
  }

  function updateThemeBtns(mode, opts) {
    opts = opts || {};
    var prefix = opts.btnPrefix || 'theme-';
    ['auto', 'light', 'dark'].forEach(function (k) {
      document.querySelectorAll('#' + prefix + k + '-btn').forEach(function (el) {
        el.classList.toggle('active', k === mode);
      });
    });
  }

  function applyTheme(theme, animate, opts) {
    opts = opts || {};
    var root = document.documentElement;
    var transClass = opts.transitionClass || 'theme-transitioning';
    if (animate) {
      root.classList.add(transClass);
      setTimeout(function () { root.classList.remove(transClass); }, 300);
    }
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('fc-theme', theme); } catch (e) {}
    updateThemeBtns(getThemeMode(), opts);
  }

  function setThemeMode(mode, opts) {
    try { localStorage.setItem('fc-theme-mode', mode); } catch (e) {}
    var t = (mode === 'auto') ? (_systemMQ.matches ? 'dark' : 'light') : mode;
    applyTheme(t, true, opts);
  }

  function toggleTheme(opts) {
    var curr = document.documentElement.getAttribute('data-theme') || 'light';
    setThemeMode(curr === 'dark' ? 'light' : 'dark', opts);
  }

  function initTheme(opts) {
    updateThemeBtns(getThemeMode(), opts);
    _systemMQ.addEventListener('change', function (e) {
      if (getThemeMode() === 'auto') {
        applyTheme(e.matches ? 'dark' : 'light', true, opts);
      }
    });
  }

  window.ThemeManager = {
    getThemeMode: getThemeMode,
    applyTheme: applyTheme,
    setThemeMode: setThemeMode,
    toggleTheme: toggleTheme,
    updateThemeBtns: updateThemeBtns,
    initTheme: initTheme
  };
})(window);
