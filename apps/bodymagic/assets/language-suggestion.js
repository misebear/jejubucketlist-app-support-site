(() => {
  "use strict";
  const slot = document.getElementById("language-suggestion");
  if (!slot || slot.childElementCount || document.documentElement.lang !== "ko") return;

  const labels = new Map([
    ["en", "Read this guide in English"],
    ["ja", "日本語でこのガイドを読む"],
    ["es", "Leer esta guía en español"],
    ["pt-BR", "Ler este guia em português"],
    ["fr", "Lire ce guide en français"],
    ["de", "Diesen Leitfaden auf Deutsch lesen"],
    ["id", "Baca panduan ini dalam bahasa Indonesia"],
    ["hi", "यह गाइड हिन्दी में पढ़ें"],
    ["ar", "اقرأ هذا الدليل بالعربية"],
    ["zh-CN", "阅读简体中文指南"],
    ["zh-TW", "閱讀繁體中文指南"],
    ["fa", "این راهنما را به فارسی بخوانید"],
    ["bn", "এই নির্দেশিকাটি বাংলায় পড়ুন"],
    ["fil", "Basahin ang gabay na ito sa Filipino"],
  ]);
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of preferences) {
    let locale;
    try {
      locale = new Intl.Locale(tag);
    } catch {
      continue;
    }
    let language = locale.language;
    if (language === "ko") return;
    if (language === "zh") language = locale.maximize().script === "Hant" ? "zh-TW" : "zh-CN";
    if (language === "pt") language = "pt-BR";
    if (language === "tl") language = "fil";
    const label = labels.get(language);
    if (!label) continue;

    const menuLink = document.querySelector(`.langs a[hreflang="${language}"]`);
    if (!menuLink) return;
    const link = document.createElement("a");
    link.href = menuLink.href;
    link.hreflang = language;
    link.lang = language;
    link.dir = language === "ar" || language === "fa" ? "rtl" : "ltr";
    link.textContent = label;
    slot.append(link);
    slot.hidden = false;
    return;
  }
})();
