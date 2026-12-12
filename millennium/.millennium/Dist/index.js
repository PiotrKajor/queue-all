// Pisane ręcznie (bez bundlera), w formacie, jaki Millennium oczekuje od Dist/index.js.
const MILLENNIUM_IS_CLIENT_MODULE = true, pluginName = "queue-all";
(window.PLUGIN_LIST ||= {})[pluginName] ||= {};
window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS ||= {};

function PluginEntryPointMain() {
  const OKNO = "SP Desktop_uid0";
  // shortcut: tylko lokalny klient ("0"), bez zdalnych pobrań na innym PC
  const czekajace = () => (downloadsStore.m_DownloadItems.get("0") || []).filter(i => i.queue_index < 0 && !i.completed);

  function wstaw(doc) {
    for (const t of doc.querySelectorAll(".TitleAndCount")) {
      if (!/^(Następne|Up Next)/i.test(t.textContent)) continue;
      let b = t.querySelector(".aw-guzik-kolejka");
      if (!b) {
        b = doc.createElement("button");
        b.className = "aw-guzik-kolejka";
        b.style.cssText = "margin-left:12px;padding:2px 10px;background:#3d4450;color:#dcdedf;border:none;border-radius:2px;cursor:pointer;font-size:12px;text-transform:none;letter-spacing:normal";
        b.onclick = e => { e.stopPropagation(); for (const i of czekajace()) SteamClient.Downloads.QueueAppUpdate(i.appid, "0"); };
        t.appendChild(b);
      }
      const n = czekajace().length, tekst = `Aktualizuj wszystkie (${n})`, widok = n ? "" : "none";
      if (b.textContent !== tekst) b.textContent = tekst;      // bez zmian = bez pętli MutationObservera
      if (b.style.display !== widok) b.style.display = widok;
    }
  }

  function podepnij(popup) {
    if (popup.m_strName !== OKNO) return;
    const doc = popup.m_popup.document;
    let czeka = false;
    new MutationObserver(() => {
      if (czeka) return;
      czeka = true;
      setTimeout(() => { czeka = false; wstaw(doc); }, 200);
    }).observe(doc.body, { childList: true, subtree: true });
    wstaw(doc);
  }

  return {
    default: async () => {
      const p = g_PopupManager.GetExistingPopup(OKNO);
      if (p) podepnij(p);
      g_PopupManager.AddPopupCreatedCallback(podepnij);
    },
  };
}

(async () => {
  const n = PluginEntryPointMain();
  Object.assign(window.PLUGIN_LIST[pluginName], { ...n, __millennium_internal_plugin_name_do_not_use_or_change__: pluginName });
  await n.default();
  MILLENNIUM_BACKEND_IPC.postMessage(1, { pluginName });
})();
