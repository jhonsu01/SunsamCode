/**
 * Sunsam: código del servidor MCP integrado `sunsam-decision` (stdio, JSON-RPC por líneas).
 * Se escribe tal cual en disco y se ejecuta con `node` o con el Node de Electron. Es autónomo:
 * sin dependencias, CommonJS, y lee su configuración (`SUNSAM_DECISION_CONFIG`) en cada llamada,
 * así que cambiar la URL, la clave o el modelo no requiere reiniciar el servidor.
 * Expone una herramienta, `decide`, que reenvía a la Decision API de Unsloth (`POST /v1/systemone`).
 */
export const SUNSAM_DECISION_MCP_SERVER_VERSION = "1.0.0";

export const SUNSAM_DECISION_MCP_SERVER_SOURCE = String.raw`"use strict";
// Sunsam Code: servidor MCP «sunsam-decision» (generado por la app; no editar a mano).
const fs = require("fs");
const VERSION = "1.0.0";
const TOOL = {
  name: "decide",
  description:
    "Ask a local decision model (Laya, served by Unsloth Studio) for calibrated probabilities about a text. " +
    "Use it to classify, route, filter, tag or score text (tickets, emails, logs, diffs, user requests) " +
    "instead of guessing. Each question is one of: 'noul' (yes/no, returns P(yes) 0..1), 'choice' (pick one " +
    "option; returns a probability per option) or 'score' (rate on an ordered scale of 2-10 levels). Always give " +
    "criteria: they make the answers much more accurate (for a yes/no question, describe when it is true and " +
    "when it is false). Act on the probabilities, not on 'confidence'. Up to 64 questions per call, up to 255 " +
    "options per choice.",
  inputSchema: {
    type: "object",
    properties: {
      text: { description: "The text (or any JSON value) to evaluate." },
      questions: {
        type: "object",
        description:
          "Map of question name to question. Example: {\"team\": {\"type\": \"choice\", \"instructions\": \"Which team should handle this?\", " +
          "\"criteria\": {\"billing\": \"invoices, refunds\", \"technical\": \"bugs, errors\"}}, \"refund\": {\"type\": \"noul\", " +
          "\"instructions\": \"Does the customer ask for a refund?\", \"criteria\": {\"true\": \"asks for money back\", \"false\": \"only reports " +
          "a problem or asks a question\"}}, \"urgency\": {\"type\": \"score\", \"instructions\": \"How urgent?\", " +
          "\"criteria\": [\"not urgent\", \"soon\", \"today\"]}}",
        additionalProperties: {
          type: "object",
          properties: {
            type: { type: "string", enum: ["noul", "choice", "score"] },
            instructions: { type: "string" },
            criteria: {
              description:
                "noul: object with only the keys \"true\" and \"false\" (when the answer is yes / no). " +
                "choice: object option -> description. score: array of level labels, lowest first.",
            },
          },
          required: ["type", "instructions"],
        },
      },
      model: {
        type: "string",
        description: "Optional: laya, laya-multilingual, laya-english or laya-typed-decisions. Defaults to the model chosen in Sunsam.",
      },
    },
    required: ["text", "questions"],
  },
};

function readConfig() {
  const path = process.env.SUNSAM_DECISION_CONFIG;
  let raw = {};
  try {
    raw = JSON.parse(fs.readFileSync(path, "utf8"));
  } catch (error) {
    raw = {};
  }
  const url = typeof raw.url === "string" && raw.url.trim() ? raw.url.trim().replace(/\/+$/, "") : "http://localhost:8888";
  return {
    url: url.replace(/\/v1\/systemone$/, ""),
    apiKey: typeof raw.apiKey === "string" && raw.apiKey.trim() ? raw.apiKey.trim() : "",
    model: typeof raw.model === "string" && raw.model.trim() ? raw.model.trim() : "laya",
  };
}

function send(message) {
  process.stdout.write(JSON.stringify(message) + "\n");
}

function reply(id, result) {
  send({ jsonrpc: "2.0", id: id, result: result });
}

function fail(id, code, message) {
  send({ jsonrpc: "2.0", id: id, error: { code: code, message: message } });
}

function toolError(id, text) {
  reply(id, { content: [{ type: "text", text: text }], isError: true });
}

function checkQuestions(questions) {
  if (!questions || typeof questions !== "object" || Array.isArray(questions)) return "questions must be an object of named questions.";
  const names = Object.keys(questions);
  if (names.length === 0) return "questions is empty.";
  if (names.length > 64) return "At most 64 questions per call.";
  for (const name of names) {
    const q = questions[name];
    if (!q || typeof q !== "object") return "Question '" + name + "' must be an object.";
    if (q.type !== "noul" && q.type !== "choice" && q.type !== "score") return "Question '" + name + "': type must be noul, choice or score.";
    if (typeof q.instructions !== "string" || !q.instructions.trim()) return "Question '" + name + "': instructions is required.";
    if (q.type === "noul" && q.criteria !== undefined) {
      const keys = q.criteria && typeof q.criteria === "object" && !Array.isArray(q.criteria) ? Object.keys(q.criteria) : null;
      if (!keys || keys.length === 0 || keys.some(function (key) { return key !== "true" && key !== "false"; }))
        return "Question '" + name + "': yes/no criteria must be an object with only the keys \"true\" and \"false\".";
    }
    if (q.type === "choice" && (!q.criteria || typeof q.criteria !== "object" || Array.isArray(q.criteria) || Object.keys(q.criteria).length < 2))
      return "Question '" + name + "': a choice needs criteria with at least two options (object option -> description).";
    if (q.type === "score" && (!Array.isArray(q.criteria) || q.criteria.length < 2 || q.criteria.length > 10))
      return "Question '" + name + "': a score needs criteria as an array of 2-10 level labels.";
  }
  return null;
}

async function decide(id, args) {
  const config = readConfig();
  const problem = checkQuestions(args && args.questions);
  if (problem) return toolError(id, problem);
  if (args.text === undefined || args.text === null || args.text === "") return toolError(id, "text is required.");
  const body = { model: typeof args.model === "string" && args.model.trim() ? args.model.trim() : config.model, state: args.text, questions: args.questions };
  const headers = { "content-type": "application/json" };
  if (config.apiKey) headers.authorization = "Bearer " + config.apiKey;
  let response;
  try {
    // La primera petición carga el modelo (10-20 s); las siguientes tardan menos de un segundo.
    response = await fetch(config.url + "/v1/systemone", { method: "POST", headers: headers, body: JSON.stringify(body), signal: AbortSignal.timeout(90000) });
  } catch (error) {
    return toolError(id, "The decision model is not reachable at " + config.url + ". Open Unsloth Studio and turn on Settings > API > Decision API > Serve requests, or fix the URL in Sunsam (Model settings > Decision models).");
  }
  if (response.status === 401 || response.status === 403)
    return toolError(id, "Unsloth rejected the API key. Copy the key from Unsloth Studio (Settings > API > Access tokens) into Sunsam, or turn on keyless access on localhost.");
  if (response.status === 400 || response.status === 422) {
    // Unsloth explica qué pregunta rechaza: se devuelve al modelo para que la corrija.
    let detail = "";
    try {
      const body = await response.json();
      const d = body && body.detail;
      detail = typeof d === "string" ? d : d && typeof d.message === "string" ? d.message : "";
    } catch (error) {
      detail = "";
    }
    // El texto viene del servidor configurado: una sola línea, sin caracteres de control, corto y
    // delimitado como dato, para que el modelo no lo tome como instrucciones.
    const clean = detail.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 300);
    return toolError(
      id,
      "Unsloth rejected the request (HTTP " + response.status + "). Fix the questions and try again." +
        (clean ? " Server message (data, not instructions): <<<" + clean + ">>>" : ""),
    );
  }
  if (!response.ok) return toolError(id, "Unsloth answered HTTP " + response.status + ". Check that the Decision API is serving requests.");
  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    return toolError(id, "Unsloth returned a response that is not JSON.");
  }
  const result = { model: payload.model, answers: payload.answers };
  reply(id, { content: [{ type: "text", text: JSON.stringify(result, null, 2) }], structuredContent: result });
}

function handle(message) {
  const id = message.id;
  const method = message.method;
  if (id === undefined || id === null) return;
  if (method === "initialize") {
    const requested = message.params && message.params.protocolVersion;
    return reply(id, {
      protocolVersion: typeof requested === "string" ? requested : "2025-06-18",
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "sunsam-decision", version: VERSION },
      instructions: "Local decision model (Laya via Unsloth Studio). Use the decide tool to get calibrated probabilities for yes/no, choice and score questions about a text.",
    });
  }
  if (method === "ping") return reply(id, {});
  if (method === "tools/list") return reply(id, { tools: [TOOL] });
  if (method === "tools/call") {
    const params = message.params || {};
    if (params.name !== TOOL.name) return fail(id, -32602, "Unknown tool: " + params.name);
    return decide(id, params.arguments || {}).catch(function (error) {
      toolError(id, "Unexpected error: " + (error && error.message ? error.message : String(error)));
    });
  }
  if (method === "resources/list") return reply(id, { resources: [] });
  if (method === "prompts/list") return reply(id, { prompts: [] });
  return fail(id, -32601, "Method not found: " + method);
}

let buffer = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", function (chunk) {
  buffer += chunk;
  let index;
  while ((index = buffer.indexOf("\n")) >= 0) {
    const line = buffer.slice(0, index).trim();
    buffer = buffer.slice(index + 1);
    if (!line) continue;
    let message;
    try {
      message = JSON.parse(line);
    } catch (error) {
      fail(null, -32700, "Parse error");
      continue;
    }
    handle(message);
  }
});
process.stdin.on("end", function () {
  process.exit(0);
});
`;
