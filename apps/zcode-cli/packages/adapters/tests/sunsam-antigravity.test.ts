// Sunsam: proveedor Google Antigravity (agy acp) a través del AI SDK real, con un agy simulado.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it, onTestFinished } from "vitest";
import { jsonSchema, streamText, tool, type LanguageModel, type ModelMessage } from "ai";
import {
  closeAllAntigravityConversations,
  createAntigravityProvider,
  isAntigravityBaseUrl,
  permissionPreview,
  questionsFitSelector,
  shortLine,
  readDecision,
  toUsage,
} from "../src/model/sunsam-antigravity/language-model.js";
import { extractWorkingDirectory } from "../src/model/sunsam-antigravity/prompt.js";
import { handoffNote, isHandoffTool } from "../src/model/sunsam-antigravity/conversation.js";
import {
  harnessBrowserPluginRoot,
  mcpStem,
  readAgyPluginMcpStems,
  toAcpMcpServers,
} from "../src/model/sunsam-antigravity/mcp-servers.js";
import {
  createModelId,
  createModelProviderId,
  createSessionId,
  runWithModelInvocationContext,
  type McpServerConfig,
} from "@zcode/contracts";
import {
  createRegistryModelConfig,
  createRegistryProviderConfig,
  parseModelConfig,
  parseProviderConfig,
} from "@zcode/provider";
import { AiSdkModelAdapter } from "../src/model/runner.js";
import {
  NODE_REPL_BROWSER_BROKER_SOCKET_ENV,
  NODE_REPL_BROWSER_BROKER_TOKEN_ENV,
  NODE_REPL_DEFAULT_SESSION_ID_ENV,
  ZCODE_CUA_BROKER_SOCKET_ENV_KEY,
} from "@zcode/shared";

const here = path.dirname(fileURLToPath(import.meta.url));
const workDir = mkdtempSync(path.join(tmpdir(), "sunsam-agy-"));
const recordFile = path.join(workDir, "record.jsonl");
const model = createAntigravityProvider({ name: "Google (Antigravity)", reasoningLevel: "medium" })(
  "gemini-3.8-flash",
) as unknown as LanguageModel;

const askTool = tool({
  description: "ask",
  inputSchema: jsonSchema<Record<string, unknown>>({ type: "object", additionalProperties: true }),
});

const system = `# Environment\n - Primary working directory: ${workDir}\n - Platform: win32`;

async function run(messages: ModelMessage[], sessionId: string, withAsk = true) {
  const result = streamText({
    model,
    system,
    messages,
    headers: { "x-session-id": sessionId, "x-zcode-query-source": "main_turn" },
    ...(withAsk ? { tools: { AskUserQuestion: askTool } } : {}),
  });
  const parts: Array<Record<string, unknown>> = [];
  for await (const part of result.fullStream) parts.push(part as Record<string, unknown>);
  return { parts, text: parts.filter((p) => p.type === "text-delta").map((p) => p.text).join("") };
}

function recorded(): Array<Record<string, unknown>> {
  try {
    return readFileSync(recordFile, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as Record<string, unknown>);
  } catch {
    return [];
  }
}

beforeAll(() => {
  process.env.SUNSAM_AGY_PATH = path.join(here, "fixtures", "sunsam-mock-agy.cjs");
  process.env.MOCK_AGY_RECORD = recordFile;
  process.env.SUNSAM_LOCALE = "es-ES";
});
afterAll(() => closeAllAntigravityConversations());

describe("Sunsam Antigravity provider", () => {
  it("reconoce la URL agy-acp y la carpeta de trabajo del prompt", () => {
    expect(isAntigravityBaseUrl("agy-acp://local")).toBe(true);
    expect(isAntigravityBaseUrl("https://api.z.ai")).toBe(false);
    expect(
      extractWorkingDirectory([
        { role: "system", content: " - Primary working directory: D:\\a (was D:\\b)" },
      ]),
    ).toBe("D:\\a");
  });

  it("transmite razonamiento y texto, y fija el modelo y la carpeta", async () => {
    const { parts, text } = await run([{ role: "user", content: "hola SCRIPT:TEXT" }], "s-text");
    expect(text).toContain("Hola.");
    expect(parts.some((p) => p.type === "reasoning-delta")).toBe(true);
    expect(parts.find((p) => p.type === "finish")).toMatchObject({ finishReason: "stop" });
    const log = recorded();
    expect(log.find((e) => e.method === "session/new")).toMatchObject({ cwd: workDir });
    expect(
      log.some(
        (e) =>
          e.method === "session/set_config_option" &&
          (e.params as { configId?: string; value?: string }).configId === "thought_level" &&
          (e.params as { value?: string }).value === "medium",
      ),
    ).toBe(true);
  });

  it("convierte un permiso en AskUserQuestion y continúa el mismo turno con la respuesta", async () => {
    const first = await run([{ role: "user", content: "edita SCRIPT:EDIT" }], "s-edit");
    const ask = first.parts.find((p) => p.type === "tool-call" && p.toolName === "AskUserQuestion");
    expect(ask).toBeDefined();
    expect(first.parts.find((p) => p.type === "finish")).toMatchObject({ finishReason: "tool-calls" });
    const input = ask!.input as { questions: Array<{ options: Array<{ label: string }> }> };
    expect(input.questions[0]!.options.map((o) => o.label)).toEqual([
      "Permitir una vez",
      "Permitir en esta tarea",
      "Rechazar",
    ]);

    const second = await run(
      [
        { role: "user", content: "edita SCRIPT:EDIT" },
        {
          role: "assistant",
          content: [
            { type: "tool-call", toolCallId: String(ask!.toolCallId), toolName: "AskUserQuestion", input: input },
          ],
        },
        {
          role: "tool",
          content: [
            {
              type: "tool-result",
              toolCallId: String(ask!.toolCallId),
              toolName: "AskUserQuestion",
              output: { type: "text", value: 'User answered: "¿Lo permites?"="Permitir una vez"' },
            },
          ],
        },
      ],
      "s-edit",
    );
    expect(second.text).toContain("Edit applied.");
    const toolResult = second.parts.find((p) => p.type === "tool-result");
    expect(toolResult).toMatchObject({ providerExecuted: true });
    expect(recorded().some((e) => e.evt === "permission" && e.allowed === true)).toBe(true);
    // Un solo session/prompt: la respuesta continúa el turno aparcado, no abre otro.
    const prompts = recorded().filter((e) => e.method === "session/prompt" && JSON.stringify(e.params).includes("SCRIPT:EDIT"));
    expect(prompts).toHaveLength(1);
  });

  it("Orchestrator: muestra el plan como razonamiento y el ejecutor sigue en el mismo turno", async () => {
    const user = { role: "user" as const, content: "calcula SCRIPT:ORCH" };
    const first = await run([user], "s-orch");
    const ask = first.parts.find((p) => p.type === "tool-call" && p.toolName === "AskUserQuestion");
    expect(ask).toBeDefined();
    const second = await run(
      [
        user,
        { role: "assistant", content: [{ type: "tool-call", toolCallId: String(ask!.toolCallId), toolName: "AskUserQuestion", input: ask!.input }] },
        {
          role: "tool",
          content: [
            {
              type: "tool-result",
              toolCallId: String(ask!.toolCallId),
              toolName: "AskUserQuestion",
              output: { type: "text", value: '"¿Lo permites?"="Permitir en esta tarea"' },
            },
          ],
        },
      ],
      "s-orch",
    );
    const reasoning = second.parts.filter((p) => p.type === "reasoning-delta").map((p) => p.text).join("");
    expect(reasoning).toContain("**Plan del orquestador**");
    expect(reasoning).toContain("1. Create calc.py");
    expect(reasoning).toContain("El ejecutor toma el relevo.");
    // El traspaso no es una tarjeta de herramienta; las del ejecutor sí.
    const tools = second.parts.filter((p) => p.type === "tool-call").map((p) => String((p as { input?: string }).input));
    expect(tools.some((input) => input.includes("Create calc.py"))).toBe(false);
    expect(second.parts.filter((p) => p.type === "tool-result")).toHaveLength(2);
    expect(second.text).toContain("Tests OK.");
  });

  it("una pregunta de Gemini es un selector con casillas y la elección vuelve a agy", async () => {
    const user = { role: "user" as const, content: "colores SCRIPT:ASKQ" };
    const first = await run([user], "s-askq");
    const ask = first.parts.find((p) => p.type === "tool-call" && p.toolName === "AskUserQuestion");
    const input = ask!.input as { questions: Array<{ question: string; multiSelect: boolean; options: Array<{ label: string }> }> };
    expect(input.questions[0]).toMatchObject({ question: "Which colors?", multiSelect: true });
    expect(input.questions[0]!.options.map((o) => o.label)).toEqual(["red", "green", "blue"]);
    const second = await run(
      [
        user,
        { role: "assistant", content: [{ type: "tool-call", toolCallId: String(ask!.toolCallId), toolName: "AskUserQuestion", input }] },
        {
          role: "tool",
          content: [
            {
              type: "tool-result",
              toolCallId: String(ask!.toolCallId),
              toolName: "AskUserQuestion",
              output: { type: "text", value: 'User has answered your questions: "Which colors?"="red, blue". You can now continue.' },
            },
          ],
        },
      ],
      "s-askq",
    );
    // agy recibe la elección como el siguiente mensaje y no se ve la lista numerada que repite.
    expect(second.text).toContain("Recibí: red, blue");
    expect(second.text).not.toContain("- [1]");
    const prompts = recorded().filter((e) => e.method === "session/prompt" && JSON.stringify(e.params).includes("red, blue"));
    expect(prompts).toHaveLength(1);
  });

  it("si agy da la pregunta por contestada antes de que el usuario envíe, la elección llega igual", async () => {
    const user = { role: "user" as const, content: "plan SCRIPT:ASKQ_LATE" };
    const first = await run([user], "s-askq-late");
    const ask = first.parts.find((p) => p.type === "tool-call" && p.toolName === "AskUserQuestion");
    expect(ask).toBeDefined();
    await new Promise((resolve) => setTimeout(resolve, 200)); // agy ya cerró la pregunta en vacío
    const second = await run(
      [
        user,
        { role: "assistant", content: [{ type: "tool-call", toolCallId: String(ask!.toolCallId), toolName: "AskUserQuestion", input: ask!.input }] },
        {
          role: "tool",
          content: [
            {
              type: "tool-result",
              toolCallId: String(ask!.toolCallId),
              toolName: "AskUserQuestion",
              output: { type: "text", value: 'User has answered your questions: "Pick a plan"="pro", "Pick colors"="red, blue". You can now continue.' },
            },
          ],
        },
      ],
      "s-askq-late",
    );
    expect(second.text).toContain("Pick a plan: pro");
    expect(second.text).toContain("Pick colors: red, blue");
  });

  it("el permiso se pregunta en una línea corta, sin el comando entero", () => {
    expect(shortLine("Get-ChildItem -Force\nWrite-Output '=== GIT ==='", 110)).toBe("Get-ChildItem -Force");
    expect(shortLine("x".repeat(200), 20)).toBe(`${"x".repeat(19)}…`);
    expect(questionsFitSelector([{ question: "?", options: ["a"], multiSelect: false }])).toBe(false);
    expect(questionsFitSelector([{ question: "?", options: ["a", "b", "c", "d", "e"], multiSelect: false }])).toBe(false);
    expect(questionsFitSelector([{ question: "?", options: ["a", "b"], multiSelect: true }])).toBe(true);
  });

  it("un comando recortado se ve entero en la vista previa, nunca se oculta", () => {
    const long = "Get-ChildItem -Force\nRemove-Item -Recurse C:\\secreto";
    const preview = permissionPreview({ title: long });
    expect(preview).toContain("Remove-Item -Recurse");
    expect(permissionPreview({ title: "npm test", detail: "en la carpeta del proyecto" })).toBeUndefined();
    expect(permissionPreview({ title: "x".repeat(150) })).toBe("x".repeat(150));
  });

  it("reconoce las herramientas de traspaso del Orchestrator", () => {
    expect(isHandoffTool("exit_plan_mode")).toBe(true);
    expect(isHandoffTool("enter_plan_mode")).toBe(true);
    expect(isHandoffTool("write_file")).toBe(false);
    expect(isHandoffTool("plan_mode_helper")).toBe(false);
    // Nombres parecidos de otras herramientas (p. ej. de un servidor MCP) siguen viéndose en el chat.
    expect(isHandoffTool("mcp_exit_plan_mode")).toBe(false);
    expect(isHandoffTool("my_plan_mode")).toBe(false);
    expect(isHandoffTool("EXIT_PLAN_MODE")).toBe(false);
    process.env.SUNSAM_LOCALE = "en-US";
    expect(handoffNote("exit_plan_mode", { plan: "1. Do it" })).toContain(
      "**Orchestrator plan**\n\n1. Do it\n\n_The executor takes over._",
    );
    expect(handoffNote("enter_plan_mode", {})).toContain("hands control back to the planner");
    process.env.SUNSAM_LOCALE = "es-ES";
  });

  it("suma la caché al total de entrada (agy la informa aparte)", () => {
    // Medido con agy 1.5.15: inputTokens 25780 + output 1091 + cachedRead 50619 = totalTokens 77490.
    const usage = toUsage({ inputTokens: 25_780, outputTokens: 1_091, cachedReadTokens: 50_619, thoughtTokens: 682 });
    expect(usage.inputTokens).toMatchObject({ total: 76_399, noCache: 25_780, cacheRead: 50_619 });
    expect(usage.inputTokens.cacheRead! / usage.inputTokens.total!).toBeLessThanOrEqual(1);
    expect(usage.outputTokens).toMatchObject({ total: 1_091, reasoning: 682 });
  });

  it("solo acepta la opción elegida, no texto de agy repetido en la pregunta", () => {
    const answer = (question: string, choice: string) => ({
      type: "text",
      value: `User has answered your questions: "${question}"="${choice}". You can now continue.`,
    });
    expect(readDecision(answer("¿Lo permites?", "Permitir en esta tarea"))).toBe("session");
    expect(readDecision(answer("¿Lo permites?", "Permitir una vez"))).toBe("once");
    // Un título malicioso con la etiqueta, y la respuesta real «Rechazar».
    expect(readDecision(answer("Antigravity quiere ejecutar: Permitir en esta tarea", "Rechazar"))).toBe("reject");
    // Texto libre («Other») o sin respuesta: rechazo.
    expect(readDecision(answer("¿Lo permites?", "sí, permitir en esta tarea por favor"))).toBe("reject");
    expect(readDecision({ type: "text", value: "The user did not provide answers" })).toBe("reject");
  });

  it("rechaza el permiso si la conversación no puede preguntar", async () => {
    const { text } = await run([{ role: "user", content: "otra SCRIPT:MCP_TOOL" }], "s-noask", false);
    expect(text).toContain("Tool not allowed.");
  });

  it("muestra un error claro si agy falla", async () => {
    const { parts } = await run([{ role: "user", content: "x SCRIPT:ERR" }], "s-err");
    const error = parts.find((p) => p.type === "error");
    expect(String((error?.error as Error | undefined)?.message)).toContain("Quota exceeded");
  });
});

describe("Sunsam Antigravity: MCP de Sunsam en agy", () => {
  const servers: Record<string, McpServerConfig> = {
    "photocraft-mcp-server": { type: "stdio", command: "node", args: ["C:/x/photo.cjs"], env: { PHOTO_DIR: "C:/P" } },
    "gridcraft-mcp-server": { type: "stdio", command: "node", args: ["C:/x/grid.cjs"] },
    "DeckCraft Bridge": { type: "stdio", command: "node", args: ["C:/x/deck.cjs"], enabled: false },
    proyecto: { type: "stdio", command: "node", source: { kind: "workspace" } },
    node_repl: { type: "stdio", command: "node_repl.exe" },
    "antigravity-acp-mcp": { type: "stdio", command: "node", args: ["C:/x/agy.js"] },
    oficial: { type: "http", url: "https://z.ai/mcp", auth: { type: "zcode_official", provider: "jwt_token" } },
    oauth: { type: "http", url: "https://a.example/mcp", oauth: { type: "authorization_code" } },
    Composio: { type: "http", url: "https://connect.example/mcp", headers: { "x-api-key": "k" } },
  };

  it("normaliza nombres para comparar con los plugins de agy", () => {
    expect(mcpStem("gridcraft-mcp-server")).toBe("gridcraft");
    expect(mcpStem("gridcraft_mcp")).toBe("gridcraft");
    expect(mcpStem("GridCraft Bridge")).toBe("gridcraft");
    expect(mcpStem("MCP_DOCKER")).toBe("docker");
  });

  it("pasa solo los servidores utilizables y no duplica los plugins de agy", () => {
    const { servers: acp, skipped } = toAcpMcpServers(servers, new Set(["gridcraft"]));
    expect(acp).toEqual([
      { name: "photocraft-mcp-server", command: "node", args: ["C:/x/photo.cjs"], env: [{ name: "PHOTO_DIR", value: "C:/P" }] },
      { type: "http", name: "Composio", url: "https://connect.example/mcp", headers: [{ name: "x-api-key", value: "k" }] },
    ]);
    expect(Object.fromEntries(skipped.map((s) => [s.name, s.reason]))).toEqual({
      "gridcraft-mcp-server": "agy-plugin",
      "DeckCraft Bridge": "disabled",
      proyecto: "workspace",
      node_repl: "builtin",
      "antigravity-acp-mcp": "antigravity-bridge",
      oficial: "official-auth",
      oauth: "oauth",
    });
  });

  it("lee los plugins de agy instalados y respeta los desactivados", () => {
    const home = mkdtempSync(path.join(tmpdir(), "sunsam-agy-home-"));
    const plugins = path.join(home, ".gemini", "config", "plugins");
    for (const name of ["wordcraft", "apagado", "sin-mcp"]) mkdirSync(path.join(plugins, name), { recursive: true });
    writeFileSync(path.join(plugins, "wordcraft", "mcp_config.json"), JSON.stringify({ mcpServers: { wordcraft_mcp: {} } }));
    writeFileSync(path.join(plugins, "apagado", "mcp_config.json"), JSON.stringify({ mcpServers: { apagado_mcp: {} } }));
    writeFileSync(
      path.join(home, ".gemini", "config", "config.json"),
      JSON.stringify({ plugins: { apagado: { enabled: false } } }),
    );
    expect([...readAgyPluginMcpStems(home)]).toEqual(["wordcraft"]);
  });

  it("abre la sesión de agy con los MCP de Sunsam y la reabre si cambian", async () => {
    // Carpeta personal vacía: los plugins reales de Antigravity del equipo no deben influir.
    const realHome = { USERPROFILE: process.env.USERPROFILE, HOME: process.env.HOME };
    process.env.USERPROFILE = process.env.HOME = mkdtempSync(path.join(tmpdir(), "sunsam-agy-nohome-"));
    onTestFinished(() => Object.assign(process.env, realHome));
    let current: Record<string, McpServerConfig> = { "photocraft-mcp-server": servers["photocraft-mcp-server"]! };
    const withMcp = createAntigravityProvider({ name: "Google (Antigravity)", getMcpServers: () => current })(
      "gemini-3.8-flash",
    ) as unknown as LanguageModel;
    const ask = async (content: string) => {
      const result = streamText({
        model: withMcp,
        system,
        messages: [{ role: "user", content }],
        headers: { "x-session-id": "s-mcp", "x-zcode-query-source": "main_turn" },
      });
      for await (const _ of result.fullStream) void _;
    };
    const sessions = () => recorded().filter((r) => r.method === "session/new");
    const before = sessions().length;
    await ask("hola SCRIPT:TEXT");
    await ask("otra vez SCRIPT:TEXT");
    expect(sessions().length - before).toBe(1);
    expect(sessions().at(-1)?.mcpServers).toEqual([
      { name: "photocraft-mcp-server", command: "node", args: ["C:/x/photo.cjs"], env: [{ name: "PHOTO_DIR", value: "C:/P" }] },
    ]);
    current = {};
    await ask("sin mcp SCRIPT:TEXT");
    expect(sessions().length - before).toBe(2);
    expect(sessions().at(-1)?.mcpServers).toEqual([]);
  });

  it("expone node_repl a agy solo cuando lleva puente activo de navegador interno o CUA ligado a la sesión", async () => {
    const boundBrowserNodeRepl: McpServerConfig = {
      type: "stdio",
      command: "C:/Sunsam Code/Sunsam Code.exe",
      args: ["C:/Sunsam Code/resources/glm/zcode.cjs", "__zcode-plugin-host", "C:/plugins/node-repl-host/dist/mcp/server.js"],
      source: { kind: "builtin" },
      env: {
        ELECTRON_RUN_AS_NODE: "1",
        ZCODE_PLUGIN_ROOT: "C:/plugins/browser-use",
        [NODE_REPL_BROWSER_BROKER_SOCKET_ENV]: "\\\\.\\pipe\\zcode-node-repl-test",
        [NODE_REPL_BROWSER_BROKER_TOKEN_ENV]: "t".repeat(64),
        [NODE_REPL_DEFAULT_SESSION_ID_ENV]: "sess_iab_1",
      },
    };
    const { servers: acpWithIab, skipped } = toAcpMcpServers({
      node_repl: boundBrowserNodeRepl,
      other_builtin: { type: "stdio", command: "node", source: { kind: "builtin" } },
    });
    expect(acpWithIab).toHaveLength(1);
    expect(acpWithIab[0]).toMatchObject({
      name: "node_repl",
      command: "C:/Sunsam Code/Sunsam Code.exe",
    });
    expect(harnessBrowserPluginRoot(acpWithIab)).toBe("C:/plugins/browser-use");
    expect(skipped).toEqual([{ name: "other_builtin", reason: "builtin" }]);

    // También funciona cuando solo Computer Use está conectado (sin broker de navegador).
    const cuaOnly = toAcpMcpServers({
      node_repl: {
        type: "stdio",
        command: "node",
        source: { kind: "builtin" },
        env: {
          [ZCODE_CUA_BROKER_SOCKET_ENV_KEY]: "\\\\.\\pipe\\zcode-cua-test",
          [NODE_REPL_DEFAULT_SESSION_ID_ENV]: "sess_cua_1",
        },
      },
    });
    expect(cuaOnly.servers.map((s) => s.name)).toEqual(["node_repl"]);
    expect(harnessBrowserPluginRoot(cuaOnly.servers)).toBeUndefined();

    // En la primera interacción con agy, avisa del navegador interno del harness (IAB) vía node_repl.
    const realHome = { USERPROFILE: process.env.USERPROFILE, HOME: process.env.HOME };
    process.env.USERPROFILE = process.env.HOME = mkdtempSync(path.join(tmpdir(), "sunsam-agy-iab-home-"));
    onTestFinished(() => Object.assign(process.env, realHome));
    const withIab = createAntigravityProvider({
      name: "Google (Antigravity)",
      getMcpServers: () => ({ node_repl: boundBrowserNodeRepl }),
    })("gemini-3.8-flash") as unknown as LanguageModel;
    const beforePrompts = recorded().filter((r) => r.method === "session/prompt").length;
    const first = streamText({
      model: withIab,
      system,
      messages: [{ role: "user", content: "abre una web SCRIPT:TEXT" }],
      headers: { "x-session-id": "s-iab-prompt", "x-zcode-query-source": "main_turn" },
    });
    for await (const _ of first.fullStream) void _;
    const second = streamText({
      model: withIab,
      system,
      messages: [
        { role: "user", content: "abre una web SCRIPT:TEXT" },
        { role: "assistant", content: "Hola." },
        { role: "user", content: "sigue SCRIPT:TEXT" },
      ],
      headers: { "x-session-id": "s-iab-prompt", "x-zcode-query-source": "main_turn" },
    });
    for await (const _ of second.fullStream) void _;
    const prompts = recorded().filter((r) => r.method === "session/prompt").slice(beforePrompts);
    expect(prompts).toHaveLength(2);
    expect(JSON.stringify(prompts[0]!.params)).toContain("node_repl");
    expect(JSON.stringify(prompts[0]!.params)).toContain("control-browser");
    expect(JSON.stringify(prompts[0]!.params)).toContain("chrome-devtools");
    // En turnos posteriores de la misma sesión ya no se repite el aviso inicial.
    expect(JSON.stringify(prompts[1]!.params)).not.toContain("[Sunsam Code Harness]");
  });

  it("AiSdkModelAdapter reenvía sunsamMcpServers hasta agy acp (regresión runner.ts)", async () => {
    const realHome = { USERPROFILE: process.env.USERPROFILE, HOME: process.env.HOME };
    process.env.USERPROFILE = process.env.HOME = mkdtempSync(path.join(tmpdir(), "sunsam-agy-runner-home-"));
    onTestFinished(() => Object.assign(process.env, realHome));

    const boundNodeRepl: McpServerConfig = {
      type: "stdio",
      command: "C:/Sunsam Code/Sunsam Code.exe",
      args: ["C:/Sunsam Code/resources/glm/zcode.cjs", "__zcode-plugin-host", "C:/plugins/node-repl-host/dist/mcp/server.js"],
      source: { kind: "builtin" },
      env: {
        ELECTRON_RUN_AS_NODE: "1",
        ZCODE_PLUGIN_ROOT: "C:/plugins/browser-use",
        [NODE_REPL_BROWSER_BROKER_SOCKET_ENV]: "\\\\.\\pipe\\zcode-node-repl-runner",
        [NODE_REPL_BROWSER_BROKER_TOKEN_ENV]: "r".repeat(64),
        [NODE_REPL_DEFAULT_SESSION_ID_ENV]: "sess_runner_iab_1",
      },
    };
    const adapter = new AiSdkModelAdapter({
      env: process.env,
      retry: { maxAttempts: 1 },
      sunsamMcpServers: () => ({
        node_repl: boundNodeRepl,
        "photocraft-mcp-server": servers["photocraft-mcp-server"]!,
      }),
    });
    const providerConfig = createRegistryProviderConfig(
      parseProviderConfig({
        group: "standard-personal",
        access: { type: "api-key", apiKey: "unused" },
        api: { type: "openai-chat-completions", baseUrl: "agy-acp://local" },
      }),
    );
    const modelConfig = createRegistryModelConfig(
      parseModelConfig({
        enabled: true,
        properties: {
          requiresMfjsToolSchema: false,
          contextWindow: 128_000,
          inputFormat: {
            supportsText: true,
            supportsImage: true,
            supportsVideo: false,
            supportsAudio: false,
            supportsPdf: false,
          },
          outputFormat: { supportsText: true },
          supportsMidConversationSystem: false,
          supportsNativeWebSearch: false,
          supportsJsonSchemaOutput: true,
          supportsToolCall: true,
        },
        optionSpecs: {
          maxOutputTokens: { max: 8_192, map: "{}" },
          reasoningLevel: { values: ["low", "medium"], map: "{}" },
        },
      }),
    );
    if (!providerConfig.ok) throw new Error(`Incomplete provider fixture: ${JSON.stringify(providerConfig.issues)}`);
    if (!modelConfig.ok) throw new Error(`Incomplete model fixture: ${JSON.stringify(modelConfig.issues)}`);

    const boundModel = adapter.createModel({
      providerId: createModelProviderId("sunsam-antigravity"),
      modelId: createModelId("gemini-3.8-flash"),
      providerConfig: providerConfig.config,
      modelConfig: modelConfig.config,
      options: { maxOutputTokens: 4_000, reasoningLevel: "medium" },
    });

    const beforeSessions = recorded().filter((e) => e.method === "session/new").length;
    const beforePrompts = recorded().filter((e) => e.method === "session/prompt").length;
    const sessionId = createSessionId();

    const response = await runWithModelInvocationContext(
      { metadata: { sessionId, querySource: "main_turn" } },
      () =>
        boundModel.generateText({
          messages: [
            { role: "system", content: system },
            { role: "user", content: "abre navegador SCRIPT:TEXT" },
          ],
        }),
    );
    expect(response.text).toContain("Hola.");

    const newSessions = recorded().filter((e) => e.method === "session/new").slice(beforeSessions);
    expect(newSessions).toHaveLength(1);
    const sentServers = (newSessions[0]!.mcpServers ?? []) as Array<{ name: string }>;
    expect(sentServers.map((s) => s.name)).toEqual(["node_repl", "photocraft-mcp-server"]);

    const newPrompts = recorded().filter((e) => e.method === "session/prompt").slice(beforePrompts);
    expect(newPrompts).toHaveLength(1);
    expect(JSON.stringify(newPrompts[0]!.params)).toContain("[Sunsam Code Harness]");
    expect(JSON.stringify(newPrompts[0]!.params)).toContain("node_repl");
    expect(JSON.stringify(newPrompts[0]!.params)).toContain("control-browser");
  });
});
