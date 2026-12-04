/* oxlint-disable eslint(max-lines) -- contenido de la documentación en 7 idiomas (pt, fr, de, it, zh, ja, ko), no lógica. */
// Traducciones de la documentación (docs/documentation.html). Los nombres de menús citan los
// textos reales de la app en ese idioma; en alemán, italiano y japonés la app se muestra en
// inglés, así que los menús aparecen en inglés.
Object.assign(window.SUNSAM_DOCS, {
  pt: {
    title: "Documentação",
    lead: "Tudo o que você precisa para instalar, configurar e usar o Sunsam Code, o agente de programação de desktop com seus próprios modelos.",
    toc: "Nesta página",
    back: "← Voltar ao início",
    sections: [
      {
        id: "intro",
        title: "O que é o Sunsam Code?",
        html: `<p>O Sunsam Code é um app de desktop (Windows, macOS e Linux) com um agente de programação que lê, escreve e executa código nos seus projetos. É um fork de código aberto do <a href="https://github.com/zai-org/ZCode">ZCode</a> (Apache-2.0) que adiciona:</p>
<ul>
<li><b>Seus próprios provedores de modelos</b>: qualquer API compatível com OpenAI ou Anthropic (LM Studio, Ollama, vLLM, OpenRouter…), com o provedor oficial da Z.ai como opção.</li>
<li><b>Extensões MCP com um clique</b>: instale pacotes <code>.mcpb</code> / <code>.dxt</code> como no Claude Desktop, ou pelos marketplaces de conectores.</li>
<li><b>Sunsam Mesh</b>: um roteador que envia cada pedido a um modelo local pequeno ou a modelos grandes em outras máquinas da sua rede.</li>
<li><b>Atualizações pelo GitHub</b> e interface em 8 idiomas.</li>
<li><b>Sua assinatura do Google</b>: Gemini e os demais modelos do seu plano pelo CLI oficial do Antigravity, com seus servidores MCP e sua cota à vista.</li>
</ul>
<p>Instala-se ao lado do ZCode sem interferir (identidade <code>dev.sunsam.code</code>).</p>`,
      },
      {
        id: "install",
        title: "Instalação",
        html: `<p>Baixe o instalador da <a href="https://github.com/jhonsu01/SunsamCode/releases/latest">versão mais recente</a> ou na <a href="./#descargas">seção de downloads</a>.</p>
<table><tr><th>Sistema</th><th>Arquivo</th><th>Observações</th></tr>
<tr><td>Windows 10/11 (x64)</td><td><code>Sunsam-Code-&lt;versão&gt;-win-x64.exe</code></td><td>Assinado com um certificado próprio. Se aparecer o SmartScreen: <i>Mais informações → Executar assim mesmo</i>.</td></tr>
<tr><td>macOS 11+ (Apple silicon e Intel)</td><td><code>.dmg</code> ou <code>.zip</code></td><td>Depois de copiar para Aplicativos: <code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></td></tr>
<tr><td>Linux (x64 / arm64)</td><td><code>.AppImage</code>, <code>.deb</code>, <code>.rpm</code>, <code>.pkg.tar.zst</code></td><td>AppImage: <code>chmod +x Sunsam*.AppImage && ./Sunsam*.AppImage</code></td></tr></table>`,
      },
      {
        id: "start",
        title: "Primeiros passos",
        html: `<ol>
<li><b>Abra uma pasta de projeto</b>: na tela inicial escolha a pasta onde o agente vai trabalhar.</li>
<li><b>Escolha um modelo</b> no seletor abaixo da caixa de texto (configure-o antes em <a href="#providers">Provedores</a>).</li>
<li><b>Escolha o nível de acesso</b>: o modo define o que o agente pode fazer sem perguntar (ler, editar arquivos, executar comandos). Comece pelo modo que pede confirmação.</li>
<li><b>Escreva a tarefa</b>. Use <code>@</code> para adicionar arquivos ou pastas como contexto e <code>/</code> para comandos e recursos.</li>
<li>Revise as mudanças propostas, aceite ou peça ajustes. Cada conversa fica na barra lateral.</li>
</ol>`,
      },
      {
        id: "providers",
        title: "Provedores e modelos",
        html: `<p>Vá em <b>Configurações → Configurações de modelo → Adicionar provedor</b>:</p>
<ul>
<li><b>Compatível com OpenAI</b>: URL base (por exemplo <code>http://localhost:1234/v1</code> para LM Studio ou <code>http://localhost:11434/v1</code> para Ollama), chave de API se necessário e os modelos desejados.</li>
<li><b>Compatível com Anthropic</b>: para APIs no formato de mensagens da Anthropic.</li>
<li><b>Z.ai (opcional)</b>: o provedor oficial com seu plano e consumo.</li>
</ul>
<p>Dica: com modelos locais prefira uma janela de contexto grande.</p>`,
      },
      {
        id: "google",
        title: "Provedor Google (Antigravity)",
        html: `<p>Use os modelos da sua <b>assinatura do Google</b> (Gemini e os demais incluídos no seu plano) dentro do Sunsam, pelo CLI oficial do Antigravity (<code>agy</code>). O Sunsam nunca lê nem guarda seus tokens do Google.</p>
<h4>Configurar</h4>
<ol><li>Instale o <a href="https://antigravity.google/">CLI do Antigravity</a> (<code>agy</code> 1.5 ou mais recente).</li>
<li>Vá em <b>Configurações → Configurações de modelo → Adicionar provedor → Google (Antigravity)</b>.</li>
<li>Se ainda não entrou, clique em <b>Entrar com o Google</b>: o Google abre no navegador e você cola o código exibido.</li>
<li>O cartão da conta mostra seu plano e os modelos oferecidos; clique em <b>Adicionar</b> em cada um. Eles aparecem no seletor de modelos do chat com seus níveis de raciocínio.</li></ol>
<h4>Como funciona</h4>
<ul><li>O Gemini usa as ferramentas do Antigravity (arquivos, comandos, busca na web, subagentes) e cada ferramenta aparece como um cartão no chat.</li>
<li><b>Cada edição ou comando pede sua permissão no chat</b>: <i>Allow once</i>, <i>Allow for this task</i> ou <i>Reject</i>.</li>
<li><b>Seus servidores MCP</b>: recebe os servidores MCP ativos em <b>Configurações → Servidores MCP</b>, além dos plugins instalados no Antigravity. Os que o Antigravity já tem não são duplicados; ficam de fora os do projeto, as conexões que só o Sunsam sabe autenticar (OAuth) e a própria ponte do Antigravity. Se você mudar a lista, a próxima mensagem abre uma nova sessão do Antigravity com o histórico.</li></ul>
<h4>Cota e consumo</h4>
<p>Com um modelo do Google selecionado, o indicador de contexto do chat e o cartão da conta mostram quanto resta por grupo de modelos (limites semanal e de 5 horas), quando renova e seus créditos de IA. É lido localmente com o <code>agy</code>, sem gastar cota.</p>
<h4>Orchestrator: dois modelos que colaboram</h4><p>Com Google AI Pro ou Ultra, o cartão da conta oferece os modelos <b>Orchestrator</b> (Neon, Carbon e Argon). Um planejador grande explora o projeto e escreve um plano; um executor mais rápido (Gemini 4 Hydrogen por padrão) edita, compila e testa no mesmo turno, e devolve o controle ao planejador se algo falhar. Não é preciso trocar de modelo: o plano aparece no bloco de raciocínio do chat e depois vêm os cartões do executor. O executor é escolhido no Antigravity (<code>/model</code>).</p>`,
      },
      {
        id: "decision",
        title: "Modelos de decisão (Laya)",
        html: `<p>O <b>Laya</b> é um modelo de decisão: não conversa, lê um texto e responde perguntas de <i>sim/não</i>, de <i>escolha</i> e de <i>pontuação</i> com probabilidades calibradas. O Sunsam o usa pela <a href="https://unsloth.ai/docs/models/decision-laya">Decision API do Unsloth Studio</a>, no seu computador.</p>
<ol><li>No Unsloth Studio: <b>Settings → API → Decision API</b> e ative <b>Serve requests</b> (o modelo é baixado na primeira vez). A chave fica em <b>Access tokens</b>; você também pode ativar o acesso sem chave no localhost.</li>
<li>No Sunsam: <b>Configurações → Configurações de modelo → Adicionar provedor → Modelos de decisão (Laya · Unsloth)</b>. A URL padrão é <code>http://localhost:8888</code>.</li>
<li>Escolha o modelo (multilíngue, inglês ou decisões tipadas), clique em <b>Testar conexão</b>, ative <b>Dar ao agente a ferramenta decide</b> e <b>Salvar</b>.</li></ol>
<p>O agente recebe a ferramenta <code>decide</code> (servidor MCP integrado <code>sunsam-decision</code>) com qualquer modelo do chat, incluindo o Gemini: ele a usa para classificar tickets ou e-mails, rotear tarefas, filtrar logs ou pontuar urgência, agindo sobre probabilidades em vez de adivinhar. O primeiro pedido leva 10-20 s porque o Unsloth carrega o modelo; depois, menos de um segundo. Tudo fica no seu computador.</p>`,
      },
      {
        id: "extensions",
        title: "Extensões MCP",
        html: `<p>As extensões dão ao agente novas ferramentas (vídeo, fotos, PDF, documentos…) pelo <a href="https://modelcontextprotocol.io">Model Context Protocol</a>.</p>
<h4>Instalar um pacote .mcpb / .dxt</h4>
<ol><li>Abra <b>Configurações → Servidores MCP</b>.</li>
<li>Clique em <b>Instalar extensão (.mcpb / .dxt)</b> ou arraste os arquivos para a tela.</li>
<li>Se a extensão pedir dados, os caminhos são <b>detectados automaticamente</b>; <b>Procurar…</b> escolhe outro.</li>
<li>Clique em <b>Reiniciar agora</b> para o agente carregá-la.</li></ol>
<p>Enviar o mesmo pacote de novo o <b>atualiza</b> mantendo suas configurações.</p>
<h4>Marketplaces</h4>
<p>Em <b>Configurações → Servidores MCP → Marketplaces</b> está o <a href="https://github.com/jhonsu01/marketplace-SunsamCode">marketplace do Sunsam</a> com conectores prontos. Clique em <b>Instalar</b>; quando há versão nova aparece <b>Atualizar</b>.</p>`,
      },
      {
        id: "mesh",
        title: "Sunsam Mesh",
        html: `<p>O Sunsam Mesh é um gateway local (<code>http://127.0.0.1:4141</code>) que decide, pedido a pedido, se responde um modelo pequeno no seu computador ou um grande em outra máquina da rede.</p>
<pre>pnpm sunsam:mesh:init   # cria ~/.sunsam/mesh.json
pnpm sunsam:mesh        # inicia o gateway</pre>
<p>No app adicione um provedor compatível com OpenAI com a URL <code>http://127.0.0.1:4141</code> e escolha <code>sunsam-auto</code>, <code>sunsam-local</code> ou <code>sunsam-swarm</code>.</p>
<h4>Painel nas Configurações</h4><p><b>Configurações de modelo → Adicionar provedor → Sunsam Mesh</b> mostra se o gateway está em execução, suas máquinas (estado, carga e primeiro token) e a calibração do roteador com o limite sugerido. Ali você muda o limite, o classificador (heurística ou Laya, com um botão para usar o Laya do Unsloth) e as opções de feedback. Só edita essas opções de <code>~/.sunsam/mesh.json</code>; o Mesh as aplica ao reiniciar.</p>`,
      },
      {
        id: "remote",
        title: "Controle remoto pelo celular",
        html: `<p>Acompanhe e dirija suas tarefas pelo navegador do celular. A conexão é <b>direta entre o seu celular e o seu computador</b>: o próprio app serve a página móvel e faz o papel de relay, sem passar por servidores externos.</p>
<ol>
<li>Abra o controle remoto no app e escaneie o QR com o celular conectado <b>à mesma Wi-Fi</b> que o computador.</li>
<li>Na primeira vez, o Windows pergunta se o Sunsam Code pode usar a rede: permita em <b>redes privadas</b>.</li>
</ol>
<p><b>Fora de casa</b>: instale o <a href="https://tailscale.com/download">Tailscale</a> no computador e no celular com a mesma conta. Com o Tailscale ativo, o QR usa o endereço do Tailscale (<code>100.x.y.z</code>) e funciona de qualquer rede. A conexão é criptografada de ponta a ponta entre seus dispositivos; WireGuard ou qualquer VPN que você controle também serve.</p>
<p>Para escolher o endereço do QR, crie <code>~/.zcode/v2/sunsam-remote-control.json</code>:</p>
<pre>{ "host": "auto", "port": 47831 }</pre>
<p><code>host</code>: <code>"auto"</code> (Tailscale se estiver ativo, senão a rede local), <code>"lan"</code>, <code>"tailscale"</code> ou um nome fixo como <code>"meu-pc.tail1234.ts.net"</code>. Se a porta estiver ocupada, o app tenta as seguintes.</p>`,
      },
      {
        id: "features",
        title: "Novidades do ZCode 4.0",
        html: `<ul>
<li><b>Ferramentas de documentos</b> (Python, LibreOffice, Pandoc, Poppler e qpdf) para o agente converter, ler e editar Word, PDF, apresentações e planilhas. No Sunsam elas não são baixadas sozinhas: instale-as em <b>Ajuda → Ferramentas pré-instaladas</b>.</li>
<li><b>Navegador integrado</b> com modo design (inspecionar e editar elementos, tamanhos de dispositivo, exportar para PDF ou PNG) e pré-visualização de HTML local.</li>
<li><b>Visualizadores integrados</b> de Word, PDF, PowerPoint e Excel, e um editor de imagens.</li>
<li><b>Entrada por voz</b>, edição da última mensagem ou das mensagens na fila e anotações em texto citado.</li>
<li><b>Tarefas em worktrees do Git</b>, grupos de tarefas, projetos e instruções personalizadas.</li>
<li><b>Idioma de resposta do agente</b> independente da interface, subagentes sempre em segundo plano e lembrete de orçamento de tokens.</li>
<li><b>Conexões remotas</b> por SSH, WSL e Docker com sincronização de skills, MCP, plugins e configurações de modelo.</li>
<li><b>Segurança</b>: plugins de projeto precisam ser aprovados antes de carregar hooks, servidores MCP e skills; reinício por um diálogo se uma janela travar.</li>
</ul>`,
      },
      {
        id: "settings",
        title: "Idioma, tema e atualizações",
        html: `<ul><li><b>Idioma</b>: Configurações → Geral.</li>
<li><b>Tema</b>: Configurações → Aparência.</li>
<li><b>Atualizações</b>: o app verifica as <a href="https://github.com/jhonsu01/SunsamCode/releases">versões do GitHub</a> ao iniciar e a cada hora, ou em <b>Ajuda → Verificar atualizações</b>.</li>
<li><b>Ferramentas de documentos</b>: <b>Ajuda → Ferramentas pré-instaladas</b> instala ou remove Python, LibreOffice, Pandoc, Poppler e qpdf. O Sunsam não as baixa sem você pedir.</li>
</ul>`,
      },
      {
        id: "help",
        title: "Ajuda, problemas e ideias",
        html: `<ul><li><b>Ajuda → Relatar um problema</b> abre um formulário de issue no GitHub com a versão e o sistema já preenchidos.</li>
<li><b>Ajuda → Solicitar um recurso</b> abre o formulário de propostas.</li>
<li><b>Ajuda → Exportar logs</b> salva os logs do dia para anexar ao issue.</li></ul>`,
      },
      {
        id: "faq",
        title: "Solução de problemas",
        html: `<dl><dt>O Windows bloqueia o instalador</dt><dd><i>Mais informações → Executar assim mesmo</i>.</dd>
<dt>O macOS diz que o app está danificado</dt><dd><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></dd>
<dt>Erro [1210] com modelos Z.ai / GLM</dt><dd>Os esquemas das ferramentas são adaptados automaticamente; se persistir, relate o problema indicando a extensão.</dd>
<dt>O modelo local não responde</dt><dd>Verifique se o servidor está rodando e se a URL base termina em <code>/v1</code>.</dd></dl>`,
      },
    ],
  },

  fr: {
    title: "Documentation",
    lead: "Tout ce qu'il faut pour installer, configurer et utiliser Sunsam Code, l'agent de programmation de bureau qui fonctionne avec vos propres modèles.",
    toc: "Sur cette page",
    back: "← Retour à l'accueil",
    sections: [
      {
        id: "intro",
        title: "Qu'est-ce que Sunsam Code ?",
        html: `<p>Sunsam Code est une application de bureau (Windows, macOS et Linux) avec un agent de programmation qui lit, écrit et exécute du code dans vos projets. C'est un fork open source de <a href="https://github.com/zai-org/ZCode">ZCode</a> (Apache-2.0) qui ajoute :</p>
<ul>
<li><b>Vos propres fournisseurs de modèles</b> : toute API compatible OpenAI ou Anthropic (LM Studio, Ollama, vLLM, OpenRouter…), le fournisseur officiel Z.ai restant optionnel.</li>
<li><b>Des extensions MCP en un clic</b> : paquets <code>.mcpb</code> / <code>.dxt</code> comme dans Claude Desktop, ou depuis les marketplaces de connecteurs.</li>
<li><b>Sunsam Mesh</b> : un routeur qui envoie chaque requête à un petit modèle local ou à de grands modèles sur d'autres machines de votre réseau.</li>
<li><b>Mises à jour depuis GitHub</b> et une interface en 8 langues.</li>
<li><b>Votre abonnement Google</b> : Gemini et les autres modèles de votre forfait via le CLI officiel d'Antigravity, avec vos serveurs MCP et votre quota en vue.</li>
</ul>
<p>Il s'installe à côté de ZCode sans le gêner (identité <code>dev.sunsam.code</code>).</p>`,
      },
      {
        id: "install",
        title: "Installation",
        html: `<p>Téléchargez l'installateur depuis la <a href="https://github.com/jhonsu01/SunsamCode/releases/latest">dernière version</a> ou la <a href="./#descargas">section Téléchargements</a>.</p>
<table><tr><th>Système</th><th>Fichier</th><th>Remarques</th></tr>
<tr><td>Windows 10/11 (x64)</td><td><code>Sunsam-Code-&lt;version&gt;-win-x64.exe</code></td><td>Signé avec un certificat de l'auteur. Si SmartScreen apparaît : <i>Informations complémentaires → Exécuter quand même</i>.</td></tr>
<tr><td>macOS 11+ (Apple silicon et Intel)</td><td><code>.dmg</code> ou <code>.zip</code></td><td>Après la copie dans Applications : <code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></td></tr>
<tr><td>Linux (x64 / arm64)</td><td><code>.AppImage</code>, <code>.deb</code>, <code>.rpm</code>, <code>.pkg.tar.zst</code></td><td>AppImage : <code>chmod +x Sunsam*.AppImage && ./Sunsam*.AppImage</code></td></tr></table>`,
      },
      {
        id: "start",
        title: "Premiers pas",
        html: `<ol>
<li><b>Ouvrez un dossier de projet</b> depuis l'écran d'accueil.</li>
<li><b>Choisissez un modèle</b> sous la zone de texte (configurez-le d'abord dans <a href="#providers">Fournisseurs</a>).</li>
<li><b>Choisissez le niveau d'accès</b> : le mode détermine ce que l'agent peut faire sans demander (lire, modifier des fichiers, exécuter des commandes). Commencez par le mode qui demande confirmation.</li>
<li><b>Décrivez la tâche</b>. <code>@</code> ajoute des fichiers ou des dossiers comme contexte, <code>/</code> ouvre les commandes et capacités.</li>
<li>Relisez les modifications proposées, acceptez-les ou demandez des ajustements.</li>
</ol>`,
      },
      {
        id: "providers",
        title: "Fournisseurs et modèles",
        html: `<p>Allez dans <b>Paramètres → Paramètres des modèles → Ajouter un fournisseur</b> :</p>
<ul>
<li><b>Compatible OpenAI</b> : URL de base (par exemple <code>http://localhost:1234/v1</code> pour LM Studio ou <code>http://localhost:11434/v1</code> pour Ollama), clé d'API si nécessaire et modèles voulus.</li>
<li><b>Compatible Anthropic</b> : pour les API au format de messages d'Anthropic.</li>
<li><b>Z.ai (optionnel)</b> : le fournisseur officiel avec son forfait et sa consommation.</li>
</ul>`,
      },
      {
        id: "google",
        title: "Fournisseur Google (Antigravity)",
        html: `<p>Utilisez les modèles de votre <b>abonnement Google</b> (Gemini et les autres inclus dans votre forfait) directement dans Sunsam, via le CLI officiel d'Antigravity (<code>agy</code>). Sunsam ne lit ni ne stocke jamais vos jetons Google.</p>
<h4>Configuration</h4>
<ol><li>Installez le <a href="https://antigravity.google/">CLI d'Antigravity</a> (<code>agy</code> 1.5 ou plus récent).</li>
<li>Allez dans <b>Paramètres → Paramètres des modèles → Ajouter un fournisseur → Google (Antigravity)</b>.</li>
<li>Si vous n'êtes pas connecté, cliquez sur <b>Se connecter avec Google</b> : Google s'ouvre dans le navigateur et vous collez le code affiché.</li>
<li>La carte du compte affiche votre forfait et les modèles proposés ; cliquez sur <b>Ajouter</b> pour chacun. Ils apparaissent dans le sélecteur de modèles du chat avec leurs niveaux de raisonnement.</li></ol>
<h4>Fonctionnement</h4>
<ul><li>Gemini utilise les outils d'Antigravity (fichiers, commandes, recherche web, sous-agents) et chaque outil apparaît comme une carte dans le chat.</li>
<li><b>Chaque modification ou commande demande votre autorisation dans le chat</b> : <i>Allow once</i>, <i>Allow for this task</i> ou <i>Reject</i>.</li>
<li><b>Vos serveurs MCP</b> : il reçoit les serveurs MCP activés dans <b>Paramètres → Serveurs MCP</b>, en plus des plugins installés dans Antigravity. Ceux qu'Antigravity possède déjà ne sont pas dupliqués ; les serveurs du projet, les connexions que seul Sunsam sait authentifier (OAuth) et le pont Antigravity lui-même sont exclus. Si vous modifiez la liste, le message suivant ouvre une nouvelle session Antigravity avec l'historique.</li></ul>
<h4>Quota et consommation</h4>
<p>Avec un modèle Google sélectionné, l'indicateur de contexte du chat et la carte du compte indiquent ce qu'il reste par groupe de modèles (limites hebdomadaire et de 5 heures), la date de renouvellement et vos crédits IA. La lecture se fait en local avec <code>agy</code>, sans consommer de quota.</p>
<h4>Orchestrator : deux modèles qui collaborent</h4><p>Avec Google AI Pro ou Ultra, la carte du compte propose les modèles <b>Orchestrator</b> (Neon, Carbon et Argon). Un grand planificateur explore le projet et rédige un plan ; un exécuteur plus rapide (Gemini 4 Hydrogen par défaut) modifie, compile et teste dans le même tour, et rend la main au planificateur en cas d'échec. Inutile de changer de modèle : le plan s'affiche dans le bloc de raisonnement du chat, suivi des cartes de l'exécuteur. L'exécuteur se choisit dans Antigravity (<code>/model</code>).</p>`,
      },
      {
        id: "decision",
        title: "Modèles de décision (Laya)",
        html: `<p><b>Laya</b> est un modèle de décision : il ne converse pas, il lit un texte et répond à des questions <i>oui/non</i>, de <i>choix</i> et de <i>note</i> avec des probabilités calibrées. Sunsam l'utilise via la <a href="https://unsloth.ai/docs/models/decision-laya">Decision API d'Unsloth Studio</a>, sur votre ordinateur.</p>
<ol><li>Dans Unsloth Studio : <b>Settings → API → Decision API</b> et activez <b>Serve requests</b> (le modèle se télécharge la première fois). La clé se trouve dans <b>Access tokens</b> ; vous pouvez aussi activer l'accès sans clé sur localhost.</li>
<li>Dans Sunsam : <b>Paramètres → Paramètres des modèles → Ajouter un fournisseur → Modèles de décision (Laya · Unsloth)</b>. L'URL par défaut est <code>http://localhost:8888</code>.</li>
<li>Choisissez le modèle (multilingue, anglais ou décisions typées), cliquez sur <b>Tester la connexion</b>, activez <b>Donner à l'agent l'outil decide</b> puis <b>Enregistrer</b>.</li></ol>
<p>L'agent reçoit l'outil <code>decide</code> (serveur MCP intégré <code>sunsam-decision</code>) avec n'importe quel modèle du chat, Gemini compris : il s'en sert pour classer des tickets ou des e-mails, router des tâches, filtrer des journaux ou noter l'urgence, en s'appuyant sur des probabilités plutôt que de deviner. La première requête prend 10 à 20 s le temps qu'Unsloth charge le modèle ; ensuite, moins d'une seconde. Tout reste sur votre ordinateur.</p>`,
      },
      {
        id: "extensions",
        title: "Extensions MCP",
        html: `<p>Les extensions donnent à l'agent de nouveaux outils (vidéo, photo, PDF, documents…) grâce au <a href="https://modelcontextprotocol.io">Model Context Protocol</a>.</p>
<h4>Installer un paquet .mcpb / .dxt</h4>
<ol><li>Ouvrez <b>Paramètres → Serveurs MCP</b>.</li>
<li>Cliquez sur <b>Installer une extension (.mcpb / .dxt)</b> ou glissez les fichiers sur l'écran.</li>
<li>Les chemins demandés sont <b>détectés automatiquement</b> ; <b>Parcourir…</b> permet d'en choisir un autre.</li>
<li>Cliquez sur <b>Redémarrer maintenant</b>.</li></ol>
<p>Renvoyer le même paquet le <b>met à jour</b> en gardant vos réglages.</p>
<h4>Marketplaces</h4>
<p><b>Paramètres → Serveurs MCP → Marketplaces</b> propose le <a href="https://github.com/jhonsu01/marketplace-SunsamCode">marketplace Sunsam</a> avec des connecteurs prêts à l'emploi.</p>`,
      },
      {
        id: "mesh",
        title: "Sunsam Mesh",
        html: `<p>Sunsam Mesh est une passerelle locale (<code>http://127.0.0.1:4141</code>) qui choisit, requête par requête, entre un petit modèle sur votre ordinateur et un grand modèle sur une autre machine du réseau.</p>
<pre>pnpm sunsam:mesh:init   # crée ~/.sunsam/mesh.json
pnpm sunsam:mesh        # démarre la passerelle</pre>
<p>Dans l'app, ajoutez un fournisseur compatible OpenAI avec l'URL <code>http://127.0.0.1:4141</code> et choisissez <code>sunsam-auto</code>, <code>sunsam-local</code> ou <code>sunsam-swarm</code>.</p>
<h4>Panneau dans les Paramètres</h4><p><b>Paramètres des modèles → Ajouter un fournisseur → Sunsam Mesh</b> indique si la passerelle tourne, ses machines (état, charge et premier jeton) et la calibration du routeur avec le seuil suggéré. Vous y changez le seuil, le classifieur (heuristique ou Laya, avec un bouton pour utiliser le Laya d'Unsloth) et les options de feedback. Seules ces options de <code>~/.sunsam/mesh.json</code> sont modifiées ; Mesh les applique au redémarrage.</p>`,
      },
      {
        id: "remote",
        title: "Contrôle à distance depuis le téléphone",
        html: `<p>Suivez et pilotez vos tâches depuis le navigateur du téléphone. La connexion est <b>directe entre votre téléphone et votre ordinateur</b> : l'app sert elle-même la page mobile et fait office de relais, sans passer par des serveurs externes.</p>
<ol>
<li>Ouvrez le contrôle à distance dans l'app et scannez le QR code avec le téléphone connecté <b>au même Wi-Fi</b> que l'ordinateur.</li>
<li>La première fois, Windows demande si Sunsam Code peut utiliser le réseau : autorisez-le sur les <b>réseaux privés</b>.</li>
</ol>
<p><b>Hors de chez vous</b> : installez <a href="https://tailscale.com/download">Tailscale</a> sur l'ordinateur et sur le téléphone avec le même compte. Avec Tailscale actif, le QR code utilise l'adresse Tailscale (<code>100.x.y.z</code>) et fonctionne depuis n'importe quel réseau. La connexion est chiffrée de bout en bout entre vos appareils ; WireGuard ou tout VPN que vous contrôlez convient aussi.</p>
<p>Pour choisir l'adresse du QR code, créez <code>~/.zcode/v2/sunsam-remote-control.json</code> :</p>
<pre>{ "host": "auto", "port": 47831 }</pre>
<p><code>host</code> : <code>"auto"</code> (Tailscale s'il est actif, sinon le réseau local), <code>"lan"</code>, <code>"tailscale"</code> ou un nom fixe comme <code>"mon-pc.tail1234.ts.net"</code>. Si le port est occupé, l'app essaie les suivants.</p>`,
      },
      {
        id: "features",
        title: "Nouveautés de ZCode 4.0",
        html: `<ul>
<li><b>Outils de documents</b> (Python, LibreOffice, Pandoc, Poppler et qpdf) pour que l'agent convertisse, lise et modifie Word, PDF, présentations et feuilles de calcul. Dans Sunsam, ils ne sont pas téléchargés automatiquement : installez-les via <b>Aide → Outils préinstallés</b>.</li>
<li><b>Navigateur intégré</b> avec mode design (inspecter et modifier les éléments, tailles d'appareils, export PDF ou PNG) et aperçu HTML local.</li>
<li><b>Visionneuses intégrées</b> pour Word, PDF, PowerPoint et Excel, et un éditeur d'images.</li>
<li><b>Saisie vocale</b>, modification du dernier message ou des messages en file d'attente, et annotations sur le texte cité.</li>
<li><b>Tâches dans des worktrees Git</b>, groupes de tâches, projets et instructions personnalisées.</li>
<li><b>Langue de réponse de l'agent</b> indépendante de l'interface, sous-agents toujours en arrière-plan et rappel de budget de jetons.</li>
<li><b>Connexions distantes</b> via SSH, WSL et Docker avec synchronisation des skills, MCP, plugins et paramètres des modèles.</li>
<li><b>Sécurité</b> : les plugins de projet doivent être approuvés avant de charger leurs hooks, serveurs MCP et skills ; redémarrage depuis une boîte de dialogue si une fenêtre plante.</li>
</ul>`,
      },
      {
        id: "settings",
        title: "Langue, thème et mises à jour",
        html: `<ul><li><b>Langue</b> : Paramètres → Général.</li><li><b>Thème</b> : Paramètres → Apparence.</li>
<li><b>Mises à jour</b> : l'app consulte les <a href="https://github.com/jhonsu01/SunsamCode/releases">versions GitHub</a> au démarrage et toutes les heures, ou via <b>Aide → Rechercher des mises à jour</b>.</li>
<li><b>Outils de documents</b> : <b>Aide → Outils préinstallés</b> installe ou supprime Python, LibreOffice, Pandoc, Poppler et qpdf. Sunsam ne les télécharge jamais sans votre demande.</li>
</ul>`,
      },
      {
        id: "help",
        title: "Aide, problèmes et idées",
        html: `<ul><li><b>Aide → Signaler un problème</b> ouvre un formulaire d'issue GitHub avec la version et le système déjà remplis.</li>
<li><b>Aide → Demander une fonctionnalité</b> ouvre le formulaire de propositions.</li>
<li><b>Aide → Exporter les journaux</b> enregistre les journaux du jour à joindre à l'issue.</li></ul>`,
      },
      {
        id: "faq",
        title: "Dépannage",
        html: `<dl><dt>Windows bloque l'installateur</dt><dd><i>Informations complémentaires → Exécuter quand même</i>.</dd>
<dt>macOS indique que l'app est endommagée</dt><dd><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></dd>
<dt>Erreur [1210] avec Z.ai / GLM</dt><dd>Les schémas d'outils sont adaptés automatiquement ; si l'erreur persiste, signalez-la en nommant l'extension.</dd>
<dt>Le modèle local ne répond pas</dt><dd>Vérifiez que le serveur tourne et que l'URL de base se termine par <code>/v1</code>.</dd></dl>`,
      },
    ],
  },

  de: {
    title: "Dokumentation",
    lead: "Alles, um Sunsam Code zu installieren, einzurichten und zu nutzen – den Desktop-Coding-Agenten mit deinen eigenen Modellen. Die App gibt es auf Deutsch noch nicht; Menünamen stehen deshalb auf Englisch.",
    toc: "Auf dieser Seite",
    back: "← Zur Startseite",
    sections: [
      {
        id: "intro",
        title: "Was ist Sunsam Code?",
        html: `<p>Sunsam Code ist eine Desktop-App (Windows, macOS und Linux) mit einem Coding-Agenten, der in deinen Projekten Code liest, schreibt und ausführt. Es ist ein Open-Source-Fork von <a href="https://github.com/zai-org/ZCode">ZCode</a> (Apache-2.0) mit:</p>
<ul>
<li><b>Eigenen Modellanbietern</b>: jede OpenAI- oder Anthropic-kompatible API (LM Studio, Ollama, vLLM, OpenRouter…), der offizielle Z.ai-Anbieter ist optional.</li>
<li><b>MCP-Erweiterungen per Klick</b>: <code>.mcpb</code>/<code>.dxt</code>-Pakete wie in Claude Desktop oder aus Connector-Marketplaces.</li>
<li><b>Sunsam Mesh</b>: ein Router, der jede Anfrage an ein kleines lokales Modell oder an große Modelle auf anderen Rechnern im Netz schickt.</li>
<li><b>Updates über GitHub</b>.</li>
<li><b>Dein Google-Abonnement</b>: Gemini und die weiteren Modelle deines Tarifs über die offizielle Antigravity-CLI, mit deinen MCP-Servern und deinem Kontingent im Blick.</li>
</ul>`,
      },
      {
        id: "install",
        title: "Installation",
        html: `<p>Lade das Installationsprogramm aus dem <a href="https://github.com/jhonsu01/SunsamCode/releases/latest">neuesten Release</a> herunter.</p>
<table><tr><th>System</th><th>Datei</th><th>Hinweise</th></tr>
<tr><td>Windows 10/11 (x64)</td><td><code>Sunsam-Code-&lt;Version&gt;-win-x64.exe</code></td><td>Mit eigenem Zertifikat signiert. Bei SmartScreen: <i>Weitere Informationen → Trotzdem ausführen</i>.</td></tr>
<tr><td>macOS 11+</td><td><code>.dmg</code> / <code>.zip</code></td><td><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></td></tr>
<tr><td>Linux (x64 / arm64)</td><td><code>.AppImage</code>, <code>.deb</code>, <code>.rpm</code>, <code>.pkg.tar.zst</code></td><td><code>chmod +x Sunsam*.AppImage</code></td></tr></table>`,
      },
      {
        id: "start",
        title: "Erste Schritte",
        html: `<ol><li><b>Öffne einen Projektordner</b> auf dem Startbildschirm.</li>
<li><b>Wähle ein Modell</b> unter dem Eingabefeld (vorher unter <a href="#providers">Anbieter</a> einrichten).</li>
<li><b>Wähle die Zugriffsstufe</b>: Der Modus legt fest, was der Agent ohne Rückfrage darf. Beginne mit dem Modus, der nachfragt.</li>
<li><b>Beschreibe die Aufgabe</b>. <code>@</code> fügt Dateien oder Ordner als Kontext hinzu, <code>/</code> öffnet Befehle.</li>
<li>Prüfe die vorgeschlagenen Änderungen und nimm sie an oder bitte um Anpassungen.</li></ol>`,
      },
      {
        id: "providers",
        title: "Anbieter und Modelle",
        html: `<p><b>Settings → Model settings → Add provider</b>:</p>
<ul><li><b>OpenAI-kompatibel</b>: Basis-URL (z. B. <code>http://localhost:1234/v1</code> für LM Studio oder <code>http://localhost:11434/v1</code> für Ollama), API-Schlüssel falls nötig und die Modelle.</li>
<li><b>Anthropic-kompatibel</b>: für APIs im Nachrichtenformat von Anthropic.</li>
<li><b>Z.ai (optional)</b>: der offizielle Anbieter mit Tarif und Verbrauch.</li></ul>`,
      },
      {
        id: "google",
        title: "Google-Anbieter (Antigravity)",
        html: `<p>Nutze die Modelle deines <b>Google-Abonnements</b> (Gemini und die weiteren deines Tarifs) direkt in Sunsam, über die offizielle Antigravity-CLI (<code>agy</code>). Sunsam liest oder speichert deine Google-Tokens nie.</p>
<h4>Einrichten</h4>
<ol><li>Installiere die <a href="https://antigravity.google/">Antigravity-CLI</a> (<code>agy</code> 1.5 oder neuer).</li>
<li>Öffne <b>Settings → Model settings → Add provider → Google (Antigravity)</b>.</li>
<li>Falls du nicht angemeldet bist, klicke auf <b>Sign in with Google</b>: Google öffnet sich im Browser, und du fügst den angezeigten Code ein.</li>
<li>Die Kontokarte zeigt deinen Tarif und die angebotenen Modelle; klicke bei jedem auf <b>Add</b>. Sie erscheinen in der Modellauswahl des Chats mit ihren Denkstufen.</li></ol>
<h4>So funktioniert es</h4>
<ul><li>Gemini nutzt die Werkzeuge von Antigravity (Dateien, Befehle, Websuche, Subagenten); jedes Werkzeug erscheint als Karte im Chat.</li>
<li><b>Jede Änderung und jeder Befehl fragt im Chat um Erlaubnis</b>: <i>Allow once</i>, <i>Allow for this task</i> oder <i>Reject</i>.</li>
<li><b>Deine MCP-Server</b>: Es erhält die in <b>Settings → MCP Servers</b> aktivierten MCP-Server zusätzlich zu den in Antigravity installierten Plugins. Server, die Antigravity schon hat, werden nicht doppelt geladen; Projektserver, Verbindungen, die nur Sunsam authentifizieren kann (OAuth), und die Antigravity-Brücke selbst bleiben außen vor. Änderst du die Liste, öffnet die nächste Nachricht eine neue Antigravity-Sitzung mit dem Verlauf.</li></ul>
<h4>Kontingent und Verbrauch</h4>
<p>Ist ein Google-Modell ausgewählt, zeigen die Kontextanzeige im Chat und die Kontokarte, wie viel pro Modellgruppe übrig ist (Wochen- und 5-Stunden-Limit), wann es sich erneuert und deine KI-Credits. Gelesen wird lokal mit <code>agy</code>, ohne Kontingent zu verbrauchen.</p>
<h4>Orchestrator: zwei Modelle arbeiten zusammen</h4><p>Mit Google AI Pro oder Ultra bietet die Kontokarte die <b>Orchestrator</b>-Modelle (Neon, Carbon und Argon). Ein großer Planer erkundet das Projekt und schreibt einen Plan; ein schnellerer Ausführer (standardmäßig Gemini 4 Hydrogen) bearbeitet, baut und testet im selben Zug und gibt bei Problemen an den Planer zurück. Ein Modellwechsel ist nicht nötig: Der Plan erscheint im Denkblock des Chats, danach folgen die Karten des Ausführers. Den Ausführer wählst du in Antigravity (<code>/model</code>).</p>`,
      },
      {
        id: "decision",
        title: "Entscheidungsmodelle (Laya)",
        html: `<p><b>Laya</b> ist ein Entscheidungsmodell: Es chattet nicht, sondern liest einen Text und beantwortet <i>Ja/Nein</i>-, <i>Auswahl</i>- und <i>Bewertungs</i>fragen mit kalibrierten Wahrscheinlichkeiten. Sunsam nutzt es über die <a href="https://unsloth.ai/docs/models/decision-laya">Decision API von Unsloth Studio</a> auf deinem Computer.</p>
<ol><li>In Unsloth Studio: <b>Settings → API → Decision API</b> und <b>Serve requests</b> einschalten (beim ersten Mal wird das Modell geladen). Der Schlüssel steht unter <b>Access tokens</b>; alternativ schlüssellosen Zugriff auf localhost erlauben.</li>
<li>In Sunsam: <b>Settings → Model settings → Add provider → Decision models (Laya · Unsloth)</b>. Die Standard-URL ist <code>http://localhost:8888</code>.</li>
<li>Modell wählen (mehrsprachig, Englisch oder typisierte Entscheidungen), <b>Test connection</b> klicken, <b>Give the agent the decide tool</b> einschalten und <b>Save</b>.</li></ol>
<p>Der Agent erhält das Werkzeug <code>decide</code> (integrierter MCP-Server <code>sunsam-decision</code>) mit jedem Chatmodell, auch Gemini: Er klassifiziert damit Tickets oder E-Mails, routet Aufgaben, filtert Logs oder bewertet Dringlichkeit und handelt nach Wahrscheinlichkeiten statt zu raten. Die erste Anfrage dauert 10–20 s, während Unsloth das Modell lädt; danach unter einer Sekunde. Alles bleibt auf deinem Computer.</p>`,
      },
      {
        id: "extensions",
        title: "MCP-Erweiterungen",
        html: `<ol><li><b>Settings → MCP Servers</b> öffnen.</li>
<li><b>Install extension (.mcpb / .dxt)</b> klicken oder Dateien in das Fenster ziehen.</li>
<li>Pfade werden <b>automatisch erkannt</b>; mit <b>Browse…</b> wählst du einen anderen.</li>
<li><b>Restart now</b> klicken.</li></ol>
<p>Dasselbe Paket erneut hochladen <b>aktualisiert</b> es und behält die Einstellungen. Unter <b>Settings → MCP Servers → Marketplaces</b> findest du den <a href="https://github.com/jhonsu01/marketplace-SunsamCode">Sunsam-Marketplace</a>.</p>`,
      },
      {
        id: "mesh",
        title: "Sunsam Mesh",
        html: `<p>Ein lokales Gateway (<code>http://127.0.0.1:4141</code>), das pro Anfrage zwischen einem kleinen lokalen und einem großen entfernten Modell entscheidet.</p>
<pre>pnpm sunsam:mesh:init
pnpm sunsam:mesh</pre>
<p>In der App einen OpenAI-kompatiblen Anbieter mit dieser URL hinzufügen und <code>sunsam-auto</code>, <code>sunsam-local</code> oder <code>sunsam-swarm</code> wählen.</p>
<h4>Panel in den Einstellungen</h4><p><b>Model settings → Add provider → Sunsam Mesh</b> zeigt, ob das Gateway läuft, seine Rechner (Status, Last und erstes Token) und die Kalibrierung des Routers mit vorgeschlagenem Schwellenwert. Dort änderst du Schwellenwert, Klassifikator (Heuristik oder Laya, mit einer Schaltfläche für Unsloths Laya) und die Feedback-Optionen. Nur diese Optionen in <code>~/.sunsam/mesh.json</code> werden geändert; Mesh übernimmt sie beim Neustart.</p>`,
      },
      {
        id: "remote",
        title: "Fernsteuerung vom Handy",
        html: `<p>Verfolge und steuere deine Aufgaben im Browser des Handys. Die Verbindung läuft <b>direkt zwischen Handy und Computer</b>: Die App stellt die mobile Seite selbst bereit und dient als Relay, ohne externe Server.</p>
<ol>
<li>Öffne die Fernsteuerung in der App und scanne den QR-Code mit dem Handy im <b>selben WLAN</b> wie der Computer.</li>
<li>Beim ersten Mal fragt Windows, ob Sunsam Code das Netzwerk nutzen darf: erlaube es für <b>private Netzwerke</b>.</li>
</ol>
<p><b>Unterwegs</b>: Installiere <a href="https://tailscale.com/download">Tailscale</a> auf Computer und Handy mit demselben Konto. Bei aktivem Tailscale nutzt der QR-Code die Tailscale-Adresse (<code>100.x.y.z</code>) und funktioniert aus jedem Netz. Die Verbindung ist zwischen deinen Geräten Ende-zu-Ende verschlüsselt; WireGuard oder jedes VPN, das du kontrollierst, funktioniert ebenfalls.</p>
<p>Um die Adresse im QR-Code festzulegen, lege <code>~/.zcode/v2/sunsam-remote-control.json</code> an:</p>
<pre>{ "host": "auto", "port": 47831 }</pre>
<p><code>host</code>: <code>"auto"</code> (Tailscale, falls aktiv, sonst lokales Netz), <code>"lan"</code>, <code>"tailscale"</code> oder ein fester Name wie <code>"mein-pc.tail1234.ts.net"</code>. Ist der Port belegt, probiert die App die nächsten.</p>`,
      },
      {
        id: "features",
        title: "Neu in ZCode 4.0",
        html: `<ul>
<li><b>Dokumentwerkzeuge</b> (Python, LibreOffice, Pandoc, Poppler und qpdf), damit der Agent Word, PDF, Präsentationen und Tabellen konvertieren, lesen und bearbeiten kann. In Sunsam werden sie nicht automatisch heruntergeladen: installiere sie über <b>Help → Preinstalled tools</b>.</li>
<li><b>Integrierter Browser</b> mit Designmodus (Elemente prüfen und bearbeiten, Gerätegrößen, Export als PDF oder PNG) und lokaler HTML-Vorschau.</li>
<li><b>Integrierte Viewer</b> für Word, PDF, PowerPoint und Excel sowie ein Bildeditor.</li>
<li><b>Spracheingabe</b>, Bearbeiten der letzten oder wartenden Nachricht und Anmerkungen zu zitiertem Text.</li>
<li><b>Aufgaben in Git-Worktrees</b>, Aufgabengruppen, Projekte und eigene Anweisungen.</li>
<li><b>Antwortsprache des Agenten</b> unabhängig von der Oberfläche, Subagenten immer im Hintergrund und Token-Budget-Erinnerung.</li>
<li><b>Remote-Verbindungen</b> über SSH, WSL und Docker mit Synchronisierung von Skills, MCP, Plugins und Modelleinstellungen.</li>
<li><b>Sicherheit</b>: Projekt-Plugins müssen freigegeben werden, bevor ihre Hooks, MCP-Server und Skills laden; Neustart über einen Dialog, wenn ein Fenster abstürzt.</li>
</ul>`,
      },
      {
        id: "settings",
        title: "Sprache, Design und Updates",
        html: `<ul><li><b>Sprache</b>: Settings → General.</li><li><b>Design</b>: Settings → Appearance.</li><li><b>Updates</b>: beim Start, stündlich oder über <b>Help → Check for updates</b>.</li>
<li><b>Dokumentwerkzeuge</b>: <b>Help → Preinstalled tools</b> installiert oder entfernt Python, LibreOffice, Pandoc, Poppler und qpdf. Sunsam lädt sie nie ungefragt herunter.</li>
</ul>`,
      },
      {
        id: "help",
        title: "Hilfe, Probleme und Ideen",
        html: `<ul><li><b>Help → Report an issue</b> öffnet ein GitHub-Issue-Formular mit vorausgefüllter Version und System.</li><li><b>Help → Request a feature</b> öffnet das Vorschlagsformular.</li><li><b>Help → Export logs</b> speichert die Protokolle des Tages.</li></ul>`,
      },
      {
        id: "faq",
        title: "Fehlerbehebung",
        html: `<dl><dt>Windows blockiert das Installationsprogramm</dt><dd><i>Weitere Informationen → Trotzdem ausführen</i>.</dd><dt>macOS meldet eine beschädigte App</dt><dd><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></dd><dt>Lokales Modell antwortet nicht</dt><dd>Läuft der Server und endet die Basis-URL auf <code>/v1</code>?</dd></dl>`,
      },
    ],
  },

  it: {
    title: "Documentazione",
    lead: "Tutto il necessario per installare, configurare e usare Sunsam Code, l'agente di programmazione desktop con i tuoi modelli. L'app non è ancora in italiano: i nomi dei menu sono in inglese.",
    toc: "In questa pagina",
    back: "← Torna alla home",
    sections: [
      {
        id: "intro",
        title: "Cos'è Sunsam Code?",
        html: `<p>Sunsam Code è un'app desktop (Windows, macOS e Linux) con un agente che legge, scrive ed esegue codice nei tuoi progetti. È un fork open source di <a href="https://github.com/zai-org/ZCode">ZCode</a> (Apache-2.0) che aggiunge:</p>
<ul><li><b>I tuoi fornitori di modelli</b>: qualsiasi API compatibile con OpenAI o Anthropic (LM Studio, Ollama, vLLM, OpenRouter…), con Z.ai come opzione.</li>
<li><b>Estensioni MCP con un clic</b>: pacchetti <code>.mcpb</code>/<code>.dxt</code> come in Claude Desktop o dai marketplace di connettori.</li>
<li><b>Sunsam Mesh</b>: un router che invia ogni richiesta a un modello locale piccolo o a modelli grandi su altre macchine della rete.</li>
<li><b>Aggiornamenti da GitHub</b>.</li><li><b>Il tuo abbonamento Google</b>: Gemini e gli altri modelli del piano tramite la CLI ufficiale di Antigravity, con i tuoi server MCP e la quota sotto controllo.</li></ul>`,
      },
      {
        id: "install",
        title: "Installazione",
        html: `<p>Scarica l'installer dall'<a href="https://github.com/jhonsu01/SunsamCode/releases/latest">ultima versione</a>.</p>
<table><tr><th>Sistema</th><th>File</th><th>Note</th></tr>
<tr><td>Windows 10/11 (x64)</td><td><code>Sunsam-Code-&lt;versione&gt;-win-x64.exe</code></td><td>Firmato con un certificato dell'autore. Con SmartScreen: <i>Ulteriori informazioni → Esegui comunque</i>.</td></tr>
<tr><td>macOS 11+</td><td><code>.dmg</code> / <code>.zip</code></td><td><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></td></tr>
<tr><td>Linux (x64 / arm64)</td><td><code>.AppImage</code>, <code>.deb</code>, <code>.rpm</code>, <code>.pkg.tar.zst</code></td><td><code>chmod +x Sunsam*.AppImage</code></td></tr></table>`,
      },
      {
        id: "start",
        title: "Primi passi",
        html: `<ol><li><b>Apri una cartella di progetto</b> dalla schermata iniziale.</li><li><b>Scegli un modello</b> sotto la casella di testo (configuralo prima in <a href="#providers">Fornitori</a>).</li><li><b>Scegli il livello di accesso</b>: inizia con la modalità che chiede conferma.</li><li><b>Scrivi l'attività</b>: <code>@</code> aggiunge file o cartelle, <code>/</code> apre i comandi.</li><li>Rivedi le modifiche proposte e accettale o chiedi correzioni.</li></ol>`,
      },
      {
        id: "providers",
        title: "Fornitori e modelli",
        html: `<p><b>Settings → Model settings → Add provider</b>:</p><ul><li><b>Compatibile OpenAI</b>: URL di base (ad es. <code>http://localhost:1234/v1</code> per LM Studio o <code>http://localhost:11434/v1</code> per Ollama), chiave API se serve e modelli.</li><li><b>Compatibile Anthropic</b>.</li><li><b>Z.ai (facoltativo)</b>.</li></ul>`,
      },
      {
        id: "google",
        title: "Provider Google (Antigravity)",
        html: `<p>Usa i modelli del tuo <b>abbonamento Google</b> (Gemini e gli altri inclusi nel piano) direttamente in Sunsam, tramite la CLI ufficiale di Antigravity (<code>agy</code>). Sunsam non legge né salva mai i tuoi token Google.</p>
<h4>Configurazione</h4>
<ol><li>Installa la <a href="https://antigravity.google/">CLI di Antigravity</a> (<code>agy</code> 1.5 o successiva).</li>
<li>Vai in <b>Settings → Model settings → Add provider → Google (Antigravity)</b>.</li>
<li>Se non hai effettuato l'accesso, fai clic su <b>Sign in with Google</b>: Google si apre nel browser e incolli il codice mostrato.</li>
<li>La scheda dell'account mostra il piano e i modelli offerti; fai clic su <b>Add</b> per ciascuno. Compaiono nel selettore di modelli della chat con i loro livelli di ragionamento.</li></ol>
<h4>Come funziona</h4>
<ul><li>Gemini usa gli strumenti di Antigravity (file, comandi, ricerca web, subagenti) e ogni strumento appare come una scheda nella chat.</li>
<li><b>Ogni modifica o comando chiede il permesso nella chat</b>: <i>Allow once</i>, <i>Allow for this task</i> o <i>Reject</i>.</li>
<li><b>I tuoi server MCP</b>: riceve i server MCP attivi in <b>Settings → MCP Servers</b>, oltre ai plugin installati in Antigravity. Quelli che Antigravity ha già non vengono duplicati; restano esclusi i server del progetto, le connessioni che solo Sunsam sa autenticare (OAuth) e il ponte di Antigravity stesso. Se cambi l'elenco, il messaggio successivo apre una nuova sessione di Antigravity con la cronologia.</li></ul>
<h4>Quota e consumo</h4>
<p>Con un modello Google selezionato, l'indicatore di contesto della chat e la scheda dell'account mostrano quanto resta per gruppo di modelli (limiti settimanale e di 5 ore), quando si rinnova e i crediti IA. Viene letto in locale con <code>agy</code>, senza consumare quota.</p>
<h4>Orchestrator: due modelli che collaborano</h4><p>Con Google AI Pro o Ultra, la scheda dell'account offre i modelli <b>Orchestrator</b> (Neon, Carbon e Argon). Un grande pianificatore esplora il progetto e scrive un piano; un esecutore più veloce (Gemini 4 Hydrogen per impostazione predefinita) modifica, compila e testa nello stesso turno e restituisce il controllo al pianificatore se qualcosa non va. Non serve cambiare modello: il piano compare nel blocco di ragionamento della chat, seguito dalle schede dell'esecutore. L'esecutore si sceglie in Antigravity (<code>/model</code>).</p>`,
      },
      {
        id: "decision",
        title: "Modelli decisionali (Laya)",
        html: `<p><b>Laya</b> è un modello decisionale: non conversa, legge un testo e risponde a domande <i>sì/no</i>, di <i>scelta</i> e di <i>punteggio</i> con probabilità calibrate. Sunsam lo usa tramite la <a href="https://unsloth.ai/docs/models/decision-laya">Decision API di Unsloth Studio</a>, sul tuo computer.</p>
<ol><li>In Unsloth Studio: <b>Settings → API → Decision API</b> e attiva <b>Serve requests</b> (la prima volta scarica il modello). La chiave è in <b>Access tokens</b>; puoi anche abilitare l'accesso senza chiave su localhost.</li>
<li>In Sunsam: <b>Settings → Model settings → Add provider → Decision models (Laya · Unsloth)</b>. L'URL predefinito è <code>http://localhost:8888</code>.</li>
<li>Scegli il modello (multilingue, inglese o decisioni tipizzate), fai clic su <b>Test connection</b>, attiva <b>Give the agent the decide tool</b> e <b>Save</b>.</li></ol>
<p>L'agente riceve lo strumento <code>decide</code> (server MCP integrato <code>sunsam-decision</code>) con qualsiasi modello della chat, Gemini incluso: lo usa per classificare ticket o email, instradare attività, filtrare log o valutare l'urgenza, agendo sulle probabilità invece di tirare a indovinare. La prima richiesta richiede 10-20 s mentre Unsloth carica il modello; poi meno di un secondo. Tutto resta sul tuo computer.</p>`,
      },
      {
        id: "extensions",
        title: "Estensioni MCP",
        html: `<ol><li>Apri <b>Settings → MCP Servers</b>.</li><li>Fai clic su <b>Install extension (.mcpb / .dxt)</b> o trascina i file.</li><li>I percorsi sono <b>rilevati automaticamente</b>; <b>Browse…</b> ne sceglie un altro.</li><li>Fai clic su <b>Restart now</b>.</li></ol><p>Ricaricare lo stesso pacchetto lo <b>aggiorna</b>. In <b>Settings → MCP Servers → Marketplaces</b> trovi il <a href="https://github.com/jhonsu01/marketplace-SunsamCode">marketplace Sunsam</a>.</p>`,
      },
      {
        id: "mesh",
        title: "Sunsam Mesh",
        html: `<p>Un gateway locale (<code>http://127.0.0.1:4141</code>) che sceglie per ogni richiesta tra un modello locale piccolo e uno grande in rete.</p><pre>pnpm sunsam:mesh:init
pnpm sunsam:mesh</pre><p>Aggiungi un fornitore compatibile OpenAI con quell'URL e scegli <code>sunsam-auto</code>, <code>sunsam-local</code> o <code>sunsam-swarm</code>.</p>
<h4>Pannello nelle Impostazioni</h4><p><b>Model settings → Add provider → Sunsam Mesh</b> mostra se il gateway è attivo, le sue macchine (stato, carico e primo token) e la calibrazione del router con la soglia suggerita. Da lì cambi la soglia, il classificatore (euristica o Laya, con un pulsante per usare il Laya di Unsloth) e le opzioni di feedback. Modifica solo quelle opzioni di <code>~/.sunsam/mesh.json</code>; Mesh le applica al riavvio.</p>`,
      },
      {
        id: "remote",
        title: "Controllo remoto dal telefono",
        html: `<p>Segui e guida le tue attività dal browser del telefono. La connessione è <b>diretta tra telefono e computer</b>: l'app stessa serve la pagina mobile e fa da relay, senza passare da server esterni.</p>
<ol>
<li>Apri il controllo remoto nell'app e scansiona il QR con il telefono collegato <b>alla stessa Wi-Fi</b> del computer.</li>
<li>La prima volta Windows chiede se Sunsam Code può usare la rete: consentilo sulle <b>reti private</b>.</li>
</ol>
<p><b>Fuori casa</b>: installa <a href="https://tailscale.com/download">Tailscale</a> sul computer e sul telefono con lo stesso account. Con Tailscale attivo, il QR usa l'indirizzo Tailscale (<code>100.x.y.z</code>) e funziona da qualsiasi rete. La connessione è cifrata end-to-end tra i tuoi dispositivi; va bene anche WireGuard o qualsiasi VPN che controlli tu.</p>
<p>Per scegliere l'indirizzo del QR, crea <code>~/.zcode/v2/sunsam-remote-control.json</code>:</p>
<pre>{ "host": "auto", "port": 47831 }</pre>
<p><code>host</code>: <code>"auto"</code> (Tailscale se attivo, altrimenti la rete locale), <code>"lan"</code>, <code>"tailscale"</code> o un nome fisso come <code>"mio-pc.tail1234.ts.net"</code>. Se la porta è occupata, l'app prova le successive.</p>`,
      },
      {
        id: "features",
        title: "Novità di ZCode 4.0",
        html: `<ul>
<li><b>Strumenti per documenti</b> (Python, LibreOffice, Pandoc, Poppler e qpdf) perché l'agente converta, legga e modifichi Word, PDF, presentazioni e fogli di calcolo. In Sunsam non vengono scaricati da soli: installali da <b>Help → Preinstalled tools</b>.</li>
<li><b>Browser integrato</b> con modalità design (ispezionare e modificare elementi, dimensioni dei dispositivi, esportazione in PDF o PNG) e anteprima di HTML locale.</li>
<li><b>Visualizzatori integrati</b> di Word, PDF, PowerPoint ed Excel e un editor di immagini.</li>
<li><b>Input vocale</b>, modifica dell'ultimo messaggio o di quelli in coda e annotazioni sul testo citato.</li>
<li><b>Attività in worktree Git</b>, gruppi di attività, progetti e istruzioni personalizzate.</li>
<li><b>Lingua di risposta dell'agente</b> indipendente dall'interfaccia, subagenti sempre in background e promemoria del budget di token.</li>
<li><b>Connessioni remote</b> via SSH, WSL e Docker con sincronizzazione di skill, MCP, plugin e impostazioni dei modelli.</li>
<li><b>Sicurezza</b>: i plugin di progetto vanno approvati prima che carichino hook, server MCP e skill; riavvio da una finestra di dialogo se una finestra si blocca.</li>
</ul>`,
      },
      {
        id: "settings",
        title: "Lingua, tema e aggiornamenti",
        html: `<ul><li><b>Lingua</b>: Settings → General.</li><li><b>Tema</b>: Settings → Appearance.</li><li><b>Aggiornamenti</b>: all'avvio, ogni ora o con <b>Help → Check for updates</b>.</li>
<li><b>Strumenti per documenti</b>: <b>Help → Preinstalled tools</b> installa o rimuove Python, LibreOffice, Pandoc, Poppler e qpdf. Sunsam non li scarica mai senza che tu lo chieda.</li>
</ul>`,
      },
      {
        id: "help",
        title: "Aiuto, problemi e idee",
        html: `<ul><li><b>Help → Report an issue</b> apre un modulo di issue su GitHub con versione e sistema già compilati.</li><li><b>Help → Request a feature</b> apre il modulo delle proposte.</li><li><b>Help → Export logs</b> salva i log del giorno.</li></ul>`,
      },
      {
        id: "faq",
        title: "Risoluzione dei problemi",
        html: `<dl><dt>Windows blocca l'installer</dt><dd><i>Ulteriori informazioni → Esegui comunque</i>.</dd><dt>macOS dice che l'app è danneggiata</dt><dd><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></dd><dt>Il modello locale non risponde</dt><dd>Controlla che il server sia attivo e che l'URL termini con <code>/v1</code>.</dd></dl>`,
      },
    ],
  },

  zh: {
    title: "文档",
    lead: "安装、配置和使用 Sunsam Code 所需的一切。Sunsam Code 是一款使用你自己模型的桌面编程智能体。",
    toc: "本页内容",
    back: "← 返回首页",
    sections: [
      {
        id: "intro",
        title: "什么是 Sunsam Code？",
        html: `<p>Sunsam Code 是一款桌面应用（Windows、macOS、Linux），其编程智能体可以在你的项目中读取、编写和运行代码。它是 <a href="https://github.com/zai-org/ZCode">ZCode</a>（Apache-2.0）的开源分支，并增加了：</p>
<ul><li><b>自有模型供应商</b>：任何兼容 OpenAI 或 Anthropic 的 API（LM Studio、Ollama、vLLM、OpenRouter…），Z.ai 官方供应商可选。</li>
<li><b>一键安装 MCP 扩展</b>：像 Claude Desktop 一样安装 <code>.mcpb</code> / <code>.dxt</code> 包，或从连接器市场安装。</li>
<li><b>Sunsam Mesh</b>：把每个请求分配给本地小模型或局域网中其他机器上的大模型的路由器。</li>
<li><b>通过 GitHub 更新</b>，界面支持 8 种语言。</li><li><b>你的 Google 订阅</b>：通过 Antigravity 官方 CLI 使用 Gemini 及套餐中的其他模型，可用你的 MCP 服务器并随时查看额度。</li></ul>`,
      },
      {
        id: "install",
        title: "安装",
        html: `<p>从<a href="https://github.com/jhonsu01/SunsamCode/releases/latest">最新版本</a>下载安装包。</p>
<table><tr><th>系统</th><th>文件</th><th>说明</th></tr>
<tr><td>Windows 10/11 (x64)</td><td><code>Sunsam-Code-&lt;版本&gt;-win-x64.exe</code></td><td>使用作者自有证书签名。出现 SmartScreen 时：<i>更多信息 → 仍要运行</i>。</td></tr>
<tr><td>macOS 11+</td><td><code>.dmg</code> / <code>.zip</code></td><td><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></td></tr>
<tr><td>Linux (x64 / arm64)</td><td><code>.AppImage</code>、<code>.deb</code>、<code>.rpm</code>、<code>.pkg.tar.zst</code></td><td><code>chmod +x Sunsam*.AppImage</code></td></tr></table>`,
      },
      {
        id: "start",
        title: "快速开始",
        html: `<ol><li>在首页<b>打开项目文件夹</b>。</li><li>在输入框下方<b>选择模型</b>（先在<a href="#providers">供应商</a>中配置）。</li><li><b>选择访问级别</b>：建议从需要确认的模式开始。</li><li><b>输入任务</b>：<code>@</code> 添加文件或文件夹作为上下文，<code>/</code> 打开命令与能力。</li><li>检查建议的修改，接受或要求调整。</li></ol>`,
      },
      {
        id: "providers",
        title: "供应商与模型",
        html: `<p>打开 <b>设置 → 模型设置 → 添加供应商</b>：</p><ul><li><b>OpenAI 兼容</b>：Base URL（例如 LM Studio 的 <code>http://localhost:1234/v1</code> 或 Ollama 的 <code>http://localhost:11434/v1</code>）、需要时填写 API Key，以及要使用的模型。</li><li><b>Anthropic 兼容</b>。</li><li><b>Z.ai（可选）</b>：官方供应商及其套餐与用量。</li></ul>`,
      },
      {
        id: "google",
        title: "Google（Antigravity）供应商",
        html: `<p>通过 Antigravity 官方 CLI（<code>agy</code>），在 Sunsam 中直接使用你的 <b>Google 订阅</b>模型（Gemini 及套餐包含的其他模型）。Sunsam 从不读取或保存你的 Google 令牌。</p>
<h4>配置</h4>
<ol><li>安装 <a href="https://antigravity.google/">Antigravity CLI</a>（<code>agy</code> 1.5 或更高版本）。</li>
<li>进入 <b>设置 → 模型设置 → 添加供应商 → Google (Antigravity)</b>。</li>
<li>如果尚未登录，点击 <b>使用 Google 登录</b>：浏览器中会打开 Google，粘贴页面显示的代码即可。</li>
<li>账号卡片会显示你的套餐和可用模型；逐个点击 <b>添加</b>。它们会出现在对话的模型选择器中，并带有推理级别。</li></ol>
<h4>工作方式</h4>
<ul><li>Gemini 使用 Antigravity 的工具（文件、命令、网页搜索、子代理），每个工具在对话中显示为一张卡片。</li>
<li><b>每次编辑或执行命令都会在对话中请求你的许可</b>：<i>Allow once</i>、<i>Allow for this task</i> 或 <i>Reject</i>。</li>
<li><b>你的 MCP 服务器</b>：除了 Antigravity 中安装的插件，它还会获得你在 <b>设置 → MCP 服务器</b> 中启用的服务器。Antigravity 已有的服务器不会重复加载；项目服务器、只有 Sunsam 能认证的连接（OAuth）以及 Antigravity 桥接本身不会传递。修改列表后，下一条消息会带着历史记录打开新的 Antigravity 会话。</li></ul>
<h4>额度与用量</h4>
<p>选择 Google 模型后，对话中的上下文指示器和账号卡片会显示每个模型组的剩余量（每周和 5 小时限额）、重置时间以及 AI 积分。数据通过 <code>agy</code> 在本地读取，不消耗额度。</p>
<h4>Orchestrator：两个模型协同工作</h4><p>在 Google AI Pro 或 Ultra 套餐下，账号卡片会提供 <b>Orchestrator</b> 模型（Neon、Carbon 和 Argon）。大型规划模型探索项目并制定计划；更快的执行模型（默认 Gemini 4 Hydrogen）在同一轮中编辑、构建和测试，出现问题时把控制权交还给规划模型。无需切换模型：计划显示在对话的推理区块中，随后是执行模型的工具卡片。可在 Antigravity 中（<code>/model</code>）选择执行模型。</p>`,
      },
      {
        id: "decision",
        title: "决策模型（Laya）",
        html: `<p><b>Laya</b> 是决策模型：它不进行对话，而是读取一段文本，并以校准后的概率回答<i>是/否</i>、<i>单选</i>和<i>评分</i>问题。Sunsam 通过你电脑上的 <a href="https://unsloth.ai/docs/models/decision-laya">Unsloth Studio Decision API</a> 使用它。</p>
<ol><li>在 Unsloth Studio 中：<b>Settings → API → Decision API</b>，打开 <b>Serve requests</b>（首次会下载模型）。密钥在 <b>Access tokens</b> 中；也可以在 localhost 上开启免密钥访问。</li>
<li>在 Sunsam 中：<b>设置 → 模型设置 → 添加供应商 → 决策模型（Laya · Unsloth）</b>。默认地址为 <code>http://localhost:8888</code>。</li>
<li>选择模型（多语言、英语或类型化决策），点击 <b>测试连接</b>，打开 <b>为代理提供 decide 工具</b>，然后 <b>保存</b>。</li></ol>
<p>代理会获得 <code>decide</code> 工具（内置 MCP 服务器 <code>sunsam-decision</code>），可配合任何对话模型（包括 Gemini）使用：用于对工单或邮件分类、路由任务、过滤日志或评估紧急程度，依据概率行动而不是猜测。首次请求需要 10-20 秒，因为 Unsloth 要加载模型；之后不到一秒。所有数据都留在你的电脑上。</p>`,
      },
      {
        id: "extensions",
        title: "MCP 扩展",
        html: `<ol><li>打开 <b>设置 → MCP 服务器</b>。</li><li>点击 <b>安装扩展（.mcpb / .dxt）</b> 或把文件拖到窗口中。</li><li>路径会<b>自动检测</b>；点击 <b>浏览…</b> 可手动选择。</li><li>点击 <b>立即重启</b>。</li></ol><p>再次上传同一个包会<b>更新</b>它并保留设置。在 <b>设置 → MCP 服务器 → 插件市场</b> 中可找到 <a href="https://github.com/jhonsu01/marketplace-SunsamCode">Sunsam 市场</a>。</p>`,
      },
      {
        id: "mesh",
        title: "Sunsam Mesh",
        html: `<p>本地网关（<code>http://127.0.0.1:4141</code>），按请求决定由本机小模型还是网络中的大模型回答。</p><pre>pnpm sunsam:mesh:init
pnpm sunsam:mesh</pre><p>在应用中添加 OpenAI 兼容供应商并选择 <code>sunsam-auto</code>、<code>sunsam-local</code> 或 <code>sunsam-swarm</code>。</p>
<h4>设置中的面板</h4><p><b>模型设置 → 添加供应商 → Sunsam Mesh</b> 会显示网关是否在运行、各台机器（状态、负载和首个 token）以及路由校准和建议阈值。你可以在这里修改阈值、分类器（启发式或 Laya，并可一键使用 Unsloth 的 Laya）和反馈选项。它只修改 <code>~/.sunsam/mesh.json</code> 中的这些选项；Mesh 重启后生效。</p>`,
      },
      {
        id: "remote",
        title: "手机远程控制",
        html: `<p>在手机浏览器中跟进和指挥你的任务。连接<b>直接建立在手机和电脑之间</b>：应用自己提供手机页面并充当中继，不经过任何外部服务器。</p>
<ol>
<li>在应用中打开远程控制，用连接到<b>同一 Wi-Fi</b> 的手机扫描二维码。</li>
<li>首次使用时，Windows 会询问 Sunsam Code 能否使用网络：请在<b>专用网络</b>上允许。</li>
</ol>
<p><b>在外面时</b>：在电脑和手机上用同一账号安装 <a href="https://tailscale.com/download">Tailscale</a>。Tailscale 启用后，二维码会使用 Tailscale 地址（<code>100.x.y.z</code>），可在任何网络中使用。连接在你的设备之间端到端加密；也可以使用 WireGuard 或任何你自己控制的 VPN。</p>
<p>要指定二维码中的地址，请创建 <code>~/.zcode/v2/sunsam-remote-control.json</code>：</p>
<pre>{ "host": "auto", "port": 47831 }</pre>
<p><code>host</code>：<code>"auto"</code>（Tailscale 启用时使用它，否则使用局域网）、<code>"lan"</code>、<code>"tailscale"</code>，或固定名称如 <code>"my-pc.tail1234.ts.net"</code>。端口被占用时，应用会尝试后续端口。</p>`,
      },
      {
        id: "features",
        title: "ZCode 4.0 新功能",
        html: `<ul>
<li><b>文档工具</b>（Python、LibreOffice、Pandoc、Poppler 和 qpdf），让代理能转换、读取和编辑 Word、PDF、演示文稿和表格。Sunsam 不会自动下载它们：请在 <b>帮助 → 预装工具</b> 中安装。</li>
<li><b>内置浏览器</b>：设计模式（检查和编辑元素、设备尺寸、导出为 PDF 或 PNG）以及本地 HTML 预览。</li>
<li><b>内置查看器</b>：Word、PDF、PowerPoint 和 Excel，以及图片编辑器。</li>
<li><b>语音输入</b>、编辑最后一条或排队中的消息，以及对引用文本的批注。</li>
<li><b>在 Git worktree 中执行任务</b>、任务分组、项目和自定义指令。</li>
<li><b>代理回复语言</b>可独立于界面语言设置，子代理始终在后台运行，并提供 token 预算提醒。</li>
<li><b>远程连接</b>：通过 SSH、WSL 和 Docker 连接，并同步技能、MCP、插件和模型设置。</li>
<li><b>安全</b>：项目插件需先获得信任，才会加载其 hooks、MCP 服务器和技能；窗口崩溃时可在对话框中重启应用。</li>
</ul>`,
      },
      {
        id: "settings",
        title: "语言、主题与更新",
        html: `<ul><li><b>语言</b>：设置 → 常规。</li><li><b>主题</b>：设置 → 外观。</li><li><b>更新</b>：启动时及每小时检查 <a href="https://github.com/jhonsu01/SunsamCode/releases">GitHub 版本</a>，或通过 <b>帮助 → 检查更新</b>。</li>
<li><b>文档工具</b>：<b>帮助 → 预装工具</b> 可安装或移除 Python、LibreOffice、Pandoc、Poppler 和 qpdf。未经你的要求，Sunsam 不会下载它们。</li>
</ul>`,
      },
      {
        id: "help",
        title: "帮助、问题与建议",
        html: `<ul><li><b>帮助 → 问题上报</b> 会打开 GitHub issue 表单，已预填版本和系统。</li><li><b>帮助 → 给产品提需求</b> 打开需求表单。</li><li><b>帮助 → 导出日志</b> 保存当天日志以附在 issue 中。</li></ul>`,
      },
      {
        id: "faq",
        title: "故障排查",
        html: `<dl><dt>Windows 阻止安装</dt><dd><i>更多信息 → 仍要运行</i>。</dd><dt>macOS 提示应用已损坏</dt><dd><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></dd><dt>Z.ai / GLM 报错 [1210]</dt><dd>工具 schema 会自动适配；若仍出现，请上报并注明扩展名称。</dd><dt>本地模型无响应</dt><dd>确认服务已启动，且 Base URL 以 <code>/v1</code> 结尾。</dd></dl>`,
      },
    ],
  },

  ja: {
    title: "ドキュメント",
    lead: "自分のモデルで動くデスクトップのコーディングエージェント Sunsam Code のインストール、設定、使い方。アプリはまだ日本語に対応していないため、メニュー名は英語で記載しています。",
    toc: "このページの内容",
    back: "← ホームに戻る",
    sections: [
      {
        id: "intro",
        title: "Sunsam Code とは",
        html: `<p>Sunsam Code は Windows・macOS・Linux 向けのデスクトップアプリで、エージェントがプロジェクトのコードを読み書きし、実行します。<a href="https://github.com/zai-org/ZCode">ZCode</a>（Apache-2.0）のオープンソースのフォークで、次の機能を追加しています：</p>
<ul><li><b>自分のモデルプロバイダー</b>：OpenAI / Anthropic 互換の任意の API（LM Studio、Ollama、vLLM、OpenRouter…）。Z.ai 公式プロバイダーは任意。</li>
<li><b>ワンクリックの MCP 拡張機能</b>：Claude Desktop と同じ <code>.mcpb</code> / <code>.dxt</code> パッケージ、またはコネクターのマーケットプレイスから。</li>
<li><b>Sunsam Mesh</b>：各リクエストをローカルの小さなモデルか、ネットワーク上の別マシンの大きなモデルに振り分けるルーター。</li>
<li><b>GitHub からの自動更新</b>。</li><li><b>Google サブスクリプション</b>：Antigravity 公式 CLI で Gemini やプランの他のモデルを使い、MCP サーバーとクォータも確認できます。</li></ul>`,
      },
      {
        id: "install",
        title: "インストール",
        html: `<p><a href="https://github.com/jhonsu01/SunsamCode/releases/latest">最新リリース</a>からダウンロードします。</p>
<table><tr><th>OS</th><th>ファイル</th><th>注意</th></tr>
<tr><td>Windows 10/11 (x64)</td><td><code>Sunsam-Code-&lt;バージョン&gt;-win-x64.exe</code></td><td>作者の証明書で署名。SmartScreen が出たら <i>詳細情報 → 実行</i>。</td></tr>
<tr><td>macOS 11+</td><td><code>.dmg</code> / <code>.zip</code></td><td><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></td></tr>
<tr><td>Linux (x64 / arm64)</td><td><code>.AppImage</code>、<code>.deb</code>、<code>.rpm</code>、<code>.pkg.tar.zst</code></td><td><code>chmod +x Sunsam*.AppImage</code></td></tr></table>`,
      },
      {
        id: "start",
        title: "はじめに",
        html: `<ol><li>ホーム画面で<b>プロジェクトフォルダーを開きます</b>。</li><li>入力欄の下で<b>モデルを選びます</b>（先に<a href="#providers">プロバイダー</a>を設定）。</li><li><b>アクセスレベルを選びます</b>。まずは確認を求めるモードがおすすめです。</li><li><b>タスクを入力します</b>。<code>@</code> でファイルやフォルダーを追加、<code>/</code> でコマンド。</li><li>提案された変更を確認し、承認するか修正を依頼します。</li></ol>`,
      },
      {
        id: "providers",
        title: "プロバイダーとモデル",
        html: `<p><b>Settings → Model settings → Add provider</b>：</p><ul><li><b>OpenAI 互換</b>：ベース URL（LM Studio は <code>http://localhost:1234/v1</code>、Ollama は <code>http://localhost:11434/v1</code>）、必要なら API キー、使うモデル。</li><li><b>Anthropic 互換</b>。</li><li><b>Z.ai（任意）</b>。</li></ul>`,
      },
      {
        id: "google",
        title: "Google（Antigravity）プロバイダー",
        html: `<p>Antigravity の公式 CLI（<code>agy</code>）を通じて、<b>Google サブスクリプション</b>のモデル（Gemini やプランに含まれる他のモデル）を Sunsam で直接使えます。Sunsam が Google のトークンを読み取ったり保存したりすることはありません。</p>
<h4>設定</h4>
<ol><li><a href="https://antigravity.google/">Antigravity CLI</a>（<code>agy</code> 1.5 以降）をインストールします。</li>
<li><b>Settings → モデル設定 → プロバイダーを追加 → Google (Antigravity)</b> を開きます。</li>
<li>サインインしていない場合は <b>Sign in with Google</b> をクリックします。ブラウザで Google が開くので、表示されたコードを貼り付けます。</li>
<li>アカウントカードにプランと利用できるモデルが表示されます。それぞれ <b>Add</b> をクリックすると、推論レベル付きでチャットのモデル選択に表示されます。</li></ol>
<h4>しくみ</h4>
<ul><li>Gemini は Antigravity のツール（ファイル、コマンド、Web 検索、サブエージェント）を使い、各ツールはチャットにカードとして表示されます。</li>
<li><b>編集やコマンドのたびにチャットで許可を求めます</b>：<i>Allow once</i>、<i>Allow for this task</i>、<i>Reject</i>。</li>
<li><b>MCP サーバー</b>：Antigravity にインストールしたプラグインに加えて、<b>Settings → MCP サーバー</b>で有効にしているサーバーも使えます。Antigravity に既にあるサーバーは重複せず、プロジェクトのサーバー、Sunsam しか認証できない接続（OAuth）、Antigravity ブリッジ自体は渡されません。一覧を変更すると、次のメッセージで履歴付きの新しい Antigravity セッションが開きます。</li></ul>
<h4>クォータと使用量</h4>
<p>Google のモデルを選ぶと、チャットのコンテキスト表示とアカウントカードに、モデルグループごとの残り（週間と 5 時間の上限）、更新日時、AI クレジットが表示されます。<code>agy</code> でローカルに読み取るため、クォータは消費しません。</p>
<h4>Orchestrator：2 つのモデルの協調</h4><p>Google AI Pro / Ultra では、アカウントカードに <b>Orchestrator</b> モデル（Neon、Carbon、Argon）が表示されます。大きなプランナーがプロジェクトを調べて計画を立て、より速いエグゼキューター（既定は Gemini 4 Hydrogen）が同じターンで編集・ビルド・テストを行い、問題があればプランナーに制御を戻します。モデルを切り替える必要はなく、計画はチャットの推論ブロックに表示され、その後にエグゼキューターのカードが続きます。エグゼキューターは Antigravity（<code>/model</code>）で選びます。</p>`,
      },
      {
        id: "decision",
        title: "意思決定モデル（Laya）",
        html: `<p><b>Laya</b> は意思決定モデルです。会話はせず、テキストを読んで<i>はい/いいえ</i>、<i>選択</i>、<i>スコア</i>の質問に校正済みの確率で答えます。Sunsam はお使いのコンピューター上の <a href="https://unsloth.ai/docs/models/decision-laya">Unsloth Studio の Decision API</a> を通じて使います。</p>
<ol><li>Unsloth Studio で <b>Settings → API → Decision API</b> を開き、<b>Serve requests</b> をオンにします（初回はモデルをダウンロードします）。キーは <b>Access tokens</b> にあります。localhost でキーなしアクセスを有効にすることもできます。</li>
<li>Sunsam で <b>Settings → モデル設定 → プロバイダーを追加 → 意思決定モデル（Laya · Unsloth）</b> を開きます。既定の URL は <code>http://localhost:8888</code> です。</li>
<li>モデル（多言語、英語、型付き判断）を選び、<b>接続をテスト</b>して、<b>エージェントに decide ツールを渡す</b> をオンにして <b>保存</b> します。</li></ol>
<p>エージェントは、Gemini を含むどのチャットモデルでも <code>decide</code> ツール（内蔵 MCP サーバー <code>sunsam-decision</code>）を使えます。チケットやメールの分類、タスクのルーティング、ログの絞り込み、緊急度の採点などに使い、推測ではなく確率に基づいて動きます。最初のリクエストは Unsloth がモデルを読み込むため 10〜20 秒かかり、その後は 1 秒未満です。データはすべてお使いのコンピューターに残ります。</p>`,
      },
      {
        id: "extensions",
        title: "MCP 拡張機能",
        html: `<ol><li><b>Settings → MCP Servers</b> を開きます。</li><li><b>Install extension (.mcpb / .dxt)</b> をクリックするか、ファイルをドラッグします。</li><li>パスは<b>自動検出</b>され、<b>Browse…</b> で変更できます。</li><li><b>Restart now</b> をクリックします。</li></ol><p>同じパッケージを再度アップロードすると設定を保ったまま<b>更新</b>されます。<b>Settings → MCP Servers → Marketplaces</b> に <a href="https://github.com/jhonsu01/marketplace-SunsamCode">Sunsam マーケットプレイス</a>があります。</p>`,
      },
      {
        id: "mesh",
        title: "Sunsam Mesh",
        html: `<p>ローカルゲートウェイ（<code>http://127.0.0.1:4141</code>）が、リクエストごとに手元の小さなモデルとネットワーク上の大きなモデルを選びます。</p><pre>pnpm sunsam:mesh:init
pnpm sunsam:mesh</pre><p>アプリで OpenAI 互換プロバイダーとして追加し、<code>sunsam-auto</code>・<code>sunsam-local</code>・<code>sunsam-swarm</code> を選びます。</p>
<h4>設定のパネル</h4><p><b>モデル設定 → プロバイダーを追加 → Sunsam Mesh</b> で、ゲートウェイが稼働中か、各マシン（状態、負荷、最初のトークン）、ルーターの校正と推奨しきい値を確認できます。ここでしきい値、分類器（ヒューリスティックまたは Laya。Unsloth の Laya を使うボタンあり）、フィードバックの設定を変更します。変更するのは <code>~/.sunsam/mesh.json</code> のこれらの項目だけで、Mesh の再起動時に反映されます。</p>`,
      },
      {
        id: "remote",
        title: "スマホからリモート操作",
        html: `<p>スマホのブラウザーでタスクを確認・指示できます。接続は<b>スマホとコンピューターの間で直接</b>行われます。モバイル用ページの配信とリレーはアプリ自身が担い、外部サーバーは経由しません。</p>
<ol>
<li>アプリでリモート操作を開き、コンピューターと<b>同じ Wi-Fi</b> につないだスマホで QR コードを読み取ります。</li>
<li>初回は Windows が Sunsam Code のネットワーク使用を確認するので、<b>プライベート ネットワーク</b>で許可します。</li>
</ol>
<p><b>外出先では</b>：コンピューターとスマホに同じアカウントで <a href="https://tailscale.com/download">Tailscale</a> をインストールします。Tailscale が有効なら QR コードは Tailscale のアドレス（<code>100.x.y.z</code>）を使い、どのネットワークからでも使えます。接続はデバイス間でエンドツーエンド暗号化されます。WireGuard や自分で管理する VPN でも構いません。</p>
<p>QR コードのアドレスを指定するには <code>~/.zcode/v2/sunsam-remote-control.json</code> を作成します：</p>
<pre>{ "host": "auto", "port": 47831 }</pre>
<p><code>host</code>：<code>"auto"</code>（Tailscale が有効ならそれを、なければローカルネットワーク）、<code>"lan"</code>、<code>"tailscale"</code>、または <code>"my-pc.tail1234.ts.net"</code> のような固定名。ポートが使用中なら、アプリは次のポートを試します。</p>`,
      },
      {
        id: "features",
        title: "ZCode 4.0 の新機能",
        html: `<ul>
<li><b>ドキュメントツール</b>（Python、LibreOffice、Pandoc、Poppler、qpdf）により、エージェントが Word、PDF、プレゼンテーション、スプレッドシートを変換・読み取り・編集できます。Sunsam では自動ダウンロードされないため、<b>Help → Preinstalled tools</b> からインストールしてください。</li>
<li><b>内蔵ブラウザー</b>：デザインモード（要素の検査と編集、デバイスサイズ、PDF / PNG への書き出し）とローカル HTML のプレビュー。</li>
<li><b>内蔵ビューアー</b>：Word、PDF、PowerPoint、Excel と画像エディター。</li>
<li><b>音声入力</b>、最後のメッセージやキュー内メッセージの編集、引用テキストへの注釈。</li>
<li><b>Git worktree でのタスク</b>、タスクグループ、プロジェクト、カスタム指示。</li>
<li>インターフェースとは別に設定できる<b>エージェントの応答言語</b>、常時バックグラウンドのサブエージェント、トークン予算のリマインダー。</li>
<li>SSH、WSL、Docker による<b>リモート接続</b>と、スキル・MCP・プラグイン・モデル設定の同期。</li>
<li><b>安全性</b>：プロジェクトのプラグインは、フック・MCP サーバー・スキルを読み込む前に信頼が必要です。ウィンドウがクラッシュした場合はダイアログから再起動できます。</li>
</ul>`,
      },
      {
        id: "settings",
        title: "言語・テーマ・更新",
        html: `<ul><li><b>言語</b>：Settings → General。</li><li><b>テーマ</b>：Settings → Appearance。</li><li><b>更新</b>：起動時と 1 時間ごと、または <b>Help → Check for updates</b>。</li>
<li><b>ドキュメントツール</b>：<b>Help → Preinstalled tools</b> で Python、LibreOffice、Pandoc、Poppler、qpdf をインストールまたは削除できます。Sunsam が勝手にダウンロードすることはありません。</li>
</ul>`,
      },
      {
        id: "help",
        title: "ヘルプ・問題・要望",
        html: `<ul><li><b>Help → Report an issue</b> でバージョンと OS が入力済みの GitHub issue フォームが開きます。</li><li><b>Help → Request a feature</b> で要望フォームが開きます。</li><li><b>Help → Export logs</b> で当日のログを保存できます。</li></ul>`,
      },
      {
        id: "faq",
        title: "トラブルシューティング",
        html: `<dl><dt>Windows がインストーラーをブロックする</dt><dd><i>詳細情報 → 実行</i>。</dd><dt>macOS で「壊れている」と表示される</dt><dd><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></dd><dt>ローカルモデルが応答しない</dt><dd>サーバーが起動していて、ベース URL が <code>/v1</code> で終わるか確認します。</dd></dl>`,
      },
    ],
  },

  ko: {
    title: "문서",
    lead: "내 모델로 동작하는 데스크톱 코딩 에이전트 Sunsam Code를 설치하고 설정하고 사용하는 데 필요한 모든 것.",
    toc: "이 페이지의 내용",
    back: "← 홈으로",
    sections: [
      {
        id: "intro",
        title: "Sunsam Code란?",
        html: `<p>Sunsam Code는 Windows, macOS, Linux용 데스크톱 앱으로, 에이전트가 프로젝트의 코드를 읽고 쓰고 실행합니다. <a href="https://github.com/zai-org/ZCode">ZCode</a>(Apache-2.0)의 오픈 소스 포크로 다음을 추가합니다:</p>
<ul><li><b>나만의 모델 공급자</b>: OpenAI 또는 Anthropic 호환 API(LM Studio, Ollama, vLLM, OpenRouter…), Z.ai 공식 공급자는 선택 사항.</li>
<li><b>클릭 한 번으로 MCP 확장 설치</b>: Claude Desktop처럼 <code>.mcpb</code> / <code>.dxt</code> 패키지를 설치하거나 커넥터 마켓플레이스에서 설치.</li>
<li><b>Sunsam Mesh</b>: 요청마다 로컬의 작은 모델 또는 네트워크의 다른 컴퓨터에 있는 큰 모델로 보내는 라우터.</li>
<li><b>GitHub를 통한 업데이트</b>와 8개 언어 인터페이스.</li><li><b>내 Google 구독</b>: Antigravity 공식 CLI로 Gemini와 요금제의 다른 모델을 사용하고, MCP 서버와 할당량도 확인합니다.</li></ul>`,
      },
      {
        id: "install",
        title: "설치",
        html: `<p><a href="https://github.com/jhonsu01/SunsamCode/releases/latest">최신 릴리스</a>에서 설치 파일을 내려받으세요.</p>
<table><tr><th>시스템</th><th>파일</th><th>참고</th></tr>
<tr><td>Windows 10/11 (x64)</td><td><code>Sunsam-Code-&lt;버전&gt;-win-x64.exe</code></td><td>작성자 인증서로 서명됨. SmartScreen이 나타나면 <i>추가 정보 → 실행</i>.</td></tr>
<tr><td>macOS 11+</td><td><code>.dmg</code> / <code>.zip</code></td><td><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></td></tr>
<tr><td>Linux (x64 / arm64)</td><td><code>.AppImage</code>, <code>.deb</code>, <code>.rpm</code>, <code>.pkg.tar.zst</code></td><td><code>chmod +x Sunsam*.AppImage</code></td></tr></table>`,
      },
      {
        id: "start",
        title: "시작하기",
        html: `<ol><li>홈 화면에서 <b>프로젝트 폴더를 엽니다</b>.</li><li>입력란 아래에서 <b>모델을 선택합니다</b>(먼저 <a href="#providers">공급자</a>에서 설정).</li><li><b>접근 수준을 고릅니다</b>. 확인을 요청하는 모드부터 시작하세요.</li><li><b>작업을 입력합니다</b>. <code>@</code>로 파일이나 폴더를 추가하고 <code>/</code>로 명령을 엽니다.</li><li>제안된 변경을 검토하고 수락하거나 수정을 요청합니다.</li></ol>`,
      },
      {
        id: "providers",
        title: "공급자와 모델",
        html: `<p><b>설정 → 모델 설정 → 공급자 추가</b>:</p><ul><li><b>OpenAI 호환</b>: 기본 URL(LM Studio는 <code>http://localhost:1234/v1</code>, Ollama는 <code>http://localhost:11434/v1</code>), 필요하면 API 키, 사용할 모델.</li><li><b>Anthropic 호환</b>.</li><li><b>Z.ai(선택)</b>.</li></ul>`,
      },
      {
        id: "google",
        title: "Google(Antigravity) 공급자",
        html: `<p>Antigravity 공식 CLI(<code>agy</code>)를 통해 <b>Google 구독</b> 모델(Gemini 및 요금제에 포함된 다른 모델)을 Sunsam에서 바로 사용합니다. Sunsam은 Google 토큰을 읽거나 저장하지 않습니다.</p>
<h4>설정</h4>
<ol><li><a href="https://antigravity.google/">Antigravity CLI</a>(<code>agy</code> 1.5 이상)를 설치합니다.</li>
<li><b>설정 → 모델 설정 → 공급자 추가 → Google (Antigravity)</b>로 이동합니다.</li>
<li>로그인하지 않았다면 <b>Sign in with Google</b>을 누릅니다. 브라우저에서 Google이 열리면 표시된 코드를 붙여 넣습니다.</li>
<li>계정 카드에 요금제와 사용할 수 있는 모델이 표시됩니다. 각각 <b>Add</b>를 누르면 추론 수준과 함께 채팅의 모델 선택기에 나타납니다.</li></ol>
<h4>작동 방식</h4>
<ul><li>Gemini는 Antigravity의 도구(파일, 명령, 웹 검색, 하위 에이전트)를 사용하며 각 도구는 채팅에 카드로 표시됩니다.</li>
<li><b>편집이나 명령마다 채팅에서 권한을 요청합니다</b>: <i>Allow once</i>, <i>Allow for this task</i>, <i>Reject</i>.</li>
<li><b>내 MCP 서버</b>: Antigravity에 설치된 플러그인 외에 <b>설정 → MCP 서버</b>에서 활성화한 서버도 받습니다. Antigravity에 이미 있는 서버는 중복되지 않으며, 프로젝트 서버, Sunsam만 인증할 수 있는 연결(OAuth), Antigravity 브리지 자체는 제외됩니다. 목록을 바꾸면 다음 메시지에서 기록과 함께 새 Antigravity 세션이 열립니다.</li></ul>
<h4>할당량과 사용량</h4>
<p>Google 모델을 선택하면 채팅의 컨텍스트 표시기와 계정 카드에 모델 그룹별 남은 양(주간 및 5시간 한도), 갱신 시점, AI 크레딧이 표시됩니다. <code>agy</code>로 로컬에서 읽으므로 할당량을 쓰지 않습니다.</p>
<h4>Orchestrator: 함께 일하는 두 모델</h4><p>Google AI Pro 또는 Ultra에서는 계정 카드에 <b>Orchestrator</b> 모델(Neon, Carbon, Argon)이 표시됩니다. 큰 플래너가 프로젝트를 살펴보고 계획을 세우면, 더 빠른 실행 모델(기본 Gemini 4 Hydrogen)이 같은 턴에서 편집, 빌드, 테스트를 하고 문제가 생기면 플래너에게 제어를 돌려줍니다. 모델을 바꿀 필요가 없으며, 계획은 채팅의 추론 블록에 표시되고 이어서 실행 모델의 카드가 나옵니다. 실행 모델은 Antigravity(<code>/model</code>)에서 고릅니다.</p>`,
      },
      {
        id: "decision",
        title: "의사결정 모델(Laya)",
        html: `<p><b>Laya</b>는 의사결정 모델입니다. 대화하지 않고 텍스트를 읽어 <i>예/아니요</i>, <i>선택</i>, <i>점수</i> 질문에 보정된 확률로 답합니다. Sunsam은 내 컴퓨터의 <a href="https://unsloth.ai/docs/models/decision-laya">Unsloth Studio Decision API</a>를 통해 사용합니다.</p>
<ol><li>Unsloth Studio에서 <b>Settings → API → Decision API</b>를 열고 <b>Serve requests</b>를 켭니다(처음에는 모델을 내려받습니다). 키는 <b>Access tokens</b>에 있으며, localhost에서 키 없는 접근을 켤 수도 있습니다.</li>
<li>Sunsam에서 <b>설정 → 모델 설정 → 공급자 추가 → 의사결정 모델(Laya · Unsloth)</b>로 이동합니다. 기본 URL은 <code>http://localhost:8888</code>입니다.</li>
<li>모델(다국어, 영어, 유형별 결정)을 고르고 <b>연결 테스트</b>를 누른 뒤 <b>에이전트에 decide 도구 제공</b>을 켜고 <b>저장</b>합니다.</li></ol>
<p>에이전트는 Gemini를 포함한 어떤 채팅 모델로도 <code>decide</code> 도구(내장 MCP 서버 <code>sunsam-decision</code>)를 사용합니다. 티켓이나 이메일 분류, 작업 라우팅, 로그 필터링, 긴급도 평가에 쓰며 추측 대신 확률에 따라 움직입니다. 첫 요청은 Unsloth가 모델을 불러오느라 10-20초 걸리고, 이후에는 1초 미만입니다. 모든 데이터는 내 컴퓨터에 남습니다.</p>`,
      },
      {
        id: "extensions",
        title: "MCP 확장",
        html: `<ol><li><b>설정 → MCP 서버</b>를 엽니다.</li><li><b>확장 설치 (.mcpb / .dxt)</b>를 누르거나 파일을 끌어다 놓습니다.</li><li>경로는 <b>자동으로 감지</b>되며 <b>찾아보기…</b>로 바꿀 수 있습니다.</li><li><b>지금 다시 시작</b>을 누릅니다.</li></ol><p>같은 패키지를 다시 올리면 설정을 유지한 채 <b>업데이트</b>됩니다. <b>설정 → MCP 서버 → 마켓플레이스</b>에 <a href="https://github.com/jhonsu01/marketplace-SunsamCode">Sunsam 마켓플레이스</a>가 있습니다.</p>`,
      },
      {
        id: "mesh",
        title: "Sunsam Mesh",
        html: `<p>로컬 게이트웨이(<code>http://127.0.0.1:4141</code>)가 요청마다 내 컴퓨터의 작은 모델과 네트워크의 큰 모델 중 하나를 고릅니다.</p><pre>pnpm sunsam:mesh:init
pnpm sunsam:mesh</pre><p>앱에서 OpenAI 호환 공급자로 추가하고 <code>sunsam-auto</code>, <code>sunsam-local</code>, <code>sunsam-swarm</code> 중에서 고르세요.</p>
<h4>설정의 패널</h4><p><b>모델 설정 → 공급자 추가 → Sunsam Mesh</b>에서 게이트웨이 실행 여부, 컴퓨터별 상태(상태, 부하, 첫 토큰), 라우터 보정과 권장 임계값을 확인합니다. 여기서 임계값, 분류기(휴리스틱 또는 Laya, Unsloth의 Laya를 쓰는 버튼 포함), 피드백 옵션을 바꿉니다. <code>~/.sunsam/mesh.json</code>의 해당 옵션만 수정하며, Mesh를 다시 시작하면 적용됩니다.</p>`,
      },
      {
        id: "remote",
        title: "휴대폰으로 원격 제어",
        html: `<p>휴대폰 브라우저에서 작업을 확인하고 지시합니다. 연결은 <b>휴대폰과 컴퓨터 사이에서 직접</b> 이루어집니다. 앱이 직접 모바일 페이지를 제공하고 릴레이 역할을 하므로 외부 서버를 거치지 않습니다.</p>
<ol>
<li>앱에서 원격 제어를 열고, 컴퓨터와 <b>같은 Wi-Fi</b>에 연결된 휴대폰으로 QR 코드를 스캔합니다.</li>
<li>처음에는 Windows가 Sunsam Code의 네트워크 사용 여부를 묻습니다. <b>개인 네트워크</b>에서 허용하세요.</li>
</ol>
<p><b>외부에서는</b>: 컴퓨터와 휴대폰에 같은 계정으로 <a href="https://tailscale.com/download">Tailscale</a>을 설치합니다. Tailscale이 켜져 있으면 QR 코드가 Tailscale 주소(<code>100.x.y.z</code>)를 사용하므로 어느 네트워크에서나 작동합니다. 연결은 기기 사이에서 종단 간 암호화되며, WireGuard나 직접 관리하는 VPN도 사용할 수 있습니다.</p>
<p>QR 코드의 주소를 지정하려면 <code>~/.zcode/v2/sunsam-remote-control.json</code>을 만듭니다:</p>
<pre>{ "host": "auto", "port": 47831 }</pre>
<p><code>host</code>: <code>"auto"</code>(Tailscale이 켜져 있으면 Tailscale, 아니면 로컬 네트워크), <code>"lan"</code>, <code>"tailscale"</code> 또는 <code>"my-pc.tail1234.ts.net"</code> 같은 고정 이름. 포트가 사용 중이면 앱이 다음 포트를 시도합니다.</p>`,
      },
      {
        id: "features",
        title: "ZCode 4.0의 새 기능",
        html: `<ul>
<li><b>문서 도구</b>(Python, LibreOffice, Pandoc, Poppler, qpdf)로 에이전트가 Word, PDF, 프레젠테이션, 스프레드시트를 변환·읽기·편집할 수 있습니다. Sunsam에서는 자동으로 내려받지 않으니 <b>도움말 → 사전 설치 도구</b>에서 설치하세요.</li>
<li><b>내장 브라우저</b>: 디자인 모드(요소 검사·편집, 기기 크기, PDF/PNG 내보내기)와 로컬 HTML 미리보기.</li>
<li><b>내장 뷰어</b>: Word, PDF, PowerPoint, Excel과 이미지 편집기.</li>
<li><b>음성 입력</b>, 마지막 메시지나 대기 중인 메시지 편집, 인용 텍스트 주석.</li>
<li><b>Git worktree 작업</b>, 작업 그룹, 프로젝트, 사용자 지정 지침.</li>
<li>인터페이스와 별도로 설정하는 <b>에이전트 응답 언어</b>, 항상 백그라운드에서 실행되는 하위 에이전트, 토큰 예산 알림.</li>
<li>SSH, WSL, Docker를 통한 <b>원격 연결</b>과 스킬·MCP·플러그인·모델 설정 동기화.</li>
<li><b>보안</b>: 프로젝트 플러그인은 훅, MCP 서버, 스킬을 불러오기 전에 신뢰해야 합니다. 창이 멈추면 대화상자에서 다시 시작할 수 있습니다.</li>
</ul>`,
      },
      {
        id: "settings",
        title: "언어, 테마, 업데이트",
        html: `<ul><li><b>언어</b>: 설정 → 일반.</li><li><b>테마</b>: 설정 → 모양.</li><li><b>업데이트</b>: 시작할 때와 매시간 <a href="https://github.com/jhonsu01/SunsamCode/releases">GitHub 릴리스</a>를 확인하며, <b>도움말 → 업데이트 확인</b>으로도 확인합니다.</li>
<li><b>문서 도구</b>: <b>도움말 → 사전 설치 도구</b>에서 Python, LibreOffice, Pandoc, Poppler, qpdf를 설치하거나 제거합니다. 요청하지 않으면 Sunsam은 내려받지 않습니다.</li>
</ul>`,
      },
      {
        id: "help",
        title: "도움말, 문제, 제안",
        html: `<ul><li><b>도움말 → 문제 신고</b>는 버전과 시스템이 미리 입력된 GitHub issue 양식을 엽니다.</li><li><b>도움말 → 기능 요청</b>은 제안 양식을 엽니다.</li><li><b>도움말 → 로그 내보내기</b>로 오늘의 로그를 저장합니다.</li></ul>`,
      },
      {
        id: "faq",
        title: "문제 해결",
        html: `<dl><dt>Windows가 설치 파일을 차단함</dt><dd><i>추가 정보 → 실행</i>.</dd><dt>macOS에서 앱이 손상되었다고 표시됨</dt><dd><code>xattr -rd com.apple.quarantine "/Applications/Sunsam Code.app"</code></dd><dt>Z.ai / GLM에서 [1210] 오류</dt><dd>도구 스키마가 자동으로 조정됩니다. 계속되면 확장 이름과 함께 신고하세요.</dd><dt>로컬 모델이 응답하지 않음</dt><dd>서버가 실행 중이고 기본 URL이 <code>/v1</code>로 끝나는지 확인하세요.</dd></dl>`,
      },
    ],
  },
});
