/*
 * Banner de cookies + Google Analytics 4 + Microsoft Clarity
 * Tay Morgana Design
 *
 * Nada de análise é carregado antes de a pessoa clicar em "Aceitar".
 * Se clicar em "Recusar", nenhum script de análise é carregado.
 * A escolha fica guardada neste navegador por 180 dias.
 *
 * Para ativar, preencha os dois IDs abaixo:
 *   GA_ID      → Google Analytics > Administrador > Fluxos de dados (começa com "G-")
 *   CLARITY_ID → Microsoft Clarity > Settings > Overview > Project ID
 */
(function () {
  "use strict";

  var GA_ID = "";       // ex.: "G-XXXXXXXXXX"
  var CLARITY_ID = "";  // ex.: "abcd1234ef"

  var KEY = "tm-consent";
  var MAX_AGE = 180 * 24 * 60 * 60 * 1000;

  var en = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;
  var T = en ? {
    region: "Cookie consent",
    text: "I use cookies only to understand how visitors use this site (Google Analytics and Microsoft Clarity). Nothing is loaded unless you accept.",
    more: "Privacy & cookies",
    accept: "Accept",
    reject: "Reject"
  } : {
    region: "Consentimento de cookies",
    text: "Uso cookies só para entender como as pessoas navegam no site (Google Analytics e Microsoft Clarity). Nada é carregado sem o seu aceite.",
    more: "Privacidade e cookies",
    accept: "Aceitar",
    reject: "Recusar"
  };

  /* caminho até a raiz do site, a partir deste próprio script */
  var me = document.currentScript;
  var root = me ? me.src.replace(/js\/consent\.js(\?.*)?$/, "") : "/";
  var policy = root + (en ? "en/privacy.html" : "privacidade.html");

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && (v.c === "granted" || v.c === "denied") && Date.now() - v.t < MAX_AGE) return v.c;
    } catch (e) {}
    return null;
  }

  function save(c) {
    try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
  }

  var loaded = false;
  function loadAnalytics() {
    if (loaded) return;
    loaded = true;

    if (GA_ID) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
      });
      window.gtag("js", new Date());
      window.gtag("config", GA_ID);
      var g = document.createElement("script");
      g.async = true;
      g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
      document.head.appendChild(g);
    }

    if (CLARITY_ID) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", CLARITY_ID);
      window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    }
  }

  function clearAnalyticsCookies() {
    var names = document.cookie.split(";").map(function (c) { return c.split("=")[0].trim(); });
    var host = location.hostname;
    names.forEach(function (n) {
      if (/^(_ga|_gid|_gat|_clck|_clsk|CLID|ANONCHK|MR|MUID|SM)/.test(n)) {
        [host, "." + host, ""].forEach(function (d) {
          document.cookie = n + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
        });
      }
    });
  }

  var css =
    ".tm-cc{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9999;" +
    "max-width:640px;margin:0 auto;background:var(--surface,#fff);color:var(--ink,#001219);" +
    "border:1px solid var(--line,#E9D8A6);border-radius:20px;padding:20px 22px;" +
    "box-shadow:0 10px 40px rgba(0,18,25,.18);font-size:15px;line-height:1.5}" +
    ".tm-cc p{margin:0 0 14px;max-width:none}" +
    ".tm-cc a{color:inherit;text-decoration:underline;text-underline-offset:3px}" +
    ".tm-cc .tm-cc-b{display:flex;gap:10px;flex-wrap:wrap}" +
    ".tm-cc button{font:inherit;font-weight:600;cursor:pointer;padding:10px 22px;border-radius:12px;" +
    "border:2px solid var(--red,#9B2226);min-width:120px}" +
    ".tm-cc .tm-ok{background:var(--red,#9B2226);color:#fff}" +
    ".tm-cc .tm-no{background:transparent;color:var(--ink,#001219)}" +
    ".tm-cc button:focus-visible{outline:3px solid var(--orange,#EE9B00);outline-offset:2px}" +
    "footer .cookie-prefs{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}" +
    "footer .cookie-prefs:hover{text-decoration:underline}" +
    ".btn.cookie-prefs{font:inherit;font-weight:600;border:0;cursor:pointer}" +
    "@media (max-width:480px){.tm-cc button{flex:1}}";

  function addCss() {
    if (document.getElementById("tm-cc-css")) return;
    var s = document.createElement("style");
    s.id = "tm-cc-css";
    s.textContent = css;
    document.head.appendChild(s);
  }

  var banner = null;
  function show() {
    if (banner) return;
    addCss();
    banner = document.createElement("div");
    banner.className = "tm-cc";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", T.region);
    banner.innerHTML =
      '<p>' + T.text + ' <a href="' + policy + '">' + T.more + '</a>.</p>' +
      '<div class="tm-cc-b"><button type="button" class="tm-ok">' + T.accept + '</button>' +
      '<button type="button" class="tm-no">' + T.reject + '</button></div>';
    document.body.appendChild(banner);
    banner.querySelector(".tm-ok").addEventListener("click", function () { choose("granted"); });
    banner.querySelector(".tm-no").addEventListener("click", function () { choose("denied"); });
  }

  function hide() {
    if (banner) { banner.remove(); banner = null; }
  }

  function choose(c) {
    var before = read();
    save(c);
    hide();
    if (c === "granted") {
      loadAnalytics();
    } else {
      if (window.clarity) window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
      clearAnalyticsCookies();
      /* se a pessoa tinha aceitado e mudou de ideia, recarrega para descarregar os scripts */
      if (before === "granted" && loaded) location.reload();
    }
  }

  function init() {
    addCss();
    var c = read();
    if (c === "granted") loadAnalytics();
    else if (c === null) show();

    /* botão "Preferências de cookies" no rodapé reabre o banner */
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".cookie-prefs");
      if (b) { e.preventDefault(); show(); }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
