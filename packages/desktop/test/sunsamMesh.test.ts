// Sunsam: panel de Sunsam Mesh. Edita solo router y feedback de mesh.json y lee el estado de la pasarela.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  applySunsamMeshSettings,
  readSunsamMeshSettings,
  validateSunsamMeshSettings,
  type SunsamMeshSettings,
} from "@zcode/shared";

vi.mock("electron", () => ({ ipcMain: { handle: vi.fn() } }));

const { readSunsamMeshStatus, saveSunsamMeshSettings } = await import("../src/main/sunsamMeshIpc.js");

const RAW = {
  server: { host: "0.0.0.0", port: 4242, apiKey: "mesh-key" },
  router: { classifier: "heuristic", threshold: 0.75, stickyTtlMs: 1000, laya: { url: "http://127.0.0.1:8000", timeoutMs: 1500 } },
  peers: [{ id: "pc2", baseUrl: "http://192.168.1.20:8000/v1", tier: "swarm", models: ["qwen"], apiKey: "peer-secret" }],
  feedback: { dataDir: "~/.sunsam/mesh-data", rlcd: { enabled: false, sampleRate: 0.1, reuseServedAsChosen: true } },
};

function settings(patch: Partial<SunsamMeshSettings> = {}): SunsamMeshSettings {
  return { ...readSunsamMeshSettings(RAW), ...patch };
}

describe("Sunsam Mesh panel", () => {
  it("lee las opciones con los valores por defecto de Mesh", () => {
    const read = readSunsamMeshSettings(RAW);
    expect(read).toMatchObject({ threshold: 0.75, classifier: "heuristic", laya: { url: "http://127.0.0.1:8000", timeoutMs: 1500 } });
    expect(read.feedback.byteDistill).toEqual({ enabled: false, sampleRate: 0.05 });
    expect(readSunsamMeshSettings({})).toMatchObject({ threshold: 0.75, classifier: "heuristic" });
  });

  it("aplica router y feedback sin tocar peers, server ni otros campos", () => {
    const next = applySunsamMeshSettings(
      RAW,
      settings({
        threshold: 0.6,
        classifier: "laya",
        laya: { url: "http://localhost:8888", apiKey: "sk-unsloth-x", model: "laya", timeoutMs: 3000 },
        feedback: {
          rlcd: { enabled: true, sampleRate: 0.2 },
          byteDistill: { enabled: false, sampleRate: 0.05 },
          layaSoftLabels: { enabled: true, sampleRate: 0.3 },
        },
      }),
    );
    expect(next.server).toEqual(RAW.server);
    expect(next.peers).toEqual(RAW.peers);
    expect(next.router).toMatchObject({ classifier: "laya", threshold: 0.6, stickyTtlMs: 1000 });
    expect((next.router as Record<string, unknown>).laya).toEqual({
      url: "http://localhost:8888",
      apiKey: "sk-unsloth-x",
      model: "laya",
      timeoutMs: 3000,
    });
    expect((next.feedback as Record<string, any>).rlcd).toEqual({ enabled: true, sampleRate: 0.2, reuseServedAsChosen: true });
    expect((next.feedback as Record<string, any>).dataDir).toBe("~/.sunsam/mesh-data");
  });

  it("rechaza valores fuera del rango que Mesh valida", () => {
    expect(validateSunsamMeshSettings(settings())).toBeNull();
    expect(validateSunsamMeshSettings(settings({ threshold: 1.5 }))).toBe("threshold");
    expect(validateSunsamMeshSettings(settings({ laya: { url: "localhost", timeoutMs: 1500 } }))).toBe("laya.url");
  });

  it("guarda en mesh.json y nunca sobrescribe un archivo ilegible", async () => {
    const dir = mkdtempSync(join(tmpdir(), "sunsam-mesh-"));
    const path = join(dir, "mesh.json");
    const down = vi.fn(async () => {
      throw new Error("ECONNREFUSED");
    }) as unknown as typeof fetch;
    writeFileSync(path, JSON.stringify(RAW));
    const saved = await saveSunsamMeshSettings(settings({ threshold: 0.5 }), path, down);
    expect(saved).toMatchObject({ ok: true, status: { running: false, gatewayUrl: "http://127.0.0.1:4242" } });
    const written = JSON.parse(readFileSync(path, "utf8"));
    expect(written.router.threshold).toBe(0.5);
    expect(written.peers).toEqual(RAW.peers);

    writeFileSync(path, "{ roto");
    expect(await saveSunsamMeshSettings(settings(), path, down)).toEqual({ ok: false, error: "invalid-json" });
    expect(readFileSync(path, "utf8")).toBe("{ roto");
    expect(await readSunsamMeshStatus(path, down)).toMatchObject({ configExists: true, configError: "invalid-json" });
  });

  it("muestra equipos y calibración de una pasarela en marcha, enviando su clave", async () => {
    const dir = mkdtempSync(join(tmpdir(), "sunsam-mesh-run-"));
    const path = join(dir, "mesh.json");
    writeFileSync(path, JSON.stringify(RAW));
    const calls: Array<{ url: string; auth?: string }> = [];
    const gateway = (async (url: string, init?: RequestInit) => {
      const auth = (init?.headers as Record<string, string> | undefined)?.authorization;
      calls.push({ url, auth });
      const body = url.endsWith("/health")
        ? { ok: true, nodeId: "casa" }
        : {
            nodeId: "casa",
            peers: [
              {
                config: { id: "pc2", tier: "swarm", baseUrl: "http://192.168.1.20:8000/v1", apiKey: "***", maxInflight: 4 },
                healthy: true,
                inflight: 1,
                ttftMs: 420,
                discovered: false,
              },
            ],
            calibration: { count: 12, brier: 0.11, logScore: -0.3, expectedCalibrationError: 0.04, threshold: 0.75, suggestedThreshold: 0.68 },
            feedbackQueue: 2,
          };
      return new Response(JSON.stringify(body), { status: 200 });
    }) as unknown as typeof fetch;
    const status = await readSunsamMeshStatus(path, gateway);
    expect(status).toMatchObject({
      running: true,
      nodeId: "casa",
      feedbackQueue: 2,
      peers: [{ id: "pc2", tier: "swarm", healthy: true, inflight: 1, maxInflight: 4, ttftMs: 420 }],
      calibration: { count: 12, brier: 0.11, expectedCalibrationError: 0.04, suggestedThreshold: 0.68 },
    });
    expect(calls).toEqual([
      { url: "http://127.0.0.1:4242/health", auth: undefined },
      { url: "http://127.0.0.1:4242/sunsam/status", auth: "Bearer mesh-key" },
    ]);
    expect(JSON.stringify(status)).not.toContain("peer-secret");
  });
});
