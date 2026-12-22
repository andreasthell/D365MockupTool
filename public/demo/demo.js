// Samma språkval som appen: sparat val, annars webbläsarens föredragna språk, annars engelska
var TEXT = {
  sv: {
    lead: 'Skapa mockups av Dynamics 365 Finance & Operations-formulär: klistra in en skärmdump, infoga utrymme, lägg till D365-lika komponenter och exportera PNG.',
    try: 'Prova själv',
    privacy: 'Allt körs i din webbläsare – inget skickas någonstans.',
  },
};
var lang = 'en';
try { lang = localStorage.getItem('d365mock.lang') || ''; } catch (e) { lang = ''; }
if (lang !== 'sv' && lang !== 'en') {
  var prefs = navigator.languages || [navigator.language || 'en'];
  lang = 'en';
  for (var i = 0; i < prefs.length; i++) {
    var l = String(prefs[i]).slice(0, 2).toLowerCase();
    if (l === 'sv' || l === 'en') { lang = l; break; }
  }
}
if (TEXT[lang]) {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var v = TEXT[lang][el.getAttribute('data-i18n')];
    if (v) el.textContent = v;
  });
}
