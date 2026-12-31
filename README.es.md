# Sunsam Code

<p align="center"><img src="branding/sunsam/animated/sunsam-logo-animated-256.gif" alt="Sunsam Code" width="160" height="160" /></p>

<p align="center"><b>Un agente de programación de escritorio con tus propios modelos y un router P2P entre tus máquinas.</b></p>

<p align="center">
  <a href="README.md">English</a> · <b>Español</b> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  <a href="https://github.com/jhonsu01/SunsamCode/releases/latest"><img src="https://img.shields.io/github/v/release/jhonsu01/SunsamCode?label=download&color=f4415e" alt="Release" /></a>
  <a href="https://jhonsu01.github.io/SunsamCode/"><img src="https://img.shields.io/badge/web-jhonsu01.github.io%2FSunsamCode-15121c" alt="Website" /></a>
  <a href="https://jhonsu01.github.io/SunsamCode/documentation.html"><img src="https://img.shields.io/badge/docs-9%20languages-fdb673" alt="Documentation" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License" /></a>
</p>

Sunsam Code es un fork de código abierto de [ZCode](https://github.com/zai-org/ZCode) (Z.ai) con marca propia, **proveedores de modelos personalizados** (el proveedor oficial de Z.ai sigue siendo opcional), **extensiones MCP en un clic** y **Sunsam Mesh**, un router que envía cada petición a un modelo local pequeño o a modelos grandes en otras máquinas de tu red. También usa tu **suscripción de Google** (Gemini y los demás modelos de tu plan) a través del CLI oficial de Antigravity.

🌐 **Web:** <https://jhonsu01.github.io/SunsamCode/> · 📖 **Documentación:** <https://jhonsu01.github.io/SunsamCode/documentation.html>

## Descargas

Los instaladores se publican en **[Releases](https://github.com/jhonsu01/SunsamCode/releases/latest)**.

| SO | Arquitectura | Archivo |
| ------- | ----------------------------------- | ------------------------------------------- |
| Windows | x64 | `Sunsam-Code-<version>-win-x64.exe` |
| macOS | Apple Silicon (arm64) / Intel (x64) | `.dmg` / `.zip` |
| Linux | x64 / arm64 | `.AppImage`, `.deb`, `.rpm`, `.pkg.tar.zst` |

> El **instalador de Windows está firmado** (Authenticode SHA-256 con sello de tiempo) con un certificado propio, no de una CA pública; macOS y Linux no están firmados.
> **Windows:** SmartScreen → _Más información_ → _Ejecutar de todas formas_.
> **macOS:** tras copiar la app a Aplicaciones ejecuta `xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"`.
> **Linux (AppImage):** `chmod +x Sunsam*.AppImage && ./Sunsam*.AppImage`.

La app **se actualiza sola** desde estos Releases: en Windows y con la AppImage de Linux aparece el botón de actualizar (al iniciar, cada hora o en _Ayuda → Buscar actualizaciones_); en macOS descarga el nuevo `.dmg`.

## Novedades de 4.0.0-sunsam.12

- **Micrófono móvil en vivo dentro de la página sobre HTTPS local (corrige selector «Recientes» en Android)**: el control remoto LAN ahora se sirve sobre HTTPS local con certificado IP-SAN autofirmado (y redirección automática HTTP→HTTPS en el mismo puerto), habilitando `getUserMedia` nativo dentro del chat con remuestreo en tiempo real a 16 kHz por `wss://` hacia TinyASR del escritorio sin salir de la pantalla.
- **Omitir en la primera pantalla, control remoto LAN sin cuenta con PIN de 6 dígitos, guía de firewall, cuota de Google y voz TinyASR en el móvil**: botón **Omitir por ahora** directo en la pantalla de bienvenida inicial; generación de QR en LAN sin cuenta de Z.ai; PIN de emparejamiento de 6 dígitos debajo del QR (con límite contra fuerza bruta y revocación de móviles) y comandos de firewall por sistema operativo; cuota de Google (Antigravity) y dictado local TinyASR en el navegador móvil (WebSocket en vivo y fallback de grabador nativo sobre HTTP).
- **Dictado de voz local con TinyASR (WebAssembly)**: sustituye el ASR en la nube de Z.ai por [TinyASR](https://huggingface.co/TelegramMessenger/TinyASR) en el dispositivo (`Apache-2.0`), cubriendo los 8 idiomas de interfaz (`en`, `es`, `pt`, `fr`, `ru`, `zh-Hans`, `ja`, `ko`) y más de 20 idiomas adicionales, con seguimiento automático del idioma de la interfaz, autodetección hablada opcional (`tinylid`), caché local en `~/.sunsam/tinyasr/`, ajuste en Ajustes → General y sin requerir inicio de sesión en Z.ai.
- **Corrección: los modelos de Google ya reciben los MCP de Sunsam y el navegador interno**: corregido el descarte de `sunsamMcpServers` en `AiSdkModelAdapter` antes de `agy acp`, restaurando todos los servidores MCP de Sunsam y el acceso real al navegador interno (`node_repl` / IAB) en modelos de Google (Antigravity).
- **Navegador interno para modelos de Google**: los modelos de Google (Antigravity) ya pueden controlar el navegador integrado de Sunsam (y Computer Use si está activo) a través del puente `node_repl` del harness, sin tener que salir a Chrome externo.
- **Las preguntas de Gemini ya no pierden tus respuestas**: aunque tardes en marcar varias opciones, tu elección llega a Gemini.
- **Preguntas de Google más limpias**: los permisos muestran una sola línea corta en vez del comando entero y su JSON, y cuando Gemini te pide elegir aparece el selector de Sunsam (casillas si puedes marcar varias) en vez de responder con números.
- **Modelos Orchestrator de Google**: con un plan Google AI Pro o Ultra, los modelos Orchestrator (Neon, Carbon, Argon) aparecen en la tarjeta de la cuenta de Google. Un planificador grande explora y redacta el plan, y un ejecutor más rápido (Gemini 4 Hydrogen por defecto) edita, compila y prueba en el mismo turno, sin cambiar de modelo. El plan del planificador se ve ahora en el bloque de razonamiento en vez de en una tarjeta críptica.
- **Modelos de decisión (Laya · Unsloth)**: Ajustes de modelos → Añadir proveedor → Modelos de decisión conecta la Decision API de Unsloth Studio. El agente recibe la herramienta `decide` (servidor MCP integrado `sunsam-decision`), que devuelve probabilidades calibradas para preguntas de sí/no, de elegir y de puntuar, para clasificar, enrutar, filtrar y puntuar texto con cualquier modelo del chat, Gemini incluido.
- **Panel de Sunsam Mesh en Ajustes**: Ajustes de modelos → Añadir proveedor → Sunsam Mesh muestra si la pasarela está en marcha, sus equipos y la calibración del router con el umbral sugerido, y permite cambiar el umbral, el clasificador (heurística o Laya, también el de Unsloth) y las opciones de feedback. Sunsam Mesh puede usar ahora el Laya de Unsloth como router (`router.laya.model`).
- **Tus servidores MCP con Google**: los modelos de Google (Antigravity) ya pueden usar los servidores MCP que tienes activos en Sunsam, junto a los plugins instalados en Antigravity. Los que Antigravity ya tiene no se duplican, y quedan fuera los del proyecto, las conexiones que solo Sunsam sabe autenticar y el propio puente de Antigravity.
- **Uso de Google de un vistazo**: con un modelo de Google (Antigravity) elegido, el popover de contexto del chat y la tarjeta de la cuenta de Google en Ajustes de modelos muestran cuánto te queda del plan por grupo de modelos (límites semanal y de 5 horas), cuándo se renueva y tus créditos de IA. Se lee en local desde el CLI de Antigravity, sin gastar cuota. También corrige la tasa de aciertos de caché de los modelos de Google.
- **Nuevo proveedor: Google (Antigravity)**: usa los modelos de tu suscripción de Google (Gemini y los demás que incluya tu plan) dentro de Sunsam, a través del CLI oficial de Antigravity (`agy`). Añádelo en Ajustes de modelos → Añadir proveedor → Google (Antigravity): inicia sesión con Google y verás tu plan y los modelos que ofrece tu cuenta. Gemini trabaja con las herramientas de Antigravity (archivos, comandos, búsqueda web, tus plugins de Antigravity) y te pide permiso en el chat antes de editar o ejecutar algo.
- **Basado en ZCode 4.0.0**: herramientas de documentos preinstaladas (Python, LibreOffice, Pandoc, Poppler y qpdf) para que el agente trabaje con Word, PDF y hojas de cálculo, ajuste de idioma de respuesta del agente, opción para ejecutar siempre los subagentes en segundo plano, recordatorio de presupuesto de tokens, plugins de proyecto que hay que aprobar antes de cargarse, reinicio tras un bloqueo de la ventana y errores más detallados al compartir conversaciones. En Sunsam las herramientas de documentos no se descargan solas: instálalas desde Ayuda → Herramientas preinstaladas.

<details>
<summary>Versiones anteriores</summary>

- **Basado en ZCode 3.18.2**: modo diseño en el navegador integrado (inspeccionar y editar elementos de la página, dispositivos predefinidos, exportar a PDF o PNG, visitas recientes), entrada de voz, tareas en worktrees de Git gestionados, edición del último mensaje o de los mensajes en cola, anotaciones sobre texto citado, extensiones con permisos y logs, gestión de conversaciones compartidas, eliminación definitiva de sesiones archivadas, búsqueda en los ajustes y recuperación de un almacén de credenciales dañado. ZCode incluye ahora japonés, ruso y coreano oficiales; Sunsam mantiene español, portugués y francés y completa el resto.
- **Basado en ZCode 3.17.2**: vista previa de HTML local en el navegador integrado, errores de MCP con pasos sugeridos, apps con interfaz MCP en sesiones de borrador, contador de no leídos en la barra de tareas de Windows y más correcciones.
- **Basado en ZCode 3.17.1**: sincronización de datos con dispositivos remotos (skills, MCP, plugins y ajustes de modelos), nuevo asistente de conexión remota para SSH, WSL y Docker que sigue conectando en segundo plano, gestión de proyectos, visores integrados de Word, PDF, PowerPoint y Excel, editor de imágenes, grupos de tareas, instrucciones personalizadas y búsqueda de herramientas. El control remoto del móvil se adaptó al nuevo protocolo de emparejamiento y sigue funcionando solo en tu red, sin cuenta de Z.ai. Toda la interfaz está traducida a los idiomas de Sunsam.
- **Los botones de copiar funcionan en el móvil**: en el control remoto, los iconos de copiar (tablas, código, mensajes) fallaban con «clipboard-unavailable» porque la página se sirve por HTTP en tu red; ahora copian directamente.
- **Control remoto desde el móvil sin servidores externos**: la app sirve la página móvil y el relay de emparejamiento en tu red local (el relay de Z.ai rechazaba las versiones Sunsam con «Not found»). Escanea el QR en la misma Wi-Fi; fuera de casa, instala Tailscale en los dos dispositivos.
- **Vuelven las actualizaciones automáticas**: el botón de actualizar aparece de nuevo cuando sale una versión y _Ayuda → Buscar actualizaciones_ indica si tienes la más reciente. La interfaz queda traducida por completo al español, portugués, francés, ruso y coreano.
- **Basado en ZCode 3.15.1**: UI Plugins (plugins con interfaz propia, como un flujo con Excalidraw), control remoto web desde el móvil, flujos de trabajo dinámicos y muchas correcciones, integrados sin perder ninguna función de Sunsam.
- **Logo de Sunsam animado** al iniciar y en la introducción (hecho con el conector EffectCraft y convertido a SVG + CSS); la marca de agua de inicio y el diálogo Acerca de muestran la marca Sunsam.
- **Documentación del producto** en 9 idiomas, desde _Ayuda → Documentación del producto_.
- **Informar de un problema** y **Solicitar una función** abren formularios de issue en GitHub con la versión y el sistema ya rellenados.

</details>

## Qué cambia respecto a ZCode

| | ZCode | Sunsam Code |
| --- | --- | --- |
| Marca | ZCode | Logo animado y nombre Sunsam en la app, instaladores, menús y bandeja |
| Modelos | Proveedores integrados (Z.ai, Start Plan) + Personalizado | **Proveedores personalizados** (LM Studio, Ollama, vLLM, Sunsam Mesh…) + Z.ai opcional |
| Suscripción de Google | — | **Google (Antigravity)**: Gemini con tu plan, tus servidores MCP y tu cuota a la vista |
| Enrutado de modelos | Manual | **Sunsam Mesh**: `sunsam-auto` elige entre un modelo local y uno grande |
| Identidad de instalación | `dev.zcode.app` | `dev.sunsam.code`: se instala junto a ZCode |
| Extensiones MCP | Servidores añadidos a mano | **Instala `.mcpb` / `.dxt`** con un botón, arrastrando o desde marketplaces |
| Actualizaciones | Servidor de Z.ai | **GitHub Releases** de este repositorio |
| Control remoto móvil | Relay de Z.ai con cuenta de Z.ai | **Servido por la app en tu red** (Wi-Fi o Tailscale), sin cuentas |
| Menú Ayuda | Documentación y formularios de Z.ai | **Documentación propia** e **issues de GitHub** |
| Idiomas | 中文, English, 日本語, Русский, 한국어 | + Español, Português, Français |
| Esquemas de herramientas | Se envían tal cual | Adaptados a lo que acepta la API de Z.ai/GLM (evita el error `[1210]`) |

## Extensiones MCP (`.mcpb` / `.dxt`) y marketplaces

Sunsam Code instala extensiones empaquetadas en el formato [MCP Bundle](https://github.com/modelcontextprotocol/mcpb), el mismo de las _Extensiones_ de Claude Desktop.

1. Abre **Ajustes → Servidores MCP**.
2. Pulsa **Instalar extensión (.mcpb / .dxt)** o **arrastra** uno o varios archivos a la pantalla.
3. Las rutas de carpetas y programas que necesita se **detectan automáticamente**; **Examinar…** permite elegir otra.
4. Pulsa **Reiniciar ahora** para que el agente cargue la extensión.

Volver a subir el mismo paquete lo **actualiza** y conserva tu configuración; si el equipo no tiene Node.js se usa el que trae Sunsam Code. En **Ajustes → Servidores MCP → Marketplaces** el [marketplace de Sunsam](https://github.com/jhonsu01/marketplace-SunsamCode) instala conectores listos (FilmCraft, PhotoCraft, WordCraft, PdfCraft, DesignCraft, Audacity…) con un clic y muestra **Actualizar** cuando hay versión nueva.

## Proveedor Google (Antigravity)

Usa los modelos de tu suscripción de Google dentro de Sunsam, a través del CLI oficial de Antigravity (`agy`). Sunsam nunca lee ni guarda tus tokens de Google.

1. Instala el [CLI de Antigravity](https://antigravity.google/) (`agy` 1.5 o posterior).
2. Ve a **Ajustes → Ajustes de modelos → Añadir proveedor → Google (Antigravity)** e inicia sesión con Google si hace falta.
3. Pulsa **Añadir** en los modelos de tu cuenta; aparecen en el selector de modelos del chat.

Gemini usa las herramientas de Antigravity y **te pide permiso en el chat** antes de editar o ejecutar algo. Recibe también los servidores MCP que tienes activos en Sunsam (sin duplicar los plugins que Antigravity ya tiene), y el indicador de contexto del chat muestra la cuota que te queda y cuándo se renueva. Más detalles en la [documentación](https://jhonsu01.github.io/SunsamCode/documentation.html#google).

## Sunsam Mesh: router P2P entre máquinas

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

En la app: **Ajustes de modelos → Añadir proveedor → URL base `http://127.0.0.1:4141`** y elige `sunsam-auto`, `sunsam-local` o `sunsam-swarm`. Detalles: [packages/sunsam-mesh](packages/sunsam-mesh/README.md).

## Informar problemas y proponer ideas

Usa **Ayuda → Informar de un problema** o **Ayuda → Solicitar una función** en la app, o abre un [issue](https://github.com/jhonsu01/SunsamCode/issues/new/choose). Las contribuciones son bienvenidas: abre un pull request contra `claude/nice-brown-v1jufb`.

## Ramas

| Rama | Propósito |
| --- | --- |
| `claude/nice-brown-v1jufb` | Desarrollo de Sunsam Code (de aquí salen los releases y la web) |
| `main` | Sincronizada con la rama de desarrollo |
| `zcode-upstream` | Espejo de [zai-org/ZCode](https://github.com/zai-org/ZCode) para integrar versiones nuevas |

## Compilar desde el código

Requisitos: Node.js 24.14.0 y pnpm 10.33.2 ([mise.toml](mise.toml)).

```bash
pnpm install
pnpm -r --filter "./packages/*" --filter "!@zcode/desktop" build
ZCODE_ENV=production \
ELECTRON_MIRROR=https://github.com/electron/electron/releases/download/ \
ZCODE_NODE_DIST_MIRROR=https://nodejs.org/dist \
pnpm bundle:desktop -- --os linux --arch x64   # --os win | mac · --arch x64 | arm64
```

Los instaladores quedan en `packages/desktop/dist/`. Desarrollo: `pnpm dev:desktop` (escritorio) o `pnpm dev:web` (web). Pruebas de Sunsam: `pnpm sunsam:test`.

## Documentación

- [Documentación del producto](https://jhonsu01.github.io/SunsamCode/documentation.html) (9 idiomas)
- [Capa de personalización, compilación y sincronización con upstream](docs/sunsam/README.md)
- [Mejoras y hoja de ruta: Laya, RLCD, P2P](docs/sunsam/mejoras.md)
- [Sunsam Mesh](packages/sunsam-mesh/README.md) · [Especificación](packages/sunsam-mesh/SPEC.md)
- Documentación original de ZCode: [README de upstream](https://github.com/zai-org/ZCode/blob/main/README.md)

## Licencia

Apache-2.0. Sunsam Code deriva de [ZCode](https://github.com/zai-org/ZCode) de Z.ai; ver [LICENSE](LICENSE), [NOTICE.md](NOTICE.md) y [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
