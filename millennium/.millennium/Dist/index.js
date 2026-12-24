// Pisane ręcznie (bez bundlera), w formacie, jaki Millennium oczekuje od Dist/index.js.
const MILLENNIUM_IS_CLIENT_MODULE = true, pluginName = "queue-all";
(window.PLUGIN_LIST ||= {})[pluginName] ||= {};
window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS ||= {};

const WERSJA = "1.2.1", REPO = "PiotrKajor/queue-all";
// Język interfejsu Steama ("polish", "english"…); inne niż polski → angielski.
const jezyk = () => String(window.LocalizationManager?.m_rgLocalesToUse?.[0] || navigator.language || "").toLowerCase();
const T = {
  pl: { wszystkie: n => `Aktualizuj wszystkie (${n})`, wKolejce: "Wszystko w kolejce", aktualne: "Wszystko aktualne",
        kolejka: "W kolejce pobierania", wiecej: n => `…i ${n} więcej`, nowa: v => `Dostępna wersja ${v}`, pobierz: "Pobierz nową wersję" },
  en: { wszystkie: n => `Queue all updates (${n})`, wKolejce: "Everything is queued", aktualne: "Everything is up to date",
        kolejka: "In download queue", wiecej: n => `…and ${n} more`, nowa: v => `Version ${v} available`, pobierz: "Get the new version" },
};
const t = () => T[/^(polish|pl)/.test(jezyk()) ? "pl" : "en"];
// Najnowsze wydanie z GitHuba, raz na uruchomienie klienta; null przy braku sieci.
let nowaWersja;
const sprawdzWersje = () => nowaWersja ??= fetch(`https://api.github.com/repos/${REPO}/releases/latest`)
  .then(r => r.ok ? r.json() : null).then(j => {
    const v = j?.tag_name?.replace(/^v/, "");
    const nowsza = v && v.split(".").map(Number).reduce((w, x, i) => w || x - (WERSJA.split(".").map(Number)[i] || 0), 0) > 0;
    return nowsza ? { v, url: j.html_url } : null;
  }).catch(() => null);
const otworz = url => SteamClient.URL.ExecuteSteamURL(`steam://openurl/${url}`);

function PluginEntryPointMain() {
  const OKNO = "SP Desktop_uid0";
  let nowa = null;
  // shortcut: tylko lokalny klient ("0"), bez zdalnych pobrań na innym PC
  const czekajace = () => (downloadsStore.m_DownloadItems.get("0") || []).filter(i => i.queue_index < 0 && !i.completed);

  // Sekcje strony Pobieranie: 3 = niezaplanowane, 2 = zaplanowane. Numer i etykieta listy nie zależą
  // od języka ani od klas CSS, które Steam losuje przy aktualizacji. Pusta sekcja jest ukryta.
  const naglowek = doc => {
    for (const nr of [3, 2]) {
      const lista = doc.querySelector(`[data-rfd-droppable-id="${nr}"][aria-labelledby]`);
      if (lista?.getClientRects().length) return doc.getElementById(lista.getAttribute("aria-labelledby"))?.parentElement;
    }
  };

  function wstaw(doc) {
    const h = naglowek(doc), n = czekajace().length;
    let b = doc.querySelector(".aw-guzik-kolejka");
    if (!h || !n) { b?.remove(); return; }
    if (!b) {
      b = doc.createElement("button");
      b.className = "aw-guzik-kolejka";
      b.style.cssText = "margin-left:12px;padding:2px 10px;background:#3d4450;color:#dcdedf;border:none;border-radius:2px;cursor:pointer;font-size:12px;text-transform:none;letter-spacing:normal";
      b.onclick = e => { e.stopPropagation(); for (const i of czekajace()) SteamClient.Downloads.QueueAppUpdate(i.appid, "0"); };
    }
    if (b.parentElement !== h) h.appendChild(b);             // bez zmian = bez pętli MutationObservera
    const tekst = t().wszystkie(n);
    if (b.textContent !== tekst) b.textContent = tekst;
    if (nowa && !h.querySelector(".aw-nowa")) {
      const a = doc.createElement("a");
      a.className = "aw-nowa";
      a.textContent = t().nowa(nowa.v);
      a.style.cssText = "margin-left:10px;color:#c6ff3d;font-size:12px;cursor:pointer;text-transform:none;letter-spacing:normal";
      a.onclick = e => { e.stopPropagation(); otworz(nowa.url); };
      h.appendChild(a);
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
      sprawdzWersje().then(v => { nowa = v; });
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
