# Sunsam Code

<p align="center"><img src="branding/sunsam/animated/sunsam-logo-animated-256.gif" alt="Sunsam Code" width="160" height="160" /></p>

<p align="center"><b>Ein Desktop-Coding-Agent mit deinen eigenen Modellen und einem P2P-Router zwischen deinen Rechnern.</b></p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <b>Deutsch</b> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://github.com/jhonsu01/SunsamCode/releases/latest"><img src="https://img.shields.io/github/v/release/jhonsu01/SunsamCode?label=download&color=f4415e" alt="Release" /></a>
  <a href="https://jhonsu01.github.io/SunsamCode/"><img src="https://img.shields.io/badge/web-jhonsu01.github.io%2FSunsamCode-15121c" alt="Website" /></a>
  <a href="https://jhonsu01.github.io/SunsamCode/documentation.html"><img src="https://img.shields.io/badge/docs-9%20languages-fdb673" alt="Documentation" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License" /></a>
</p>

Sunsam Code ist ein Open-Source-Fork von [ZCode](https://github.com/zai-org/ZCode) (Z.ai) mit eigener Marke, **eigenen Modellanbietern** (der offizielle Z.ai-Anbieter bleibt optional), **MCP-Erweiterungen per Klick** und **Sunsam Mesh**, einem Router, der jede Anfrage an ein kleines lokales Modell oder an große Modelle auf anderen Rechnern im Netz schickt. Außerdem nutzt es dein **Google-Abonnement** (Gemini und die weiteren Modelle deines Tarifs) über die offizielle Antigravity-CLI.

🌐 **Website:** <https://jhonsu01.github.io/SunsamCode/> · 📖 **Dokumentation:** <https://jhonsu01.github.io/SunsamCode/documentation.html>

## Downloads

Die Installationsprogramme erscheinen unter **[Releases](https://github.com/jhonsu01/SunsamCode/releases/latest)**.

| Betriebssystem | Architektur | Datei |
| ------- | ----------------------------------- | ------------------------------------------- |
| Windows | x64 | `Sunsam-Code-<version>-win-x64.exe` |
| macOS | Apple Silicon (arm64) / Intel (x64) | `.dmg` / `.zip` |
| Linux | x64 / arm64 | `.AppImage`, `.deb`, `.rpm`, `.pkg.tar.zst` |

> Das **Windows-Installationsprogramm ist signiert** (Authenticode SHA-256 mit Zeitstempel) – mit einem eigenen Zertifikat, nicht von einer öffentlichen CA; macOS und Linux sind nicht signiert.
> **Windows:** SmartScreen → _Weitere Informationen_ → _Trotzdem ausführen_.
> **macOS:** nach dem Kopieren nach Programme `xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"` ausführen.
> **Linux (AppImage):** `chmod +x Sunsam*.AppImage && ./Sunsam*.AppImage`.

Die App **aktualisiert sich selbst** aus diesen Releases: unter Windows und mit dem Linux-AppImage erscheint die Update-Schaltfläche (beim Start, stündlich oder über _Help → Check for updates_); unter macOS das neue `.dmg` herunterladen.

## Neu in 4.0.0-sunsam.12

- **Live-Mikrofon im mobilen Browser über lokales HTTPS (behebt Android-Dateiauswahl)**: die LAN-Fernsteuerung läuft nun über lokales HTTPS mit automatisch erzeugtem IP-SAN-Zertifikat (inkl. HTTP→HTTPS-Weiterleitung auf demselben Port), sodass `getUserMedia` live per `wss://` an TinyASR streamt, ohne die Seite zu verlassen.
- **Überspringen auf dem Startbildschirm, konto-freie LAN-Fernsteuerung mit 6-stelligem PIN, Firewall-Hilfe, Google-Kontingent & TinyASR-Spracheingabe auf Mobilgeräten**: **Vorerst überspringen** direkt auf dem Startbildschirm; LAN-QR ohne Z.ai-Konto; 6-stelliger Pairing-PIN unter dem QR (mit Brute-Force-Schutz & Widerruf) plus Firewall-Befehle; Google-(Antigravity-)Kontingent und lokale TinyASR-Spracheingabe im mobilen Browser.
- **Lokales Sprachdiktat mit TinyASR (WebAssembly)**: ersetzt die Z.ai-Cloud-Spracherkennung durch lokales [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) (`Apache-2.0`) für alle 8 Oberflächensprachen (`en`, `es`, `pt`, `fr`, `ru`, `zh-Hans`, `ja`, `ko`) plus über 20 weitere Sprachen, mit automatischer Anpassung an die UI-Sprache, optionaler Spracherkennung (`tinylid`), lokalem Modell-Cache in `~/.sunsam/tinyasr/`, Einstellungen unter Allgemein und ohne Z.ai-Anmeldung.
- **Behebung: Google-Modelle erhalten jetzt Sunsam-MCP-Server und den integrierten Browser**: behoben, dass `AiSdkModelAdapter` `sunsamMcpServers` vor `agy acp` verworfen hat; alle Sunsam-MCP-Server und der echte Zugriff auf den integrierten Browser (`node_repl` / IAB) funktionieren nun mit Google-(Antigravity-)Modellen.
- **Integrierter Browser für Google-Modelle**: Google-(Antigravity-)Modelle können jetzt den integrierten Browser von Sunsam (und Computer Use, falls aktiviert) über die `node_repl`-Brücke des Harness steuern, ohne zu externem Chrome wechseln zu müssen.
- **Gemini-Fragen verlieren keine Antworten mehr**: Auch wenn du dir beim Ankreuzen mehrerer Optionen Zeit lässt, kommt deine Auswahl bei Gemini an.
- **Klarere Google-Abfragen**: Berechtigungen zeigen eine kurze Zeile statt des ganzen Befehls samt JSON, und wenn Gemini eine Auswahl verlangt, erscheint Sunsams Auswahlfeld (Kontrollkästchen bei Mehrfachauswahl), statt mit Nummern zu antworten.
- **Google-Orchestrator-Modelle**: Mit einem Google AI Pro- oder Ultra-Tarif erscheinen die Orchestrator-Modelle (Neon, Carbon, Argon) in der Google-Kontokarte. Ein großer Planer erkundet und schreibt den Plan, ein schnellerer Ausführer (standardmäßig Gemini 4 Hydrogen) bearbeitet, baut und testet im selben Zug, ohne Modellwechsel. Der Plan des Planers erscheint jetzt im Denkblock statt in einer kryptischen Werkzeugkarte.
- **Entscheidungsmodelle (Laya · Unsloth)**: Modelleinstellungen → Add provider → Entscheidungsmodelle verbindet die Decision API von Unsloth Studio. Der Agent erhält das Werkzeug `decide` (integrierter MCP-Server `sunsam-decision`), das kalibrierte Wahrscheinlichkeiten für Ja/Nein-, Auswahl- und Bewertungsfragen liefert, um Text mit jedem Chatmodell zu klassifizieren, zu routen, zu filtern und zu bewerten, Gemini eingeschlossen.
- **Sunsam-Mesh-Panel in den Einstellungen**: Modelleinstellungen → Add provider → Sunsam Mesh zeigt, ob das Gateway läuft, seine Rechner und die Kalibrierung des Routers mit vorgeschlagenem Schwellenwert, und erlaubt, Schwellenwert, Klassifikator (Heuristik oder Laya, auch von Unsloth) und Feedback-Optionen zu ändern. Sunsam Mesh kann jetzt auch Unsloths Laya als Router nutzen (`router.laya.model`).
- **Deine MCP-Server mit Google**: Google-(Antigravity-)Modelle können jetzt die in Sunsam aktivierten MCP-Server nutzen, zusätzlich zu den in Antigravity installierten Plugins. Server, die Antigravity bereits hat, werden nicht doppelt geladen; Projektserver, Verbindungen, die nur Sunsam authentifizieren kann, und die Antigravity-Brücke selbst bleiben außen vor.
- **Google-Nutzung auf einen Blick**: Ist ein Google-(Antigravity-)Modell ausgewählt, zeigen das Kontext-Popover im Chat und die Google-Kontokarte in den Modelleinstellungen, wie viel von deinem Tarif pro Modellgruppe übrig ist (Wochen- und 5-Stunden-Limit), wann er sich erneuert und deine KI-Credits. Lokal über die Antigravity-CLI gelesen, ohne Kontingent zu verbrauchen. Behebt außerdem die Cache-Trefferquote der Google-Modelle.
- **Neuer Anbieter: Google (Antigravity)**: Nutze die Modelle deines Google-Abos (Gemini und die weiteren deines Tarifs) direkt in Sunsam, über die offizielle Antigravity-CLI (`agy`). Hinzufügen unter Modelleinstellungen → Anbieter hinzufügen → Google (Antigravity): Mit Google anmelden, dann siehst du deinen Tarif und die Modelle deines Kontos. Gemini arbeitet mit den Antigravity-Werkzeugen (Dateien, Befehle, Websuche, deine Antigravity-Plugins) und fragt im Chat um Erlaubnis, bevor es etwas bearbeitet oder ausführt.
- **Basiert auf ZCode 4.0.0**: vorinstallierte Dokumentwerkzeuge (Python, LibreOffice, Pandoc, Poppler und qpdf), damit der Agent mit Word, PDF und Tabellen arbeiten kann, Einstellung für die Antwortsprache des Agenten, Option, Subagenten immer im Hintergrund auszuführen, Token-Budget-Erinnerung, Projekt-Plugins, die vor dem Laden freigegeben werden müssen, Neustart nach einem Fensterabsturz und genauere Fehler beim Teilen von Unterhaltungen. In Sunsam werden die Dokumentwerkzeuge nicht automatisch heruntergeladen: Installiere sie über Hilfe → Vorinstallierte Werkzeuge.

<details>
<summary>Frühere Versionen</summary>

- **Basiert auf ZCode 3.18.2**: Designmodus im integrierten Browser (Seitenelemente prüfen und bearbeiten, Gerätevorlagen, Export als PDF oder PNG, zuletzt besuchte Seiten), Spracheingabe, Aufgaben in verwalteten Git-Worktrees, Bearbeiten der letzten oder wartenden Nachricht, Anmerkungen zu zitiertem Text, Erweiterungen mit Berechtigungen und Protokollen, Verwaltung geteilter Unterhaltungen, endgültiges Löschen archivierter Sitzungen, Suche in den Einstellungen und Wiederherstellung eines beschädigten Anmeldedatenspeichers. ZCode liefert jetzt offiziell Japanisch, Russisch und Koreanisch; Sunsam behält Spanisch, Portugiesisch und Französisch bei und ergänzt den Rest.
- **Basiert auf ZCode 3.17.2**: lokale HTML-Vorschau im integrierten Browser, MCP-Fehler mit Lösungsschritten, MCP-UI-Apps in Entwurfssitzungen, Ungelesen-Zähler in der Windows-Taskleiste und weitere Korrekturen.
- **Basiert auf ZCode 3.17.1**: Datensynchronisierung mit Remote-Geräten (Skills, MCP, Plugins und Modelleinstellungen), ein neuer Assistent für SSH-, WSL- und Docker-Verbindungen, der im Hintergrund weiterverbindet, Projektverwaltung, integrierte Viewer für Word, PDF, PowerPoint und Excel, ein Bildeditor, Aufgabengruppen, eigene Anweisungen und Tool-Suche. Die Handy-Fernsteuerung wurde an das neue Kopplungsprotokoll angepasst und läuft weiterhin nur in Ihrem Netz, ohne Z.ai-Konto. Die gesamte Oberfläche ist in die Sunsam-Sprachen übersetzt.
- **Kopier-Schaltflächen funktionieren auf dem Handy**: In der Fernsteuerung schlugen die Kopiersymbole (Tabellen, Code, Nachrichten) mit „clipboard-unavailable“ fehl, weil die Seite per HTTP im lokalen Netz ausgeliefert wird; jetzt kopieren sie direkt.
- **Fernsteuerung per Handy ohne externe Server**: Die App liefert die mobile Seite und das Kopplungs-Relay selbst im lokalen Netz aus (das Z.ai-Relay lehnte Sunsam-Versionen mit „Not found“ ab). QR-Code im selben WLAN scannen; unterwegs Tailscale auf beiden Geräten installieren.
- **Automatische Updates sind zurück**: Die Update-Schaltfläche erscheint wieder, sobald eine neue Version vorliegt, und _Hilfe → Nach Updates suchen_ zeigt, ob Sie die neueste haben. Die Oberfläche ist jetzt vollständig ins Spanische, Portugiesische, Französische, Russische und Koreanische übersetzt.
- **Basiert auf ZCode 3.15.1**: UI Plugins (Plugins mit eigener Oberfläche, etwa ein Excalidraw-Workflow), Web-Fernsteuerung vom Handy, dynamische Workflows und viele Korrekturen – ohne eine Sunsam-Funktion zu verlieren.
- **Animiertes Sunsam-Logo** beim Start und in der Einführung (mit dem EffectCraft-Connector erstellt, als SVG + CSS umgesetzt); Wasserzeichen auf dem Startbildschirm und Info-Dialog zeigen die Sunsam-Marke.
- **Produktdokumentation** in 9 Sprachen, über _Help → Product docs_.
- **Report an issue** und **Request a feature** öffnen GitHub-Issue-Formulare mit vorausgefüllter Version und System.

</details>

## Was sich gegenüber ZCode ändert

| | ZCode | Sunsam Code |
| --- | --- | --- |
| Marke | ZCode | Animiertes Sunsam-Logo und -Name in App, Installern, Menüs und Tray |
| Modelle | Integrierte Anbieter (Z.ai, Start Plan) + Benutzerdefiniert | **Eigene Anbieter** (LM Studio, Ollama, vLLM, Sunsam Mesh…) + optional Z.ai |
| Google-Abonnement | — | **Google (Antigravity)**: Gemini mit deinem Tarif, deinen MCP-Servern und deinem Kontingent im Blick |
| Modell-Routing | Manuell | **Sunsam Mesh**: `sunsam-auto` wählt zwischen lokalem und großem Modell |
| Installationsidentität | `dev.zcode.app` | `dev.sunsam.code`: parallel zu ZCode installierbar |
| MCP-Erweiterungen | Server von Hand hinzufügen | **`.mcpb` / `.dxt` installieren** per Klick, Drag & Drop oder aus Marketplaces |
| Updates | Z.ai-Server | **GitHub Releases** dieses Repositorys |
| Fernsteuerung per Handy | Z.ai-Relay mit Z.ai-Konto | **Von der App im eigenen Netz bereitgestellt** (WLAN oder Tailscale), ohne Konto |
| Hilfe-Menü | Z.ai-Dokumentation und -Formulare | **Eigene Dokumentation** und **GitHub-Issues** |
| Sprachen | 中文, English, 日本語, Русский, 한국어 | + Español, Português, Français |
| Tool-Schemas | Unverändert gesendet | An die Z.ai/GLM-API angepasst (vermeidet Fehler `[1210]`) |

## MCP-Erweiterungen (`.mcpb` / `.dxt`) und Marketplaces

Sunsam Code installiert Erweiterungen im Format [MCP Bundle](https://github.com/modelcontextprotocol/mcpb), wie die _Extensions_ von Claude Desktop.

1. **Settings → MCP Servers** öffnen.
2. **Install extension (.mcpb / .dxt)** klicken oder Dateien in das Fenster **ziehen**.
3. Benötigte Ordner- und Programmpfade werden **automatisch erkannt**; **Browse…** wählt einen anderen.
4. **Restart now** klicken, damit der Agent die Erweiterung lädt.

Dasselbe Paket erneut hochladen **aktualisiert** es und behält die Einstellungen; ohne Node.js wird das mitgelieferte verwendet. Unter **Settings → MCP Servers → Marketplaces** installiert der [Sunsam-Marketplace](https://github.com/jhonsu01/marketplace-SunsamCode) fertige Connectors (FilmCraft, PhotoCraft, WordCraft, PdfCraft, DesignCraft, Audacity…) per Klick und zeigt **Update**, sobald eine neue Version erscheint.

## Google-Anbieter (Antigravity)

Nutze die Modelle deines Google-Abonnements in Sunsam, über die offizielle Antigravity-CLI (`agy`). Sunsam liest oder speichert deine Google-Tokens nie.

1. Installiere die [Antigravity-CLI](https://antigravity.google/) (`agy` 1.5 oder neuer).
2. Öffne **Settings → Model settings → Add provider → Google (Antigravity)** und melde dich bei Bedarf mit Google an.
3. Klicke bei den Modellen deines Kontos auf **Add**; sie erscheinen in der Modellauswahl des Chats.

Gemini nutzt die Werkzeuge von Antigravity und **fragt im Chat um Erlaubnis**, bevor es etwas ändert oder ausführt. Es erhält auch die in Sunsam aktivierten MCP-Server (ohne die Plugins, die Antigravity schon hat, doppelt zu laden), und die Kontextanzeige im Chat zeigt das verbleibende Kontingent und wann es sich erneuert. Mehr in der [Dokumentation](https://jhonsu01.github.io/SunsamCode/documentation.html#google).

## Sunsam Mesh: P2P-Router zwischen Rechnern

```text
Sunsam Code ──▶ Sunsam Mesh (127.0.0.1:4141)
                   │  router: Laya (calibrated probabilities) or heuristic
                   ├── p_local ≥ 0.75 ─▶ local tier : distilled SLM (LM Studio / Ollama)
                   ├── p_local < 0.75 ─▶ swarm tier : large model (vLLM, Petals, other nodes)
                   └── in the background: RLCD pairs · byte-level distillation · Laya labels
```

```bash
pnpm sunsam:mesh:init   # ~/.sunsam/mesh.json
pnpm sunsam:mesh        # http://127.0.0.1:4141
```

In der App: **Model settings → Add provider → Basis-URL `http://127.0.0.1:4141`**, dann `sunsam-auto`, `sunsam-local` oder `sunsam-swarm` wählen. Details: [packages/sunsam-mesh](packages/sunsam-mesh/README.md).

## Probleme melden und Ideen vorschlagen

Nutze **Help → Report an issue** oder **Help → Request a feature** in der App oder öffne direkt ein [Issue](https://github.com/jhonsu01/SunsamCode/issues/new/choose). Beiträge sind willkommen: Pull Requests gegen `claude/nice-brown-v1jufb`.

## Branches

| Branch | Zweck |
| --- | --- |
| `claude/nice-brown-v1jufb` | Entwicklung von Sunsam Code (Releases und Website entstehen hier) |
| `main` | Mit dem Entwicklungsbranch synchron |
| `zcode-upstream` | Spiegel von [zai-org/ZCode](https://github.com/zai-org/ZCode) zum Einpflegen neuer Versionen |

## Aus dem Quellcode bauen

Voraussetzungen: Node.js 24.14.0 und pnpm 10.33.2 ([mise.toml](mise.toml)).

```bash
pnpm install
pnpm -r --filter "./packages/*" --filter "!@zcode/desktop" build
ZCODE_ENV=production \
ELECTRON_MIRROR=https://github.com/electron/electron/releases/download/ \
ZCODE_NODE_DIST_MIRROR=https://nodejs.org/dist \
pnpm bundle:desktop -- --os linux --arch x64   # --os win | mac · --arch x64 | arm64
```

Die Installationsprogramme landen in `packages/desktop/dist/`. Entwicklung: `pnpm dev:desktop` (Desktop) oder `pnpm dev:web` (Web). Sunsam-Tests: `pnpm sunsam:test`.

## Dokumentation

- [Produktdokumentation](https://jhonsu01.github.io/SunsamCode/documentation.html) (9 Sprachen)
- [Anpassungsschicht, Builds und Upstream-Sync (ES)](docs/sunsam/README.md)
- [Verbesserungen und Roadmap: Laya, RLCD, P2P (ES)](docs/sunsam/mejoras.md)
- [Sunsam Mesh](packages/sunsam-mesh/README.md) · [Spezifikation](packages/sunsam-mesh/SPEC.md)
- Originale ZCode-Dokumentation: [Upstream-README](https://github.com/zai-org/ZCode/blob/main/README.en.md)

## Lizenz

Apache-2.0. Sunsam Code basiert auf [ZCode](https://github.com/zai-org/ZCode) von Z.ai; siehe [LICENSE](LICENSE), [NOTICE.md](NOTICE.md) und [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
