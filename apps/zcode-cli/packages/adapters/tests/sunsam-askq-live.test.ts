// Sunsam: pregunta real de Gemini (ask_question) → selector → respuesta. Gasta cuota: solo con SUNSAM_AGY_LIVE=1.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { jsonSchema, streamText, tool, type LanguageModel, type ModelMessage } from "ai";
import { closeAllAntigravityConversations, createAntigravityProvider } from "../src/model/sunsam-antigravity/language-model.js";

afterAll(() => closeAllAntigravityConversations());
const askTool = tool({ description: "ask", inputSchema: jsonSchema<Record<string, unknown>>({ type: "object", additionalProperties: true }) });

describe.runIf(process.env.SUNSAM_AGY_LIVE === "1")("Antigravity ask_question live", () => {
  it("convierte la pregunta en selector y devuelve la elección", { timeout: 300_000 }, async () => {
    process.env.SUNSAM_LOCALE = "es-ES";
    const dir = mkdtempSync(path.join(tmpdir(), "sunsam-askq-"));
    const model = createAntigravityProvider({ name: "Google (Antigravity)" })("gemini-4-hydrogen") as unknown as LanguageModel;
    const sessionId = `askq-${Date.now()}`;
    const messages: ModelMessage[] = [
      {
        role: "user",
        content:
          "Usa tu herramienta ask_question para preguntarme qué colores prefiero entre rojo, verde y azul (puedo elegir varios). Después responde solo con lo que elegí.",
      },
    ];
    const call = (msgs: ModelMessage[]) =>
      streamText({ model, system: ` - Primary working directory: ${dir}`, messages: msgs, tools: { AskUserQuestion: askTool }, headers: { "x-session-id": sessionId, "x-zcode-query-source": "main_turn" } });
    let ask: { toolCallId: string; input: unknown } | undefined;
    for await (const part of call(messages).fullStream) if (part.type === "tool-call" && part.toolName === "AskUserQuestion") ask = part;
    console.log("pregunta:", JSON.stringify(ask?.input));
    expect(ask).toBeDefined();
    let text = "";
    const answer: ModelMessage[] = [
      ...messages,
      { role: "assistant", content: [{ type: "tool-call", toolCallId: ask!.toolCallId, toolName: "AskUserQuestion", input: ask!.input }] },
      { role: "tool", content: [{ type: "tool-result", toolCallId: ask!.toolCallId, toolName: "AskUserQuestion", output: { type: "text", value: 'User has answered your questions: "x"="rojo, azul". You can now continue.' } }] },
    ];
    for await (const part of call(answer).fullStream) if (part.type === "text-delta") text += part.text;
    console.log("respuesta:", text);
    expect(text.toLowerCase()).toContain("rojo");
    expect(text).not.toContain("- [1]");
  });
});
