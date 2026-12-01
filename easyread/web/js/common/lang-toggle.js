/* 顶栏语言捷径：在繁體中文、简体中文、英文界面之间循环切换（繁中 → 简中 → EN → 繁中）。
   “跟随系统”在设置 → 阅读 → 界面语言里选。离线单文件版没有服务存设置，不显示。 */
(function (PR) {
  "use strict";
  const btn = PR.$("#langBtn");
  if (!btn) return;
  if (location.protocol === "file:") { btn.hidden = true; return; }
  const ORDER = ["zh-TW", "zh", "en"];
  const LABEL = { "zh-TW": "繁中", "zh": "简中", "en": "EN" };  // i18n-ok 按钮上显示的是点击后切换到的界面语言
  const next = ORDER[(ORDER.indexOf(PR.lang) + 1) % ORDER.length];
  btn.textContent = LABEL[next] || "EN";
  btn.title = next === "en" ? PR.t("切换到英文界面") : next === "zh" ? PR.t("切换到简体中文界面") : PR.t("切换到繁体中文界面");
  btn.onclick = async () => {
    btn.disabled = true;
    try {
      await PR.api("/api/prefs", { method: "POST", body: { ui: { lang: next } } });
      try { if (PR.lib && PR.lib.lastData) sessionStorage.setItem("easyread-lib-snap", JSON.stringify({ t: Date.now(), d: PR.lib.lastData })); } catch (e) { /* 存不下就普通刷新 */ }
      const topWin = (window.parent && window.parent !== window && window.parent.easyreadTabs) ? window.parent : window;
      topWin.location.replace(topWin.location.href.split("#")[0]);  // 不用 reload：普通跳转才有淡入淡出（library.css 的 @view-transition）
    } catch (e) {
      btn.disabled = false;
      PR.toast(PR.t("保存失败：{msg}", { msg: PR.esc(e.message) }));
    }
  };
})(window.PR);
