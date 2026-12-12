// Pisane ręcznie (bez bundlera): Decky ładuje ten plik jako moduł ES, a React i @decky/ui
// są dostępne jako globalne SP_REACT, SP_JSX i DFL.
const { useState, useEffect } = SP_REACT;
const { jsx, jsxs } = SP_JSX;
const { PanelSection, PanelSectionRow, ButtonItem, Field, staticClasses } = DFL;

// shortcut: tylko lokalny klient ("0"), bez zdalnych pobrań na innym PC
const pobrania = () => window.downloadsStore?.m_DownloadItems.get("0") || [];
const czekajace = () => pobrania().filter(i => i.queue_index < 0 && !i.completed);
const wKolejce = () => pobrania().filter(i => i.queue_index >= 0 && !i.completed).length;
const nazwa = id => window.appStore?.GetAppOverviewByAppID(id)?.display_name || `App ${id}`;

function Panel() {
  const [stan, ustaw] = useState({ lista: [], kolejka: 0 });
  useEffect(() => {
    const odswiez = () => ustaw({ lista: czekajace(), kolejka: wKolejce() });
    odswiez();
    const t = setInterval(odswiez, 1500);
    return () => clearInterval(t);
  }, []);
  const { lista, kolejka } = stan;
  return jsxs(PanelSection, { children: [
    jsx(PanelSectionRow, { children: jsx(ButtonItem, {
      layout: "below",
      disabled: !lista.length,
      onClick: () => { for (const i of czekajace()) SteamClient.Downloads.QueueAppUpdate(i.appid, "0"); },
      children: lista.length ? `Aktualizuj wszystkie (${lista.length})` : kolejka ? "Wszystko w kolejce" : "Wszystko aktualne",
    }) }),
    jsx(PanelSectionRow, { children: jsx(Field, { label: "W kolejce pobierania", children: String(kolejka) }) }),
    ...lista.slice(0, 30).map(i => jsx(PanelSectionRow, { children: jsx(Field, { label: nazwa(i.appid), bottomSeparator: "none" }) }, i.appid)),
    lista.length > 30 && jsx(PanelSectionRow, { children: jsx(Field, { label: `…i ${lista.length - 30} więcej` }) }),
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
