# Sunsam Code

<p align="center"><img src="branding/sunsam/animated/sunsam-logo-animated-256.gif" alt="Sunsam Code" width="160" height="160" /></p>

<p align="center"><b>Un agent de programmation de bureau avec vos propres modèles et un routeur P2P entre vos machines.</b></p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <b>Français</b> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://github.com/jhonsu01/SunsamCode/releases/latest"><img src="https://img.shields.io/github/v/release/jhonsu01/SunsamCode?label=download&color=f4415e" alt="Release" /></a>
  <a href="https://jhonsu01.github.io/SunsamCode/"><img src="https://img.shields.io/badge/web-jhonsu01.github.io%2FSunsamCode-15121c" alt="Website" /></a>
  <a href="https://jhonsu01.github.io/SunsamCode/documentation.html"><img src="https://img.shields.io/badge/docs-9%20languages-fdb673" alt="Documentation" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License" /></a>
</p>

Sunsam Code est un fork open source de [ZCode](https://github.com/zai-org/ZCode) (Z.ai) avec sa propre marque, des **fournisseurs de modèles personnalisés** (le fournisseur officiel Z.ai reste optionnel), des **extensions MCP en un clic** et **Sunsam Mesh**, un routeur qui envoie chaque requête à un petit modèle local ou à de grands modèles sur d'autres machines de votre réseau. Il utilise aussi votre **abonnement Google** (Gemini et les autres modèles de votre forfait) via le CLI officiel d'Antigravity.

🌐 **Site:** <https://jhonsu01.github.io/SunsamCode/> · 📖 **Documentation:** <https://jhonsu01.github.io/SunsamCode/documentation.html>

## Téléchargements

Les installateurs sont publiés dans les **[Releases](https://github.com/jhonsu01/SunsamCode/releases/latest)**.

| OS | Architecture | Fichier |
| ------- | ----------------------------------- | ------------------------------------------- |
| Windows | x64 | `Sunsam-Code-<version>-win-x64.exe` |
| macOS | Apple Silicon (arm64) / Intel (x64) | `.dmg` / `.zip` |
| Linux | x64 / arm64 | `.AppImage`, `.deb`, `.rpm`, `.pkg.tar.zst` |

> L'**installateur Windows est signé** (Authenticode SHA-256 avec horodatage) avec un certificat de l'auteur, pas d'une autorité publique ; macOS et Linux ne sont pas signés.
> **Windows :** SmartScreen → _Informations complémentaires_ → _Exécuter quand même_.
> **macOS :** après la copie dans Applications, lancez `xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"`.
> **Linux (AppImage) :** `chmod +x Sunsam*.AppImage && ./Sunsam*.AppImage`.

L'app **se met à jour toute seule** depuis ces Releases : sous Windows et avec l'AppImage Linux, le bouton de mise à jour apparaît (au démarrage, toutes les heures ou via _Aide → Rechercher des mises à jour_) ; sous macOS, téléchargez le nouveau `.dmg`.

## Nouveautés de la 4.0.0-sunsam.12

- **Microphone mobile en direct dans la page via HTTPS local (corrige le sélecteur de fichiers Android)** : le contrôle distant LAN sert désormais en HTTPS local avec certificat IP-SAN auto-signé (et redirection HTTP→HTTPS sur le même port), permettant la capture `getUserMedia` en direct par `wss://` vers TinyASR sans quitter l'écran.
- **Ignorer dès le premier écran, contrôle mobile LAN sans compte avec code PIN à 6 chiffres, guide pare-feu, quota Google et dictée TinyASR sur mobile** : bouton **Ignorer pour le moment** sur l'écran d'accueil initial ; QR LAN sans compte Z.ai ; PIN d'appairage à 6 chiffres sous le QR (anti force brute et révocation) et commandes pare-feu ; quota Google (Antigravity) et dictée locale TinyASR sur mobile.
- **Dictée vocale locale avec TinyASR (WebAssembly)** : remplace l'ASR cloud de Z.ai par [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) en local (`Apache-2.0`), couvrant les 8 langues de l'interface (`en`, `es`, `pt`, `fr`, `ru`, `zh-Hans`, `ja`, `ko`) et plus de 20 langues supplémentaires, avec suivi automatique de la langue de l'interface, détection vocale automatique optionnelle (`tinylid`), cache local dans `~/.sunsam/tinyasr/`, réglage dans Paramètres → Général et sans connexion Z.ai.
- **Correction : les modèles Google reçoivent désormais les serveurs MCP de Sunsam et le navigateur intégré** : correction de la perte de `sunsamMcpServers` dans `AiSdkModelAdapter` avant `agy acp`, restaurant tous les serveurs MCP de Sunsam et l'accès réel au navigateur intégré (`node_repl` / IAB) pour les modèles Google (Antigravity).
- **Navigateur intégré pour les modèles Google** : les modèles Google (Antigravity) peuvent désormais contrôler le navigateur intégré de Sunsam (et Computer Use s'il est activé) via le pont `node_repl` du harness, sans basculer vers Chrome externe.
- **Les questions de Gemini ne perdent plus vos réponses** : même si vous cochez plusieurs options lentement, votre choix parvient à Gemini.
- **Questions Google plus claires** : les autorisations tiennent sur une ligne courte au lieu de la commande entière et de son JSON, et quand Gemini vous demande de choisir, le sélecteur de Sunsam s'affiche (cases à cocher pour plusieurs choix) au lieu de répondre par des numéros.
- **Modèles Orchestrator de Google** : avec un forfait Google AI Pro ou Ultra, les modèles Orchestrator (Neon, Carbon, Argon) apparaissent dans la carte du compte Google. Un grand planificateur explore et rédige le plan, et un exécuteur plus rapide (Gemini 4 Hydrogen par défaut) modifie, compile et teste dans le même tour, sans changer de modèle. Le plan du planificateur s'affiche désormais dans le bloc de raisonnement au lieu d'une carte obscure.
- **Modèles de décision (Laya · Unsloth)** : Paramètres des modèles → Ajouter un fournisseur → Modèles de décision connecte la Decision API d'Unsloth Studio. L'agent reçoit l'outil `decide` (serveur MCP intégré `sunsam-decision`), qui renvoie des probabilités calibrées pour des questions oui/non, de choix et de note, afin de classer, router, filtrer et noter du texte avec n'importe quel modèle du chat, Gemini compris.
- **Panneau Sunsam Mesh dans les Paramètres** : Paramètres des modèles → Ajouter un fournisseur → Sunsam Mesh indique si la passerelle tourne, ses machines et la calibration du routeur avec le seuil suggéré, et permet de changer le seuil, le classifieur (heuristique ou Laya, y compris celui d'Unsloth) et les options de feedback. Sunsam Mesh peut aussi utiliser le Laya d'Unsloth comme routeur (`router.laya.model`).
- **Vos serveurs MCP avec Google** : les modèles Google (Antigravity) peuvent désormais utiliser les serveurs MCP activés dans Sunsam, en plus des plugins installés dans Antigravity. Ceux qu'Antigravity possède déjà ne sont pas dupliqués ; les serveurs du projet, les connexions que seul Sunsam sait authentifier et le pont Antigravity lui-même sont exclus.
- **L'utilisation Google en un coup d'œil** : avec un modèle Google (Antigravity) sélectionné, le popover de contexte du chat et la carte du compte Google dans Paramètres des modèles indiquent ce qu'il reste de votre forfait par groupe de modèles (limites hebdomadaire et de 5 heures), la date de renouvellement et vos crédits IA. Lu localement depuis le CLI d'Antigravity, sans consommer de quota. Corrige aussi le taux de succès du cache des modèles Google.
- **Nouveau fournisseur : Google (Antigravity)** : utilisez les modèles de votre abonnement Google (Gemini et les autres de votre forfait) directement dans Sunsam, via le CLI officiel d'Antigravity (`agy`). Ajoutez-le dans Paramètres des modèles → Ajouter un fournisseur → Google (Antigravity) : connectez-vous avec Google pour voir votre forfait et les modèles de votre compte. Gemini utilise les outils d'Antigravity (fichiers, commandes, recherche web, vos plugins) et demande votre autorisation dans le chat avant de modifier ou d'exécuter quoi que ce soit.
- **Basé sur ZCode 4.0.0** : outils de documents préinstallés (Python, LibreOffice, Pandoc, Poppler et qpdf) pour que l'agent travaille avec Word, PDF et les feuilles de calcul, réglage de la langue des réponses de l'agent, option pour toujours exécuter les sous-agents en arrière-plan, rappel du budget de tokens, plugins de projet à approuver avant leur chargement, redémarrage après un plantage de la fenêtre et erreurs plus détaillées lors du partage de conversations. Dans Sunsam, les outils de documents ne sont pas téléchargés automatiquement : installez-les via Aide → Outils préinstallés.

<details>
<summary>Versions précédentes</summary>

- **Basé sur ZCode 3.18.2** : mode design dans le navigateur intégré (inspecter et modifier les éléments de la page, appareils prédéfinis, export en PDF ou PNG, visites récentes), saisie vocale, tâches dans des worktrees Git gérés, modification du dernier message ou des messages en file d'attente, annotations sur le texte cité, extensions avec permissions et journaux, gestion des conversations partagées, suppression définitive des sessions archivées, recherche dans les paramètres et récupération d'un magasin d'identifiants endommagé. ZCode inclut désormais le japonais, le russe et le coréen officiels ; Sunsam conserve l'espagnol, le portugais et le français et complète le reste.
- **Basé sur ZCode 3.17.2** : aperçu HTML local dans le navigateur intégré, erreurs MCP avec étapes suggérées, apps à interface MCP dans les sessions brouillon, badge de non-lus dans la barre des tâches de Windows et d'autres corrections.
- **Basé sur ZCode 3.17.1** : synchronisation des données vers les appareils distants (skills, MCP, plugins et réglages des modèles), nouvel assistant de connexion distante pour SSH, WSL et Docker qui continue en arrière-plan, gestion des projets, visionneuses intégrées pour Word, PDF, PowerPoint et Excel, éditeur d'images, groupes de tâches, instructions personnalisées et recherche d'outils. Le contrôle à distance depuis le téléphone a été adapté au nouveau protocole d'appairage et reste entièrement sur votre réseau, sans compte Z.ai. Toute l'interface est traduite dans les langues de Sunsam.
- **Les boutons de copie fonctionnent sur le téléphone** : dans le contrôle à distance, les icônes de copie (tableaux, code, messages) échouaient avec « clipboard-unavailable » car la page est servie en HTTP sur votre réseau ; elles copient désormais directement.
- **Contrôle à distance depuis le téléphone sans serveur externe** : l'app sert elle-même la page mobile et le relais d'appairage sur votre réseau local (le relais Z.ai refusait les versions Sunsam avec « Not found »). Scannez le QR sur le même Wi-Fi ; hors de chez vous, installez Tailscale sur les deux appareils.
- **Retour des mises à jour automatiques** : le bouton de mise à jour réapparaît quand une version sort, et _Aide → Rechercher des mises à jour_ indique si vous avez la plus récente. L'interface est désormais entièrement traduite en espagnol, portugais, français, russe et coréen.
- **Basé sur ZCode 3.15.1** : UI Plugins (plugins avec leur propre interface, comme un flux Excalidraw), contrôle à distance web depuis le téléphone, workflows dynamiques et de nombreux correctifs, intégrés sans perdre aucune fonction de Sunsam.
- **Logo Sunsam animé** au démarrage et dans l'introduction (créé avec le connecteur EffectCraft, rendu en SVG + CSS) ; le filigrane d'accueil et la boîte À propos affichent la marque Sunsam.
- **Documentation du produit** en 9 langues, depuis _Aide → Documentation du produit_.
- **Signaler un problème** et **Demander une fonctionnalité** ouvrent des formulaires d'issue GitHub avec la version et le système préremplis.

</details>

## Ce qui change par rapport à ZCode

| | ZCode | Sunsam Code |
| --- | --- | --- |
| Marque | ZCode | Logo animé et nom Sunsam dans l'app, les installateurs, les menus et la barre d'état |
| Modèles | Fournisseurs intégrés (Z.ai, Start Plan) + Personnalisé | **Fournisseurs personnalisés** (LM Studio, Ollama, vLLM, Sunsam Mesh…) + Z.ai optionnel |
| Abonnement Google | — | **Google (Antigravity)** : Gemini avec votre forfait, vos serveurs MCP et votre quota en vue |
| Routage des modèles | Manuel | **Sunsam Mesh** : `sunsam-auto` choisit entre un modèle local et un grand modèle |
| Identité d'installation | `dev.zcode.app` | `dev.sunsam.code` : s'installe à côté de ZCode |
| Extensions MCP | Serveurs ajoutés à la main | **Installez `.mcpb` / `.dxt`** d'un clic, par glisser-déposer ou depuis des marketplaces |
| Mises à jour | Serveur Z.ai | **GitHub Releases** de ce dépôt |
| Contrôle depuis le téléphone | Relais Z.ai avec un compte Z.ai | **Servi par l'app sur votre réseau** (Wi-Fi ou Tailscale), sans compte |
| Menu Aide | Documentation et formulaires Z.ai | **Documentation propre** et **issues GitHub** |
| Langues | 中文, English, 日本語, Русский, 한국어 | + Español, Português, Français |
| Schémas d'outils | Envoyés tels quels | Adaptés à ce qu'accepte l'API Z.ai/GLM (évite l'erreur `[1210]`) |

## Extensions MCP (`.mcpb` / `.dxt`) et marketplaces

Sunsam Code installe des extensions au format [MCP Bundle](https://github.com/modelcontextprotocol/mcpb), le même que les _Extensions_ de Claude Desktop.

1. Ouvrez **Paramètres → Serveurs MCP**.
2. Cliquez sur **Installer une extension (.mcpb / .dxt)** ou **glissez** un ou plusieurs fichiers sur l'écran.
3. Les chemins de dossiers et de programmes nécessaires sont **détectés automatiquement** ; **Parcourir…** en choisit un autre.
4. Cliquez sur **Redémarrer maintenant** pour que l'agent charge l'extension.

Renvoyer le même paquet le **met à jour** en gardant vos réglages ; sans Node.js sur l'ordinateur, celui fourni avec Sunsam Code est utilisé. Dans **Paramètres → Serveurs MCP → Marketplaces**, le [marketplace Sunsam](https://github.com/jhonsu01/marketplace-SunsamCode) installe des connecteurs prêts à l'emploi (FilmCraft, PhotoCraft, WordCraft, PdfCraft, DesignCraft, Audacity…) en un clic et affiche **Mettre à jour** quand une version sort.

## Fournisseur Google (Antigravity)

Utilisez les modèles de votre abonnement Google dans Sunsam, via le CLI officiel d'Antigravity (`agy`). Sunsam ne lit ni ne stocke jamais vos jetons Google.

1. Installez le [CLI d'Antigravity](https://antigravity.google/) (`agy` 1.5 ou plus récent).
2. Allez dans **Paramètres → Paramètres des modèles → Ajouter un fournisseur → Google (Antigravity)** et connectez-vous avec Google si besoin.
3. Cliquez sur **Ajouter** pour les modèles de votre compte ; ils apparaissent dans le sélecteur de modèles du chat.

Gemini utilise les outils d'Antigravity et **demande votre autorisation dans le chat** avant de modifier ou d'exécuter quoi que ce soit. Il reçoit aussi les serveurs MCP activés dans Sunsam (sans dupliquer les plugins qu'Antigravity possède déjà), et l'indicateur de contexte du chat affiche le quota restant et sa date de renouvellement. Plus de détails dans la [documentation](https://jhonsu01.github.io/SunsamCode/documentation.html#google).

## Sunsam Mesh : routeur P2P entre machines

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

Dans l'app : **Paramètres des modèles → Ajouter un fournisseur → URL de base `http://127.0.0.1:4141`**, puis choisissez `sunsam-auto`, `sunsam-local` ou `sunsam-swarm`. Détails : [packages/sunsam-mesh](packages/sunsam-mesh/README.md).

## Signaler des problèmes et proposer des idées

Utilisez **Aide → Signaler un problème** ou **Aide → Demander une fonctionnalité** dans l'app, ou ouvrez une [issue](https://github.com/jhonsu01/SunsamCode/issues/new/choose). Les contributions sont bienvenues : ouvrez une pull request vers `claude/nice-brown-v1jufb`.

## Branches

| Branche | Rôle |
| --- | --- |
| `claude/nice-brown-v1jufb` | Développement de Sunsam Code (les releases et le site en sont issus) |
| `main` | Synchronisée avec la branche de développement |
| `zcode-upstream` | Miroir de [zai-org/ZCode](https://github.com/zai-org/ZCode) pour intégrer les nouvelles versions |

## Compiler depuis les sources

Prérequis : Node.js 24.14.0 et pnpm 10.33.2 ([mise.toml](mise.toml)).

```bash
pnpm install
pnpm -r --filter "./packages/*" --filter "!@zcode/desktop" build
ZCODE_ENV=production \
ELECTRON_MIRROR=https://github.com/electron/electron/releases/download/ \
ZCODE_NODE_DIST_MIRROR=https://nodejs.org/dist \
pnpm bundle:desktop -- --os linux --arch x64   # --os win | mac · --arch x64 | arm64
```

Les installateurs sont écrits dans `packages/desktop/dist/`. Développement : `pnpm dev:desktop` (bureau) ou `pnpm dev:web` (web). Tests Sunsam : `pnpm sunsam:test`.

## Documentation

- [Documentation du produit](https://jhonsu01.github.io/SunsamCode/documentation.html) (9 langues)
- [Couche de personnalisation, builds et synchronisation upstream (ES)](docs/sunsam/README.md)
- [Améliorations et feuille de route : Laya, RLCD, P2P (ES)](docs/sunsam/mejoras.md)
- [Sunsam Mesh](packages/sunsam-mesh/README.md) · [Spécification](packages/sunsam-mesh/SPEC.md)
- Documentation originale de ZCode : [README upstream](https://github.com/zai-org/ZCode/blob/main/README.en.md)

## Licence

Apache-2.0. Sunsam Code est dérivé de [ZCode](https://github.com/zai-org/ZCode) de Z.ai ; voir [LICENSE](LICENSE), [NOTICE.md](NOTICE.md) et [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
