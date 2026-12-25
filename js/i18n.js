/* CoverLab Lightweight i18n Layer (D9)
 * Complete English strings + Bangla dictionary scaffold (flagged for native speaker review).
 * Cover text typed by the student is never translated.
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'coverlab_lang';

  var DICTS = {
    en: {
      'app.studio': 'Studio',
      'app.ui': 'UI',
      'app.theme': 'Theme',
      'mode.assignment': 'Assignment',
      'mode.lab': 'Lab report',
      'chooser.title': 'What do you want to do?',
      'chooser.quick.title': 'Quick cover',
      'chooser.quick.desc': 'Fill the classic form and export A4 PDF in under a minute.',
      'chooser.custom.title': 'Customize a template',
      'chooser.custom.desc': 'Open Studio on a ready layout to adjust colours, fonts, frame, and logo.',
      'chooser.scratch.title': 'Design from scratch',
      'chooser.scratch.desc': 'Start on a blank or starter A4 canvas and drag anything freely.',
      'chooser.continue': 'Continue where you left off',
      'chooser.dismiss': "Don't show again",
      'export.pdf': 'Export PDF',
      'export.png': 'PNG (share)',
      'export.print': 'Vector PDF via Print',
      'export.batch': 'Batch CSV → ZIP',
      'export.preflight': 'Check cover before export',
      'profile.title': 'My profile',
      'profile.save': 'Save as my profile',
      'profile.fill': 'Fill from profile',
      'next.offer': 'Make the next one'
    },
    /* Bangla dictionary structure — review every string with a native speaker before shipping as default */
    bn: {
      'app.studio': 'স্টুডিও',
      'app.ui': 'UI',
      'app.theme': 'থিম',
      'mode.assignment': 'অ্যাসাইনমেন্ট',
      'mode.lab': 'ল্যাব রিপোর্ট',
      'chooser.title': 'আপনি কী করতে চান?',
      'chooser.quick.title': 'দ্রুত কভার',
      'chooser.quick.desc': 'ফর্ম পূরণ করে এক মিনিটের কম সময়ে A4 PDF ডাউনলোড করুন।',
      'chooser.custom.title': 'টেমপ্লেট সাজান',
      'chooser.custom.desc': 'রঙ, ফন্ট, ফ্রেম ও লোগো পরিবর্তন করতে স্টুডিও খুলুন।',
      'chooser.scratch.title': 'নিজে ডিজাইন করুন',
      'chooser.scratch.desc': 'ফাঁকা A4 ক্যানভাসে নিজের মতো করে সাজান।',
      'chooser.continue': 'যেখান থেকে শেষ করেছিলেন',
      'chooser.dismiss': 'আবার দেখাবেন না',
      'export.pdf': 'PDF এক্সপোর্ট',
      'export.png': 'PNG (শেয়ার)',
      'export.print': 'প্রিন্ট / ভেক্টর PDF',
      'export.batch': 'ব্যাচ CSV → ZIP',
      'export.preflight': 'এক্সপোর্টের আগে পরীক্ষা করুন',
      'profile.title': 'আমার প্রোফাইল',
      'profile.save': 'প্রোফাইল হিসেবে সেভ করুন',
      'profile.fill': 'প্রোফাইল থেকে পূরণ করুন',
      'next.offer': 'পরবর্তীটি তৈরি করুন'
    }
  };

  function getLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'bn' || saved === 'en') return saved;
    } catch (e) {}
    return 'en';
  }

  function t(key, langOverride) {
    var lang = langOverride || getLang();
    var dict = DICTS[lang] || DICTS.en;
    return dict[key] || DICTS.en[key] || key;
  }

  function applyDom(lang) {
    if (typeof document === 'undefined') return;
    var active = (lang === 'bn' || lang === 'en') ? lang : getLang();
    document.documentElement.dataset.uiLang = active;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key, active);
    });
  }

  function setLang(lang) {
    var next = lang === 'bn' ? 'bn' : 'en';
    try { localStorage.setItem(STORAGE_KEY, next); } catch (e) {}
    applyDom(next);
    return next;
  }

  var api = {
    DICTS: DICTS,
    getLang: getLang,
    setLang: setLang,
    t: t,
    applyDom: applyDom
  };

  root.CLI18n = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
