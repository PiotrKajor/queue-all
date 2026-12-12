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

const Ikona = () => jsx("svg", { viewBox: "0 0 24 24", width: "1em", height: "1em", fill: "currentColor",
  children: jsx("path", { d: "M12 3a1 1 0 0 1 1 1v9.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.4L11 13.6V4a1 1 0 0 1 1-1zM5 19h14a1 1 0 1 1 0 2H5a1 1 0 1 1 0-2z" }) });

export default function () {
  return {
    name: "QueueAll",
    titleView: jsx("div", { className: staticClasses.Title, children: "QueueAll" }),
    content: jsx(Panel, {}),
    icon: jsx(Ikona, {}),
  };
}
