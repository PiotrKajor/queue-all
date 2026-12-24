// Pisane ręcznie (bez bundlera): Decky ładuje ten plik jako moduł ES, a React i @decky/ui
// są dostępne jako globalne SP_REACT, SP_JSX i DFL.
const { useState, useEffect } = SP_REACT;
const { jsx, jsxs } = SP_JSX;
const { PanelSection, PanelSectionRow, ButtonItem, Field, staticClasses } = DFL;

// shortcut: tylko lokalny klient ("0"), bez zdalnych pobrań na innym PC
const pobrania = () => window.downloadsStore?.m_DownloadItems.get("0") || [];
const czekajace = () => pobrania().filter(i => i.queue_index < 0 && !i.completed);
const wKolejce = () => pobrania().filter(i => i.queue_index >= 0 && !i.completed).length;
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
const nazwa = id => window.appStore?.GetAppOverviewByAppID(id)?.display_name || `App ${id}`;

function Panel() {
  const [stan, ustaw] = useState({ lista: [], kolejka: 0 });
  const [nowa, ustawNowa] = useState(null);
  useEffect(() => { sprawdzWersje().then(ustawNowa); }, []);
  useEffect(() => {
    const odswiez = () => ustaw({ lista: czekajace(), kolejka: wKolejce() });
    odswiez();
    const t = setInterval(odswiez, 1500);
    return () => clearInterval(t);
  }, []);
  const { lista, kolejka } = stan, tx = t();
  return jsxs(PanelSection, { children: [
    nowa && jsx(PanelSectionRow, { children: jsx(ButtonItem, { layout: "below", description: tx.nowa(nowa.v), onClick: () => otworz(nowa.url), children: tx.pobierz }) }),
    jsx(PanelSectionRow, { children: jsx(ButtonItem, {
      layout: "below",
      disabled: !lista.length,
      onClick: () => { for (const i of czekajace()) SteamClient.Downloads.QueueAppUpdate(i.appid, "0"); },
      children: lista.length ? tx.wszystkie(lista.length) : kolejka ? tx.wKolejce : tx.aktualne,
    }) }),
    jsx(PanelSectionRow, { children: jsx(Field, { label: tx.kolejka, children: String(kolejka) }) }),
    ...lista.slice(0, 30).map(i => jsx(PanelSectionRow, { children: jsx(Field, { label: nazwa(i.appid), bottomSeparator: "none" }) }, i.appid)),
    lista.length > 30 && jsx(PanelSectionRow, { children: jsx(Field, { label: tx.wiecej(lista.length - 30) }) }),
  ] });
}

// Logo QueueAll w jednym kolorze: Q ze strzałką pobierania w środku.
const Ikona = () => jsx("svg", { viewBox: "0 0 24 24", width: "1em", height: "1em", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
  children: [jsx("circle", { cx: 11, cy: 11, r: 8 }), jsx("path", { d: "M16.5 16.5L21 21M11 6.5v6m-2.5-2.5 2.5 2.5 2.5-2.5M8.5 14.5h5" })] });

export default function () {
  return {
    name: "QueueAll",
    titleView: jsx("div", { className: staticClasses.Title, children: "QueueAll" }),
    content: jsx(Panel, {}),
    icon: jsx(Ikona, {}),
  };
}
