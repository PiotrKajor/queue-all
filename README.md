<p align="center">
  <img src="docs/ikona.svg" width="96" alt="">
</p>

<h1 align="center">QueueAll</h1>

<p align="center">
  <b>Jeden przycisk, który wrzuca do kolejki wszystkie czekające aktualizacje gier na Steamie.</b><br>
  Steam Deck (Decky Loader) i Steam na PC (Millennium).
</p>

<p align="center">
  <a href="../../releases/latest"><img src="https://img.shields.io/github/v/release/PiotrKajor/queue-all?label=pobierz&color=1a9fff" alt="Pobierz"></a>
  <img src="https://img.shields.io/badge/Steam%20Deck-Decky%20Loader-1a9fff?logo=steamdeck&logoColor=white" alt="Decky">
  <img src="https://img.shields.io/badge/PC-Millennium-6b4bd6?logo=steam&logoColor=white" alt="Millennium">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencja-MIT-green" alt="MIT"></a>
</p>

---

Steam domyślnie aktualizuje gry dopiero, gdy je uruchamiasz albo w swoim harmonogramie, a w **Pobieraniu** każdą „niezaplanowaną” aktualizację trzeba klikać osobno. Ta wtyczka robi to jednym kliknięciem.

## Zrzuty ekranu

### Steam Deck (Decky Loader)

<table>
<tr>
<td width="50%"><img src="docs/deck-przed.png" alt="Panel z przyciskiem Aktualizuj wszystkie (25) i listą gier"></td>
<td width="50%"><img src="docs/deck-po.png" alt="Po kliknięciu: Wszystko w kolejce, 25 w kolejce pobierania"></td>
</tr>
<tr>
<td align="center"><b>Przed</b> – 25 gier czeka na aktualizację</td>
<td align="center"><b>Po kliknięciu</b> – wszystko w kolejce</td>
</tr>
<tr>
<td><img src="docs/deck-pobieranie.png" alt="Strona Pobieranie na Decku z 24 grami w kolejce"></td>
<td><img src="docs/deck-lista-wtyczek.png" alt="Lista wtyczek Decky z Aktualizuj wszystkie na górze"></td>
</tr>
<tr>
<td align="center">Steam od razu pobiera kolejne aktualizacje</td>
<td align="center">Wtyczka w menu szybkiego dostępu Decky</td>
</tr>
</table>

<p align="center"><img src="docs/deck-ustawienia.png" width="640" alt="Ustawienia Decky: QueueAll 1.1.0 na liście wtyczek"><br>Ustawienia Decky → Pluginy</p>

### PC (Millennium)

<p align="center"><img src="docs/pc-przycisk.png" width="640" alt="Przycisk Aktualizuj wszystkie (1) obok nagłówka Zaplanowane"></p>

<table>
<tr>
<td width="50%"><img src="docs/pc-przed.png" alt="Pobieranie: 9 zaplanowanych aktualizacji i przycisk"></td>
<td width="50%"><img src="docs/pc-po.png" alt="Po kliknięciu: aktualizacje pobierają się, przycisk zniknął"></td>
</tr>
<tr>
<td align="center"><b>Przed</b> – aktualizacje czekają „na jutro”</td>
<td align="center"><b>Po kliknięciu</b> – pobierają się teraz</td>
</tr>
</table>

## Co robi

| | Steam Deck – Decky | PC – Millennium |
|---|---|---|
| Gdzie jest przycisk | Menu szybkiego dostępu (`…`) → zakładka wtyczek → **QueueAll** | Biblioteka → **Pobieranie** → nagłówek sekcji **Niezaplanowane** albo **Zaplanowane** |
| Co pokazuje | Przycisk z liczbą aktualizacji, ile gier jest w kolejce, listę gier | Przycisk z liczbą aktualizacji (znika, gdy nie ma nic do zrobienia) |
| Co robi po kliknięciu | Dodaje każdą czekającą aktualizację do kolejki pobierania | to samo |
| Język | Polski, gdy Steam jest po polsku; w każdym innym języku angielski | to samo |
| Nowa wersja wtyczki | Przycisk „Pobierz nową wersję” na górze panelu | Zielony link obok przycisku |

Nie pobiera niczego spoza Steama, nie zmienia ustawień i nie ma backendu – to jeden plik JavaScript, który woła wbudowane w klienta `SteamClient.Downloads.QueueAppUpdate`. Jedyne połączenie z siecią to sprawdzenie najnowszego wydania przez API GitHuba, raz po uruchomieniu Steama. Wtyczka sama się nie podmienia: link prowadzi do strony wydania, a paczkę instaluje się tak jak za pierwszym razem.

## Instalacja

### Steam Deck (Decky Loader)

Potrzebny jest [Decky Loader](https://decky.xyz).

1. Pobierz **`queue-all-decky.zip`** z [najnowszego wydania](../../releases/latest).
2. W trybie gry: `…` → Decky → ⚙️ → **Ogólne** → włącz **Tryb programisty**.
3. ⚙️ → **Programista** → **Zainstaluj wtyczkę z pliku ZIP** → wybierz pobrany plik.

<details>
<summary>Albo przez SSH / Konsolę na pulpicie</summary>

```bash
cd /tmp && curl -LO https://github.com/PiotrKajor/queue-all/releases/latest/download/queue-all-decky.zip
sudo unzip -o queue-all-decky.zip -d ~/homebrew/plugins/
sudo systemctl restart plugin_loader
```
</details>

### PC (Millennium)

Potrzebny jest [Millennium](https://steambrew.app) (Windows i Linux).

1. Pobierz **`queue-all-millennium.zip`** z [najnowszego wydania](../../releases/latest).
2. Rozpakuj do folderu wtyczek Millennium:
   - Windows: `C:\Program Files (x86)\Steam\millennium\plugins\`
   - Linux: `~/.local/share/millennium/plugins/`
3. Uruchom ponownie Steam, w ustawieniach Millennium → **Wtyczki** włącz **QueueAll**.

## Jak to działa

Klient Steam trzyma listę pobrań w `downloadsStore`. Aktualizacje, które Steam wie, że są, ale jeszcze ich nie zaplanował, mają `queue_index < 0`. Wtyczka filtruje je i dla każdej wywołuje:

```js
SteamClient.Downloads.QueueAppUpdate(appid, "0"); // "0" = ten komputer
```

Drugi argument jest wymagany – bez niego wywołanie nic nie robi.

| Plik | Co to |
|---|---|
| [`decky/dist/index.js`](decky/dist/index.js) | Wtyczka Decky, ręcznie pisany moduł ES (React i `@decky/ui` z globalnych `SP_REACT`, `SP_JSX`, `DFL`) |
| [`millennium/.millennium/Dist/index.js`](millennium/.millennium/Dist/index.js) | Wtyczka Millennium, wstrzykuje przycisk do okna biblioteki |

Wtyczki nie wymagają `npm install` ani budowania. `@decky/api` w `decky/package.json` jest tylko po to, żeby Decky ładował plik jako nowoczesny moduł ES.

## Ograniczenia

- Działa tylko dla tego komputera – nie kolejkuje pobrań na innych urządzeniach z Twojego konta.
- Opiera się na wewnętrznych obiektach klienta Steam; duża aktualizacja Steama może je zmienić.

---

<details>
<summary>🇬🇧 English</summary>

**QueueAll** adds one button that queues every pending Steam game update.

- **Steam Deck (Decky Loader):** a Quick Access Menu panel with an *Update all (N)* button, the download-queue count and the list of games waiting for an update. Install the `-decky.zip` from Releases via Decky → Settings → Developer → *Install plugin from ZIP*.
- Texts follow the Steam client language (Polish or English); the plugins check GitHub once per Steam start and show a link when a newer release exists.
- **PC (Millennium):** an *Update all (N)* button in the **Up Next** header of the Downloads page. Unzip the `-millennium.zip` into Millennium's `plugins` folder and enable it.

No backend, no build step: one JavaScript file calling `SteamClient.Downloads.QueueAppUpdate(appid, "0")` for every download item with `queue_index < 0`. MIT licensed.
</details>
