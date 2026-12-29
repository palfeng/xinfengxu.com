(() => {
  const root = document.documentElement;
  const explicit = new URLSearchParams(location.search).get("lang");
  let pref;
  try { pref = localStorage.getItem("xfx-lang"); } catch {}
  root.dataset.lang = (explicit || pref) === "en" ? "en" : "zh";
  root.lang = root.dataset.lang === "en" ? "en" : "zh-CN";
})();
