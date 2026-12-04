// Documentación del producto Sunsam Code (docs/documentation.html).
// Cada idioma tiene la misma lista de secciones; los idiomas sin una sección caen al inglés.
// El HTML de cada sección es contenido estático de este repositorio (no entra texto de usuarios).
window.SUNSAM_DOCS = {
  es: {
    title: "Documentación",
    lead: "Todo lo necesario para instalar, configurar y usar Sunsam Code, el agente de programación de escritorio con tus propios modelos.",
    toc: "En esta página",
    back: "← Volver al inicio",
    sections: [
      {
        id: "intro",
        title: "¿Qué es Sunsam Code?",
        html: `<p>Sunsam Code es una aplicación de escritorio (Windows, macOS y Linux) con un agente de programación que lee, escribe y ejecuta código en tus proyectos. Es un fork de código abierto de <a href="https://github.com/zai-org/ZCode">ZCode</a> (Apache-2.0) que añade:</p>
<ul>
<li><b>Tus propios proveedores de modelos</b>: cualquier API compatible con OpenAI o Anthropic (LM Studio, Ollama, vLLM, OpenRouter…), con el proveedor oficial de Z.ai como opción.</li>
<li><b>Extensiones MCP en un clic</b>: instala paquetes <code>.mcpb</code> / <code>.dxt</code> como en Claude Desktop, o desde los marketplaces de conectores.</li>
<li><b>Sunsam Mesh</b>: un router que envía cada petición a un modelo local pequeño o a modelos grandes en otras máquinas de tu red.</li>
<li><b>Actualizaciones desde GitHub</b> e interfaz en 8 idiomas.</li>
<li><b>Tu suscripción de Google</b>: Gemini y los demás modelos de tu plan con el CLI oficial de Antigravity, con tus servidores MCP y tu cuota a la vista.</li>
</ul>
<p>Se instala junto a ZCode sin interferir (identidad <code>dev.sunsam.code</code>).</p>`,
      },
      {
        id: "install",
        title: "Instalación",
        html: `<p>Descarga el instalador de la <a href="https://github.com/jhonsu01/SunsamCode/releases/latest">última versión</a> o desde la <a href="./#descargas">sección de descargas</a>.</p>
<table><tr><th>Sistema</th><th>Archivo</th><th>Notas</th></tr>
<tr><td>Windows 10/11 (x64)</td><td><code>Sunsam-Code-&lt;versión&gt;-win-x64.exe</code></td><td>Firmado con un certificado propio. Si aparece SmartScreen: <i>Más información → Ejecutar de todas formas</i>.</td></tr>
<tr><td>macOS 11+ (Apple silicon e Intel)</td><td><code>.dmg</code> o <code>.zip</code></td><td>Tras copiarla a Aplicaciones: <code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></td></tr>
<tr><td>Linux (x64 / arm64)</td><td><code>.AppImage</code>, <code>.deb</code>, <code>.rpm</code>, <code>.pkg.tar.zst</code></td><td>AppImage: <code>chmod +x Sunsam*.AppImage && ./Sunsam*.AppImage</code></td></tr></table>`,
      },
      {
        id: "start",
        title: "Primeros pasos",
        html: `<ol>
<li><b>Abre una carpeta de proyecto</b>: en la pantalla de inicio elige la carpeta donde trabajará el agente.</li>
<li><b>Elige un modelo</b> en el selector bajo el cuadro de texto (configúralo antes en <a href="#providers">Proveedores</a>).</li>
<li><b>Elige el nivel de acceso</b>: el modo determina qué puede hacer el agente sin preguntarte (leer, editar archivos, ejecutar comandos). Empieza con el modo que pide confirmación y amplíalo cuando confíes en el flujo.</li>
<li><b>Escribe la tarea</b>. Usa <code>@</code> para añadir archivos o carpetas como contexto y <code>/</code> para comandos y capacidades.</li>
<li>Revisa los cambios propuestos, acepta o pide ajustes. Cada conversación queda en la barra lateral.</li>
</ol>
<p>La primera vez aparece una breve introducción (tu perfil y preferencias); puedes omitirla.</p>`,
      },
      {
        id: "providers",
        title: "Proveedores y modelos",
        html: `<p>Ve a <b>Ajustes → Ajustes de modelos → Añadir proveedor</b>:</p>
<ul>
<li><b>Compatible con OpenAI</b>: URL base (por ejemplo <code>http://localhost:1234/v1</code> para LM Studio u <code>http://localhost:11434/v1</code> para Ollama), clave de API si hace falta y los modelos que quieras usar.</li>
<li><b>Compatible con Anthropic</b>: para APIs con el formato de mensajes de Anthropic.</li>
<li><b>Z.ai (opcional)</b>: el proveedor oficial con su plan y su consumo.</li>
</ul>
<p>Consejo: con modelos locales prioriza una ventana de contexto amplia; un modelo pequeño con mucho contexto suele rendir mejor que uno grande con poco.</p>`,
      },
      {
        id: "google",
        title: "Proveedor Google (Antigravity)",
        html: `<p>Usa los modelos de tu <b>suscripción de Google</b> (Gemini y los demás que incluya tu plan) dentro de Sunsam, a través del CLI oficial de Antigravity (<code>agy</code>). Sunsam nunca lee ni guarda tus tokens de Google.</p>
<h4>Configurarlo</h4>
<ol><li>Instala el <a href="https://antigravity.google/">CLI de Antigravity</a> (<code>agy</code> 1.5 o posterior).</li>
<li>Ve a <b>Ajustes → Ajustes de modelos → Añadir proveedor → Google (Antigravity)</b>.</li>
<li>Si no has iniciado sesión, pulsa <b>Iniciar sesión con Google</b>: se abre Google en el navegador y pegas el código que te muestra.</li>
<li>La tarjeta de la cuenta muestra tu plan y los modelos que ofrece; pulsa <b>Añadir</b> en cada uno. Aparecen en el selector de modelos del chat con sus niveles de razonamiento.</li></ol>
<h4>Cómo trabaja</h4>
<ul><li>Gemini usa las herramientas de Antigravity (archivos, comandos, búsqueda web, subagentes) y cada herramienta aparece como una tarjeta en el chat.</li>
<li><b>Cada edición o comando te pide permiso en el chat</b>: <i>Permitir una vez</i>, <i>Permitir en esta tarea</i> o <i>Rechazar</i>.</li>
<li><b>Tus servidores MCP</b>: recibe los servidores MCP que tienes activos en <b>Ajustes → Servidores MCP</b>, además de los plugins instalados en Antigravity. Los que Antigravity ya tiene no se duplican, y quedan fuera los del proyecto, las conexiones que solo Sunsam sabe autenticar (OAuth) y el propio puente de Antigravity. Si cambias la lista, el siguiente mensaje abre una sesión nueva de Antigravity con el historial.</li></ul>
<h4>Cuota y consumo</h4>
<p>Con un modelo de Google elegido, el indicador de contexto del chat y la tarjeta de la cuenta muestran cuánto te queda por grupo de modelos (límites semanal y de 5 horas), cuándo se renueva y tus créditos de IA. Se lee en local con <code>agy</code>, sin gastar cuota.</p>
<h4>Orchestrator: dos modelos que colaboran</h4><p>Con Google AI Pro o Ultra, la tarjeta de la cuenta ofrece los modelos <b>Orchestrator</b> (Neon, Carbon y Argon). Un planificador grande explora el proyecto y redacta un plan; un ejecutor más rápido (Gemini 4 Hydrogen por defecto) edita, compila y prueba en el mismo turno, y devuelve el control al planificador si algo falla. No hace falta cambiar de modelo: el plan aparece en el bloque de razonamiento del chat («Plan del orquestador») y después siguen las tarjetas del ejecutor. El ejecutor se elige en Antigravity (<code>/model</code>).</p>`,
      },
      {
        id: "decision",
        title: "Modelos de decisión (Laya)",
        html: `<p><b>Laya</b> es un modelo de decisión: no conversa, lee un texto y responde preguntas de <i>sí/no</i>, de <i>elegir una opción</i> y de <i>puntuar</i> con probabilidades calibradas. Sunsam lo usa a través de la <a href="https://unsloth.ai/docs/models/decision-laya">Decision API de Unsloth Studio</a>, en tu equipo.</p>
<ol><li>En Unsloth Studio: <b>Settings → API → Decision API</b> y activa <b>Serve requests</b> (descarga el modelo la primera vez). La clave está en <b>Access tokens</b>; también puedes activar el acceso sin clave en localhost.</li>
<li>En Sunsam: <b>Ajustes → Ajustes de modelos → Añadir proveedor → Modelos de decisión (Laya · Unsloth)</b>. La URL por defecto es <code>http://localhost:8888</code>.</li>
<li>Elige el modelo (multilingüe, inglés o decisiones tipadas), pulsa <b>Probar conexión</b>, activa <b>Dar al agente la herramienta decide</b> y <b>Guardar</b>.</li></ol>
<p>El agente recibe la herramienta <code>decide</code> (servidor MCP integrado <code>sunsam-decision</code>) con cualquier modelo del chat, Gemini incluido: la usa para clasificar tickets o correos, enrutar tareas, filtrar registros o puntuar urgencia, y actúa sobre las probabilidades en vez de adivinar. La primera petición tarda 10-20 s porque Unsloth carga el modelo; después, menos de un segundo. Todo se queda en tu equipo.</p>`,
      },
      {
        id: "extensions",
        title: "Extensiones MCP",
        html: `<p>Las extensiones dan al agente herramientas nuevas (editar vídeo, fotos, PDF, documentos…) mediante el <a href="https://modelcontextprotocol.io">Model Context Protocol</a>.</p>
<h4>Instalar un paquete .mcpb / .dxt</h4>
<ol><li>Abre <b>Ajustes → Servidores MCP</b>.</li>
<li>Pulsa <b>Instalar extensión (.mcpb / .dxt)</b> o arrastra los archivos a la pantalla.</li>
<li>Si la extensión pide datos, las rutas se <b>detectan automáticamente</b>; con <b>Examinar…</b> eliges otra.</li>
<li>Pulsa <b>Reiniciar ahora</b> para que el agente la cargue.</li></ol>
<p>Volver a subir el mismo paquete lo <b>actualiza</b> conservando tu configuración. Si el equipo no tiene Node.js, se usa el que trae Sunsam Code.</p>
<h4>Marketplaces</h4>
<p>En <b>Ajustes → Servidores MCP → Marketplaces</b> está el <a href="https://github.com/jhonsu01/marketplace-SunsamCode">marketplace de Sunsam</a> con conectores listos (FilmCraft, PhotoCraft, WordCraft, PdfCraft, Audacity…). Pulsa <b>Instalar</b>; cuando hay versión nueva aparece <b>Actualizar</b>. Puedes añadir otros marketplaces con su <code>usuario/repositorio</code> o la URL de su <code>marketplace.json</code>.</p>`,
      },
      {
        id: "mesh",
        title: "Sunsam Mesh",
        html: `<p>Sunsam Mesh es una pasarela local (<code>http://127.0.0.1:4141</code>) que decide, petición a petición, si responde un modelo pequeño en tu equipo o uno grande en otra máquina de tu red.</p>
<pre>pnpm sunsam:mesh:init   # crea ~/.sunsam/mesh.json (añade tus equipos)
pnpm sunsam:mesh        # inicia la pasarela</pre>
<p>En la app añade un proveedor compatible con OpenAI con la URL <code>http://127.0.0.1:4141</code> y elige <code>sunsam-auto</code>, <code>sunsam-local</code> o <code>sunsam-swarm</code>. Detalles en el <a href="https://github.com/jhonsu01/SunsamCode/blob/claude/nice-brown-v1jufb/packages/sunsam-mesh/README.md">README de Sunsam Mesh</a>.</p>
<h4>Panel en Ajustes</h4><p><b>Ajustes de modelos → Añadir proveedor → Sunsam Mesh</b> muestra si la pasarela está en marcha, sus equipos (estado, carga y primer token) y la calibración del router con el umbral sugerido. Desde ahí cambias el umbral, el clasificador (heurística o Laya, con un botón para usar el Laya de Unsloth) y las opciones de feedback. Solo edita esas opciones de <code>~/.sunsam/mesh.json</code>; Mesh las aplica al reiniciarse.</p>`,
      },
      {
        id: "remote",
        title: "Control remoto desde el móvil",
        html: `<p>Sigue y dirige tus tareas desde el navegador del teléfono. La conexión es <b>directa entre tu móvil y tu equipo</b>: la propia app sirve la página móvil y hace de relay, sin pasar por servidores externos.</p>
<ol>
<li>Abre el control remoto en la app y escanea el QR con el teléfono conectado a <b>la misma Wi-Fi</b> que el equipo.</li>
<li>La primera vez, Windows pregunta si Sunsam Code puede usar la red: permítelo en <b>redes privadas</b>.</li>
</ol>
<p><b>Fuera de casa</b>: instala <a href="https://tailscale.com/download">Tailscale</a> en el equipo y en el teléfono con la misma cuenta. Con Tailscale activo, el QR usa la dirección de Tailscale (<code>100.x.y.z</code>) y funciona desde cualquier red. La conexión va cifrada de extremo a extremo entre tus dispositivos; también sirve WireGuard o cualquier VPN que tú controles.</p>
<p>Para elegir la dirección del QR, crea <code>~/.zcode/v2/sunsam-remote-control.json</code>:</p>
<pre>{ "host": "auto", "port": 47831 }</pre>
<p><code>host</code>: <code>"auto"</code> (Tailscale si está activo, si no la red local), <code>"lan"</code>, <code>"tailscale"</code> o un nombre fijo como <code>"mi-pc.tail1234.ts.net"</code>. Si el puerto está ocupado, la app prueba los siguientes.</p>`,
      },
      {
        id: "features",
        title: "Novedades de ZCode 4.0",
        html: `<ul>
<li><b>Herramientas de documentos</b> (Python, LibreOffice, Pandoc, Poppler y qpdf) para que el agente convierta, lea y edite Word, PDF, presentaciones y hojas de cálculo. En Sunsam no se descargan solas: instálalas en <b>Ayuda → Herramientas preinstaladas</b>.</li>
<li><b>Navegador integrado</b> con modo diseño (inspeccionar y editar elementos, tamaños de dispositivo, exportar a PDF o PNG) y vista previa de HTML local.</li>
<li><b>Visores integrados</b> de Word, PDF, PowerPoint y Excel, y un editor de imágenes.</li>
<li><b>Entrada por voz</b>, edición del último mensaje o de los mensajes en cola, y anotaciones sobre texto citado.</li>
<li><b>Tareas en worktrees de Git</b>, grupos de tareas, proyectos e instrucciones personalizadas.</li>
<li><b>Idioma de respuesta del agente</b> independiente del de la interfaz, subagentes siempre en segundo plano y recordatorio de presupuesto de tokens.</li>
<li><b>Conexiones remotas</b> por SSH, WSL y Docker con sincronización de skills, MCP, plugins y ajustes de modelos.</li>
<li><b>Seguridad</b>: los plugins de proyecto hay que aprobarlos antes de que carguen sus hooks, servidores MCP y skills; reinicio desde un diálogo si una ventana se bloquea.</li>
</ul>`,
      },
      {
        id: "settings",
        title: "Idioma, tema y actualizaciones",
        html: `<ul>
<li><b>Idioma</b>: Ajustes → General. Español, English, Português, Français, Русский, 한국어, 日本語 y 简体中文; «Sistema» sigue el idioma del equipo.</li>
<li><b>Tema</b>: Ajustes → Apariencia (claro, oscuro o el del sistema).</li>
<li><b>Actualizaciones</b>: la app comprueba al iniciar y cada hora las <a href="https://github.com/jhonsu01/SunsamCode/releases">versiones de GitHub</a>; también en <b>Ayuda → Buscar actualizaciones</b>. En Windows y con la AppImage de Linux se instalan con un botón; en macOS descarga el <code>.dmg</code> nuevo.</li>
<li><b>Herramientas de documentos</b>: <b>Ayuda → Herramientas preinstaladas</b> instala o quita Python, LibreOffice, Pandoc, Poppler y qpdf. Sunsam no las descarga sin que lo pidas.</li>
</ul>`,
      },
      {
        id: "help",
        title: "Ayuda, problemas y sugerencias",
        html: `<ul>
<li><b>Ayuda → Informar de un problema</b> abre un formulario de issue en GitHub con la versión y el sistema ya rellenados. Añade los pasos para reproducirlo y capturas sin datos privados.</li>
<li><b>Ayuda → Solicitar una función</b> abre el formulario de propuestas.</li>
<li><b>Ayuda → Exportar registros</b> guarda los registros del día para adjuntarlos al issue.</li>
<li>Los problemas de un conector MCP van al repositorio de ese conector.</li>
</ul>`,
      },
      {
        id: "faq",
        title: "Solución de problemas",
        html: `<dl>
<dt>Windows bloquea el instalador</dt><dd>SmartScreen muestra un aviso porque el certificado no es de una autoridad pública: <i>Más información → Ejecutar de todas formas</i>.</dd>
<dt>macOS dice que la app está dañada</dt><dd>Ejecuta <code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code>.</dd>
<dt>Error [1210] con modelos de Z.ai / GLM</dt><dd>Sunsam Code adapta los esquemas de las herramientas automáticamente; si persiste con una extensión concreta, informa del problema indicando cuál.</dd>
<dt>Una extensión no encuentra su programa</dt><dd>Abre sus ajustes en Servidores MCP, pulsa <b>Examinar…</b> y elige la carpeta o el ejecutable; después <b>Reiniciar ahora</b>.</dd>
<dt>El modelo local no responde</dt><dd>Comprueba que el servidor (LM Studio, Ollama…) está en marcha y que la URL base termina en <code>/v1</code>.</dd>
</dl>`,
      },
    ],
  },

  en: {
    title: "Documentation",
    lead: "Everything you need to install, set up and use Sunsam Code, the desktop coding agent that runs on your own models.",
    toc: "On this page",
    back: "← Back to home",
    sections: [
      {
        id: "intro",
        title: "What is Sunsam Code?",
        html: `<p>Sunsam Code is a desktop app (Windows, macOS and Linux) with a coding agent that reads, writes and runs code in your projects. It is an open-source fork of <a href="https://github.com/zai-org/ZCode">ZCode</a> (Apache-2.0) that adds:</p>
<ul>
<li><b>Your own model providers</b>: any OpenAI- or Anthropic-compatible API (LM Studio, Ollama, vLLM, OpenRouter…), with the official Z.ai provider as an option.</li>
<li><b>One-click MCP extensions</b>: install <code>.mcpb</code> / <code>.dxt</code> packages as in Claude Desktop, or from connector marketplaces.</li>
<li><b>Sunsam Mesh</b>: a router that sends each request to a small local model or to larger models on other machines in your network.</li>
<li><b>Updates from GitHub</b> and an interface in 8 languages.</li>
<li><b>Your Google subscription</b>: Gemini and the other models of your plan through the official Antigravity CLI, with your MCP servers and your quota in view.</li>
</ul>
<p>It installs side by side with ZCode (identity <code>dev.sunsam.code</code>).</p>`,
      },
      {
        id: "install",
        title: "Installation",
        html: `<p>Download the installer from the <a href="https://github.com/jhonsu01/SunsamCode/releases/latest">latest release</a> or the <a href="./#descargas">downloads section</a>.</p>
<table><tr><th>System</th><th>File</th><th>Notes</th></tr>
<tr><td>Windows 10/11 (x64)</td><td><code>Sunsam-Code-&lt;version&gt;-win-x64.exe</code></td><td>Signed with the author's own certificate. If SmartScreen appears: <i>More info → Run anyway</i>.</td></tr>
<tr><td>macOS 11+ (Apple silicon and Intel)</td><td><code>.dmg</code> or <code>.zip</code></td><td>After copying it to Applications: <code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></td></tr>
<tr><td>Linux (x64 / arm64)</td><td><code>.AppImage</code>, <code>.deb</code>, <code>.rpm</code>, <code>.pkg.tar.zst</code></td><td>AppImage: <code>chmod +x Sunsam*.AppImage && ./Sunsam*.AppImage</code></td></tr></table>`,
      },
      {
        id: "start",
        title: "Getting started",
        html: `<ol>
<li><b>Open a project folder</b>: on the home screen pick the folder the agent will work in.</li>
<li><b>Pick a model</b> in the selector under the text box (set it up first in <a href="#providers">Providers</a>).</li>
<li><b>Choose the access level</b>: the mode decides what the agent may do without asking (read, edit files, run commands). Start with the mode that asks for confirmation and widen it once you trust the flow.</li>
<li><b>Type the task</b>. Use <code>@</code> to add files or folders as context and <code>/</code> for commands and capabilities.</li>
<li>Review the proposed changes, accept them or ask for adjustments. Every conversation stays in the sidebar.</li>
</ol>
<p>The first time, a short introduction appears (your profile and preferences); you can skip it.</p>`,
      },
      {
        id: "providers",
        title: "Providers and models",
        html: `<p>Go to <b>Settings → Model settings → Add provider</b>:</p>
<ul>
<li><b>OpenAI-compatible</b>: base URL (for example <code>http://localhost:1234/v1</code> for LM Studio or <code>http://localhost:11434/v1</code> for Ollama), an API key if needed and the models you want.</li>
<li><b>Anthropic-compatible</b>: for APIs that use Anthropic's messages format.</li>
<li><b>Z.ai (optional)</b>: the official provider with its plan and usage.</li>
</ul>
<p>Tip: with local models prefer a large context window; a small model with a long context often does better than a big one with a short context.</p>`,
      },
      {
        id: "google",
        title: "Google (Antigravity) provider",
        html: `<p>Use the models of your <b>Google subscription</b> (Gemini and the others your plan includes) right inside Sunsam, through the official Antigravity CLI (<code>agy</code>). Sunsam never reads or stores your Google tokens.</p>
<h4>Set it up</h4>
<ol><li>Install the <a href="https://antigravity.google/">Antigravity CLI</a> (<code>agy</code> 1.5 or newer).</li>
<li>Go to <b>Settings → Model settings → Add provider → Google (Antigravity)</b>.</li>
<li>If you are not signed in, click <b>Sign in with Google</b>: Google opens in the browser and you paste the code it shows.</li>
<li>The account card shows your plan and the models it offers; click <b>Add</b> on each one. They appear in the chat model picker with their reasoning levels.</li></ol>
<h4>How it works</h4>
<ul><li>Gemini uses Antigravity's tools (files, commands, web search, subagents) and each tool appears as a card in the chat.</li>
<li><b>Every edit or command asks for your permission in the chat</b>: <i>Allow once</i>, <i>Allow for this task</i> or <i>Reject</i>.</li>
<li><b>Your MCP servers</b>: it gets the MCP servers you have enabled in <b>Settings → MCP Servers</b>, in addition to the plugins installed in Antigravity. Servers Antigravity already has are not duplicated; project servers, connections only Sunsam can authenticate (OAuth) and the Antigravity bridge itself are left out. If you change the list, the next message opens a new Antigravity session with the history.</li></ul>
<h4>Quota and usage</h4>
<p>With a Google model selected, the chat's context indicator and the account card show how much is left per model group (weekly and 5-hour limits), when it renews and your AI credits. It is read locally with <code>agy</code>, without using quota.</p>
<h4>Orchestrator: two models working together</h4><p>With Google AI Pro or Ultra, the account card offers the <b>Orchestrator</b> models (Neon, Carbon and Argon). A large planner explores the project and writes a plan; a faster executor (Gemini 4 Hydrogen by default) edits, builds and tests in the same turn, and hands control back to the planner if something fails. You don't switch models: the plan shows in the chat's reasoning block ("Orchestrator plan") followed by the executor's tool cards. Choose the executor in Antigravity (<code>/model</code>).</p>`,
      },
      {
        id: "decision",
        title: "Decision models (Laya)",
        html: `<p><b>Laya</b> is a decision model: it does not chat, it reads a text and answers <i>yes/no</i>, <i>choice</i> and <i>score</i> questions with calibrated probabilities. Sunsam uses it through the <a href="https://unsloth.ai/docs/models/decision-laya">Decision API of Unsloth Studio</a>, on your computer.</p>
<ol><li>In Unsloth Studio: <b>Settings → API → Decision API</b> and turn on <b>Serve requests</b> (it downloads the model the first time). The key is under <b>Access tokens</b>; you can also turn on keyless access on localhost.</li>
<li>In Sunsam: <b>Settings → Model settings → Add provider → Decision models (Laya · Unsloth)</b>. The default URL is <code>http://localhost:8888</code>.</li>
<li>Pick the model (multilingual, English or typed decisions), click <b>Test connection</b>, turn on <b>Give the agent the decide tool</b> and <b>Save</b>.</li></ol>
<p>The agent gets the <code>decide</code> tool (built-in MCP server <code>sunsam-decision</code>) with any chat model, Gemini included: it uses it to classify tickets or emails, route tasks, filter logs or score urgency, acting on probabilities instead of guessing. The first request takes 10-20 s while Unsloth loads the model; after that, under a second. Everything stays on your computer.</p>`,
      },
      {
        id: "extensions",
        title: "MCP extensions",
        html: `<p>Extensions give the agent new tools (video, photo, PDF and document editing…) through the <a href="https://modelcontextprotocol.io">Model Context Protocol</a>.</p>
<h4>Install a .mcpb / .dxt package</h4>
<ol><li>Open <b>Settings → MCP Servers</b>.</li>
<li>Click <b>Install extension (.mcpb / .dxt)</b> or drag the files onto the screen.</li>
<li>If the extension asks for settings, paths are <b>detected automatically</b>; <b>Browse…</b> picks another one.</li>
<li>Click <b>Restart now</b> so the agent loads it.</li></ol>
<p>Uploading the same package again <b>updates</b> it and keeps your settings. Without Node.js on the computer, the one bundled with Sunsam Code is used.</p>
<h4>Marketplaces</h4>
<p><b>Settings → MCP Servers → Marketplaces</b> includes the <a href="https://github.com/jhonsu01/marketplace-SunsamCode">Sunsam marketplace</a> with ready-made connectors (FilmCraft, PhotoCraft, WordCraft, PdfCraft, Audacity…). Click <b>Install</b>; when a new version is out, <b>Update</b> appears. Add other marketplaces by <code>user/repository</code> or the URL of their <code>marketplace.json</code>.</p>`,
      },
      {
        id: "mesh",
        title: "Sunsam Mesh",
        html: `<p>Sunsam Mesh is a local gateway (<code>http://127.0.0.1:4141</code>) that decides, request by request, whether a small model on your computer or a large one on another machine in your network answers.</p>
<pre>pnpm sunsam:mesh:init   # creates ~/.sunsam/mesh.json (add your machines)
pnpm sunsam:mesh        # starts the gateway</pre>
<p>In the app add an OpenAI-compatible provider with the URL <code>http://127.0.0.1:4141</code> and pick <code>sunsam-auto</code>, <code>sunsam-local</code> or <code>sunsam-swarm</code>. Details in the <a href="https://github.com/jhonsu01/SunsamCode/blob/claude/nice-brown-v1jufb/packages/sunsam-mesh/README.md">Sunsam Mesh README</a>.</p>
<h4>Panel in Settings</h4><p><b>Model settings → Add provider → Sunsam Mesh</b> shows whether the gateway is running, its machines (status, load and first token) and the router calibration with the suggested threshold. From there you change the threshold, the classifier (heuristic or Laya, with a button to use Unsloth's Laya) and the feedback options. It only edits those options in <code>~/.sunsam/mesh.json</code>; Mesh applies them when it restarts.</p>`,
      },
      {
        id: "remote",
        title: "Remote control from your phone",
        html: `<p>Follow and steer your tasks from your phone's browser. The connection goes <b>straight between your phone and your computer</b>: the app itself serves the mobile page and acts as the relay, with no external servers in between.</p>
<ol>
<li>Open remote control in the app and scan the QR code with your phone on <b>the same Wi-Fi</b> as the computer.</li>
<li>The first time, Windows asks whether Sunsam Code may use the network: allow it on <b>private networks</b>.</li>
</ol>
<p><b>Away from home</b>: install <a href="https://tailscale.com/download">Tailscale</a> on the computer and the phone with the same account. With Tailscale on, the QR code uses the Tailscale address (<code>100.x.y.z</code>) and works from any network. Traffic is end-to-end encrypted between your devices; WireGuard or any VPN you control works too.</p>
<p>To choose the QR address, create <code>~/.zcode/v2/sunsam-remote-control.json</code>:</p>
<pre>{ "host": "auto", "port": 47831 }</pre>
<p><code>host</code>: <code>"auto"</code> (Tailscale when it is on, otherwise the local network), <code>"lan"</code>, <code>"tailscale"</code> or a fixed name such as <code>"my-pc.tail1234.ts.net"</code>. If the port is taken, the app tries the next ones.</p>`,
      },
      {
        id: "features",
        title: "What's new in ZCode 4.0",
        html: `<ul>
<li><b>Document tools</b> (Python, LibreOffice, Pandoc, Poppler and qpdf) so the agent can convert, read and edit Word, PDF, presentations and spreadsheets. In Sunsam they are not downloaded automatically: install them from <b>Help → Preinstalled tools</b>.</li>
<li><b>Built-in browser</b> with design mode (inspect and edit elements, device sizes, export to PDF or PNG) and local HTML preview.</li>
<li><b>Built-in viewers</b> for Word, PDF, PowerPoint and Excel, plus an image editor.</li>
<li><b>Voice input</b>, editing your last or queued message, and annotations on quoted text.</li>
<li><b>Tasks in Git worktrees</b>, task groups, projects and custom instructions.</li>
<li><b>Agent reply language</b> independent of the interface, subagents always in the background and a token budget reminder.</li>
<li><b>Remote connections</b> over SSH, WSL and Docker, with sync of skills, MCP, plugins and model settings.</li>
<li><b>Safety</b>: project plugins must be trusted before their hooks, MCP servers and skills load; restart from a dialog if a window crashes.</li>
</ul>`,
      },
      {
        id: "settings",
        title: "Language, theme and updates",
        html: `<ul>
<li><b>Language</b>: Settings → General. English, Español, Português, Français, Русский, 한국어, 日本語 and 简体中文; "System" follows the computer.</li>
<li><b>Theme</b>: Settings → Appearance (light, dark or system).</li>
<li><b>Updates</b>: the app checks the <a href="https://github.com/jhonsu01/SunsamCode/releases">GitHub releases</a> on launch and every hour, or via <b>Help → Check for updates</b>. On Windows and with the Linux AppImage they install with one click; on macOS download the new <code>.dmg</code>.</li>
<li><b>Document tools</b>: <b>Help → Preinstalled tools</b> installs or removes Python, LibreOffice, Pandoc, Poppler and qpdf. Sunsam never downloads them unless you ask.</li>
</ul>`,
      },
      {
        id: "help",
        title: "Help, issues and ideas",
        html: `<ul>
<li><b>Help → Report an issue</b> opens a GitHub issue form with the version and system already filled in. Add the steps to reproduce it and screenshots without private data.</li>
<li><b>Help → Request a feature</b> opens the proposal form.</li>
<li><b>Help → Export logs</b> saves today's logs to attach to the issue.</li>
<li>Problems with an MCP connector go to that connector's repository.</li>
</ul>`,
      },
      {
        id: "faq",
        title: "Troubleshooting",
        html: `<dl>
<dt>Windows blocks the installer</dt><dd>SmartScreen warns because the certificate is not from a public authority: <i>More info → Run anyway</i>.</dd>
<dt>macOS says the app is damaged</dt><dd>Run <code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code>.</dd>
<dt>Error [1210] with Z.ai / GLM models</dt><dd>Sunsam Code adapts tool schemas automatically; if it persists with a specific extension, report it and name the extension.</dd>
<dt>An extension cannot find its program</dt><dd>Open its settings in MCP Servers, click <b>Browse…</b> and pick the folder or executable, then <b>Restart now</b>.</dd>
<dt>The local model does not answer</dt><dd>Check that the server (LM Studio, Ollama…) is running and that the base URL ends in <code>/v1</code>.</dd>
</dl>`,
      },
    ],
  },
};
