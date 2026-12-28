// Sunsam: prueba contra el `agy` real y la cuenta de Google del usuario. Gasta cuota:
// solo corre con SUNSAM_AGY_LIVE=1. Responde «Permitir una vez» a cada permiso, como haría el usuario.
import { randomUUID } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { jsonSchema, streamText, tool, type LanguageModel, type ModelMessage } from "ai";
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
import {
  NODE_REPL_BROWSER_BROKER_SOCKET_ENV,
  NODE_REPL_BROWSER_BROKER_TOKEN_ENV,
  NODE_REPL_DEFAULT_SESSION_ID_ENV,
  NODE_REPL_DEFAULT_WORKSPACE_KEY_ENV,
  NODE_REPL_DEFAULT_WORKSPACE_PATH_ENV,
} from "@zcode/shared";
import { AiSdkModelAdapter } from "../src/model/runner.js";
import {
  closeAllAntigravityConversations,
  createAntigravityProvider,
} from "../src/model/sunsam-antigravity/language-model.js";

afterAll(() => closeAllAntigravityConversations());

const askTool = tool({
  description: "ask",
  inputSchema: jsonSchema<Record<string, unknown>>({ type: "object", additionalProperties: true }),
});

describe.runIf(process.env.SUNSAM_AGY_LIVE === "1")("Antigravity live", () => {
  it("lee un archivo con Gemini 3.8 Flash", { timeout: 300_000 }, async () => {
    process.env.SUNSAM_LOCALE = "es-ES";
    const dir = mkdtempSync(path.join(tmpdir(), "sunsam-agy-live-"));
    writeFileSync(path.join(dir, "nota.txt"), "La clave es TULIPAN-77.\n");
    const model = createAntigravityProvider({ name: "Google (Antigravity)", reasoningLevel: "low" })(
      process.env.SUNSAM_AGY_MODEL ?? "gemini-3.8-flash",
    ) as unknown as LanguageModel;
    const sessionId = `live-${Date.now()}`;
    const messages: ModelMessage[] = [
      { role: "user", content: "Lee nota.txt de la carpeta de trabajo y responde solo con la clave. No modifiques nada." },
    ];
    let text = "";
    const kinds: string[] = [];
    for (let round = 0; round < 4; round += 1) {
      const result = streamText({
        model,
        system: ` - Primary working directory: ${dir}`,
        messages,
        tools: { AskUserQuestion: askTool },
        headers: { "x-session-id": sessionId, "x-zcode-query-source": "main_turn" },
      });
      let ask: { toolCallId: string; input: unknown } | undefined;
      for await (const part of result.fullStream) {
        kinds.push(part.type);
        if (part.type === "text-delta") text += part.text;
        if (part.type === "tool-call") console.log("tool-call", part.toolName, JSON.stringify(part.input).slice(0, 200));
        if (part.type === "tool-result") console.log("tool-result", JSON.stringify(part.output).slice(0, 200));
        if (part.type === "tool-call" && part.toolName === "AskUserQuestion") ask = part;
        if (part.type === "error") console.log("error", part.error);
      }
      console.log(`round ${round} usage`, JSON.stringify(await result.totalUsage));
      if (!ask) break;
      messages.push(
        { role: "assistant", content: [{ type: "tool-call", toolCallId: ask.toolCallId, toolName: "AskUserQuestion", input: ask.input }] },
        {
          role: "tool",
          content: [
            {
              type: "tool-result",
              toolCallId: ask.toolCallId,
              toolName: "AskUserQuestion",
              output: { type: "text", value: '"Permiso"="Permitir una vez"' },
            },
          ],
        },
      );
    }
    console.log("text:", text);
    expect(text).toContain("TULIPAN-77");
    expect(kinds).toContain("tool-result");
  });
});

describe.runIf(process.env.SUNSAM_AGY_LIVE === "1" && process.env.SUNSAM_AGY_ORCH === "1")("Antigravity Orchestrator live", () => {
  it("planifica y ejecuta en el mismo turno", { timeout: 600_000 }, async () => {
    process.env.SUNSAM_LOCALE = "es-ES";
    const dir = mkdtempSync(path.join(tmpdir(), "sunsam-agy-orch-"));
    const model = createAntigravityProvider({ name: "Google (Antigravity)" })(
      process.env.SUNSAM_AGY_MODEL ?? "gemini-pro-orchestrator-neon",
    ) as unknown as LanguageModel;
    const sessionId = `orch-${Date.now()}`;
    const messages: ModelMessage[] = [
      {
        role: "user",
        content:
          "Crea mayus.py con una función mayus(s) que devuelva s en mayúsculas y test_mayus.py con unittest; ejecuta las pruebas con python -m unittest y dime el resultado en una frase.",
      },
    ];
    let text = "";
    let reasoning = "";
    const tools: string[] = [];
    for (let round = 0; round < 6; round += 1) {
      const result = streamText({
        model,
        system: ` - Primary working directory: ${dir}`,
        messages,
        tools: { AskUserQuestion: askTool },
        headers: { "x-session-id": sessionId, "x-zcode-query-source": "main_turn" },
      });
      let ask: { toolCallId: string; input: unknown } | undefined;
      for await (const part of result.fullStream) {
        if (part.type === "text-delta") text += part.text;
        if (part.type === "reasoning-delta") reasoning += part.text;
        if (part.type === "tool-call" && part.toolName !== "AskUserQuestion") tools.push(part.toolName);
        if (part.type === "tool-call" && part.toolName === "AskUserQuestion") ask = part;
        if (part.type === "error") console.log("error", part.error);
      }
      console.log(`round ${round} usage`, JSON.stringify(await result.totalUsage));
      if (!ask) break;
      messages.push(
        { role: "assistant", content: [{ type: "tool-call", toolCallId: ask.toolCallId, toolName: "AskUserQuestion", input: ask.input }] },
        {
          role: "tool",
          content: [
            {
              type: "tool-result",
              toolCallId: ask.toolCallId,
              toolName: "AskUserQuestion",
              output: { type: "text", value: '"Permiso"="Permitir en esta tarea"' },
            },
          ],
        },
      );
    }
    console.log("tools:", tools.join(", "));
    console.log("reasoning (plan):", reasoning.slice(reasoning.indexOf("**Plan")).slice(0, 900));
    console.log("text:", text);
    expect(reasoning).toContain("**Plan del orquestador**");
    expect(tools).not.toContain("exit_plan_mode");
    expect(text.length).toBeGreaterThan(0);
  });
});

describe.runIf(process.env.SUNSAM_AGY_LIVE === "1" && process.env.SUNSAM_AGY_IAB === "1")(
  "Antigravity IAB via AiSdkModelAdapter live",
  () => {
    it("AiSdkModelAdapter -> agy.exe -> node_repl -> browser broker IAB", { timeout: 300_000 }, async () => {
      const winUnpacked = path.resolve(import.meta.dirname, "../../../../../packages/desktop/dist/win-unpacked");
      const electronExe = path.join(winUnpacked, "Sunsam Code.exe");
      const zcodeCjs = path.join(winUnpacked, "resources", "glm", "zcode.cjs");
      const nodeReplServer = path.join(
        winUnpacked,
        "resources",
        "glm",
        "packages",
        "node-repl-host",
        "dist",
        "mcp",
        "server.js",
      );
      const browserPluginRoot = path.join(winUnpacked, "resources", "glm", "packages", "browser-use-plugin");
      const cwd = mkdtempSync(path.join(tmpdir(), "sunsam-agy-iab-live-"));
      const pipePath = `\\\\.\\pipe\\zcode-live-runner-e2e-${randomUUID()}`;
      const token = "c".repeat(64);
      const sessionId = createSessionId();
      const brokerLog: Array<Record<string, unknown>> = [];

      const broker = createServer((socket) => {
        let buf = "";
        socket.on("data", (chunk) => {
          buf += chunk.toString("utf8");
          const nl = buf.indexOf("\n");
          if (nl < 0) return;
          const req = JSON.parse(buf.slice(0, nl)) as Record<string, unknown>;
          brokerLog.push({ op: req.op, sessionId: req.sessionId, runtimeScope: req.runtimeScope });
          socket.end(
            `${JSON.stringify({
              id: req.id,
              ok: true,
              browsers: [{ id: "iab", type: "iab", generation: 1, name: "In-App Browser", capabilities: {} }],
            })}\n`,
          );
        });
      });
      await new Promise<void>((r) => broker.listen(pipePath, r));

      const boundNodeRepl: McpServerConfig = {
        type: "stdio",
        command: electronExe,
        args: [zcodeCjs, "__zcode-plugin-host", nodeReplServer],
        source: { kind: "builtin" },
        env: {
          ELECTRON_RUN_AS_NODE: "1",
          ZCODE_PLUGIN_ROOT: browserPluginRoot,
          [NODE_REPL_BROWSER_BROKER_SOCKET_ENV]: pipePath,
          [NODE_REPL_BROWSER_BROKER_TOKEN_ENV]: token,
          [NODE_REPL_DEFAULT_SESSION_ID_ENV]: sessionId,
          [NODE_REPL_DEFAULT_WORKSPACE_PATH_ENV]: cwd,
          [NODE_REPL_DEFAULT_WORKSPACE_KEY_ENV]: cwd,
        },
      };
      const adapter = new AiSdkModelAdapter({
        env: process.env,
        retry: { maxAttempts: 1 },
        sunsamMcpServers: () => ({ node_repl: boundNodeRepl }),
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

      const model = adapter.createModel({
        providerId: createModelProviderId("sunsam-antigravity"),
        modelId: createModelId(process.env.SUNSAM_AGY_MODEL ?? "gemini-4-hydrogen"),
        providerConfig: providerConfig.config,
        modelConfig: modelConfig.config,
        options: { maxOutputTokens: 4_000, reasoningLevel: "low" },
      });

      const askDef = {
        name: "AskUserQuestion",
        description: "Ask the user",
        inputSchema: { type: "object" as const, additionalProperties: true },
      };

      try {
        const messages: Array<Record<string, unknown>> = [
          { role: "system", content: `# Environment\n - Primary working directory: ${cwd}\n - Platform: win32` },
          {
            role: "user",
            content:
              "Comprueba si tienes acceso al navegador interno del harness: usa node_repl js para llamar await agent.browsers.list() y responde solo con el id y nombre del navegador.",
          },
        ];
        let finalText = "";
        for (let round = 0; round < 5; round++) {
          const res = await runWithModelInvocationContext(
            { metadata: { sessionId, querySource: "main_turn" } },
            () =>
              model.generateText({
                messages: messages as never,
                tools: [askDef] as never,
              }),
          );
          if (res.text) finalText += res.text;
          const ask = res.toolCalls.find((t) => t.name === "AskUserQuestion");
          if (!ask) break;
          messages.push(
            { role: "assistant", content: "", toolCalls: [ask] },
            {
              role: "tool",
              toolCallId: ask.id,
              toolName: "AskUserQuestion",
              content: 'User has answered your questions: "¿Lo permites?"="Permitir en esta tarea". You can now continue.',
            },
          );
        }
        console.log("LIVE FINAL TEXT:", finalText);
        console.log("LIVE BROKER LOG:", JSON.stringify(brokerLog));
        expect(brokerLog).toContainEqual(expect.objectContaining({ op: "list", sessionId, runtimeScope: "main" }));
        expect(finalText.toLowerCase()).toContain("iab");
      } finally {
        closeAllAntigravityConversations();
        broker.close();
      }
    });
  },
);
