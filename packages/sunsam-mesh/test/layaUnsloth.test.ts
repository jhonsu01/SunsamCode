// Router Laya servido por la Decision API de Unsloth Studio: envía clave y modelo, y cae a la heurística.
import assert from "node:assert/strict";
import test from "node:test";
import { LayaClassifier } from "../src/adapters/layaClassifier.js";
import { DEFAULT_HEURISTIC_WEIGHTS, extractRequestFeatures } from "../src/domain/complexity.js";
import { parseMeshConfig } from "../src/domain/config.js";

const features = extractRequestFeatures("openai-chat", {
  model: "sunsam-auto",
  messages: [{ role: "user", content: "rename variable x to count" }],
});
const logger = { debug() {}, info() {}, warn() {}, error() {} };

test("acepta router.laya.model en la configuración", () => {
  const config = parseMeshConfig({ router: { classifier: "laya", laya: { url: "http://localhost:8888/", apiKey: "sk-unsloth-k", model: "laya-english" } } });
  assert.deepEqual(config.router.laya, { url: "http://localhost:8888", apiKey: "sk-unsloth-k", model: "laya-english", timeoutMs: 1500 });
});

test("Laya de Unsloth: envía modelo y clave, y lee route.probabilities.local", async () => {
  const original = globalThis.fetch;
  let sent: { url: string; auth?: string; body: Record<string, unknown> } | undefined;
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    sent = { url, auth: (init.headers as Record<string, string>).authorization, body: JSON.parse(String(init.body)) };
    return new Response(JSON.stringify({ model: "laya-english", answers: { route: { type: "choice", choice: "local", probabilities: { local: 0.83, swarm: 0.17 } } } }));
  }) as typeof fetch;
  try {
    const classifier = new LayaClassifier(
      { url: "http://localhost:8888", apiKey: "sk-unsloth-k", model: "laya-english", timeoutMs: 1000, heuristicBias: 0, heuristicWeights: DEFAULT_HEURISTIC_WEIGHTS },
      logger,
    );
    const result = await classifier.classify(features);
    assert.deepEqual(result, { pLocal: 0.83, classifier: "laya" });
    assert.equal(sent?.url, "http://localhost:8888/v1/systemone");
    assert.equal(sent?.auth, "Bearer sk-unsloth-k");
    assert.equal(sent?.body.model, "laya-english");
    assert.ok(sent?.body.questions && sent.body.state);
  } finally {
    globalThis.fetch = original;
  }
});

test("sin modelo no envía el campo (servidor laya[serve] original)", async () => {
  const original = globalThis.fetch;
  let body: Record<string, unknown> = {};
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    body = JSON.parse(String(init.body));
    return new Response("nope", { status: 503 });
  }) as typeof fetch;
  try {
    const classifier = new LayaClassifier(
      { url: "http://127.0.0.1:8000", timeoutMs: 1000, heuristicBias: 0, heuristicWeights: DEFAULT_HEURISTIC_WEIGHTS },
      logger,
    );
    const result = await classifier.classify(features);
    assert.equal(result.classifier, "heuristic-fallback");
    assert.equal("model" in body, false);
  } finally {
    globalThis.fetch = original;
  }
});
