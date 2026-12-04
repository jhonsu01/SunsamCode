/**
 * Sunsam: panel de Sunsam Mesh en Ajustes. Lee el estado de la pasarela local y edita solo las
 * opciones del router y del feedback de `~/.sunsam/mesh.json` (o `SUNSAM_MESH_CONFIG`).
 * Mesh lee la configuración al arrancar: el panel avisa de que hay que reiniciarlo.
 */
import { chmod, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { ipcMain } from "electron";
import {
  SUNSAM_MESH_CHANNELS,
  SUNSAM_MESH_DEFAULTS,
  applySunsamMeshSettings,
  readSunsamMeshPeers,
  readSunsamMeshSettings,
  validateSunsamMeshSettings,
  type SunsamMeshCalibration,
  type SunsamMeshSaveResult,
  type SunsamMeshSettings,
  type SunsamMeshStatus,
} from "@zcode/shared";

interface Logger {
  warn(message: string, meta?: Record<string, unknown>): void;
}

function resolveHome(): string {
  const env = process.env.ZCODE_DESKTOP_HOME_DIR?.trim() || process.env.HOME?.trim() || process.env.USERPROFILE?.trim();
  return env && env.length > 0 ? env : homedir();
}

/** Misma ruta que `sunsam-mesh` por defecto: `~/.sunsam/mesh.json`, salvo `SUNSAM_MESH_CONFIG`. */
export function sunsamMeshConfigPath(home: string = resolveHome()): string {
  const override = process.env.SUNSAM_MESH_CONFIG?.trim();
  if (override) return override.startsWith("~") ? join(home, override.slice(1)) : override;
  return join(home, ".sunsam", "mesh.json");
}

type RawConfig = { kind: "missing" } | { kind: "invalid" } | { kind: "ok"; value: Record<string, unknown> };

async function readRawConfig(path: string): Promise<RawConfig> {
  let text: string;
  try {
    text = await readFile(path, "utf8");
  } catch {
    return { kind: "missing" };
  }
  try {
    const value = JSON.parse(text) as unknown;
    return value && typeof value === "object" && !Array.isArray(value)
      ? { kind: "ok", value: value as Record<string, unknown> }
      : { kind: "invalid" };
  } catch {
    return { kind: "invalid" };
  }
}

function gatewayOf(raw: Record<string, unknown>): { url: string; apiKey?: string } {
  const server = (raw.server ?? {}) as Record<string, unknown>;
  const configured = typeof server.host === "string" && server.host.trim() ? server.host.trim() : SUNSAM_MESH_DEFAULTS.host;
  // Escuchar en todas las interfaces no es una dirección a la que conectarse.
  const host = configured === "0.0.0.0" || configured === "::" ? "127.0.0.1" : configured;
  const port = typeof server.port === "number" ? server.port : SUNSAM_MESH_DEFAULTS.port;
  const apiKey = typeof server.apiKey === "string" && server.apiKey ? server.apiKey : undefined;
  return { url: `http://${host.includes(":") ? `[${host}]` : host}:${port}`, ...(apiKey ? { apiKey } : {}) };
}

async function getJson(url: string, apiKey: string | undefined, fetchImpl: typeof fetch) {
  const response = await fetchImpl(url, {
    headers: apiKey ? { authorization: `Bearer ${apiKey}` } : {},
    signal: AbortSignal.timeout(2500),
  });
  return { status: response.status, body: response.ok ? ((await response.json()) as Record<string, unknown>) : undefined };
}

function calibrationOf(value: unknown): SunsamMeshCalibration | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  return {
    count: num(raw.count) ?? 0,
    brier: num(raw.brier),
    expectedCalibrationError: num(raw.expectedCalibrationError),
    ...(num(raw.threshold) !== null ? { threshold: num(raw.threshold)! } : {}),
    suggestedThreshold: num(raw.suggestedThreshold),
  };
}

export async function readSunsamMeshStatus(
  path: string = sunsamMeshConfigPath(),
  fetchImpl: typeof fetch = fetch,
): Promise<SunsamMeshStatus> {
  const raw = await readRawConfig(path);
  const config = raw.kind === "ok" ? raw.value : {};
  const gateway = gatewayOf(config);
  const base: SunsamMeshStatus = {
    configPath: path,
    configExists: raw.kind !== "missing",
    ...(raw.kind === "invalid" ? { configError: "invalid-json" as const } : {}),
    gatewayUrl: gateway.url,
    running: false,
    peers: [],
    settings: readSunsamMeshSettings(config),
  };
  try {
    const health = await getJson(`${gateway.url}/health`, undefined, fetchImpl);
    if (health.status !== 200) return base;
    const nodeId = typeof health.body?.nodeId === "string" ? health.body.nodeId : undefined;
    const status = await getJson(`${gateway.url}/sunsam/status`, gateway.apiKey, fetchImpl);
    if (status.status === 401) return { ...base, running: true, unauthorized: true, ...(nodeId ? { nodeId } : {}) };
    const calibration = calibrationOf(status.body?.calibration);
    return {
      ...base,
      running: true,
      ...(nodeId ? { nodeId } : {}),
      peers: readSunsamMeshPeers(status.body?.peers),
      ...(calibration ? { calibration } : {}),
      ...(typeof status.body?.feedbackQueue === "number" ? { feedbackQueue: status.body.feedbackQueue } : {}),
    };
  } catch {
    return base;
  }
}

export async function saveSunsamMeshSettings(
  settings: SunsamMeshSettings,
  path: string = sunsamMeshConfigPath(),
  fetchImpl: typeof fetch = fetch,
): Promise<SunsamMeshSaveResult> {
  if (validateSunsamMeshSettings(settings)) return { ok: false, error: "invalid-settings" };
  const raw = await readRawConfig(path);
  // Nunca se sobrescribe un archivo que no se pudo leer: se perderían los peers y lo demás.
  if (raw.kind === "invalid") return { ok: false, error: "invalid-json" };
  const next = applySunsamMeshSettings(raw.kind === "ok" ? raw.value : {}, settings);
  try {
    // mesh.json puede llevar claves (server, peers, Laya): carpeta 0700 y archivo 0600 en Linux/macOS.
    await mkdir(dirname(path), { recursive: true, mode: 0o700 });
    const temp = `${path}.${process.pid}.tmp`;
    await writeFile(temp, `${JSON.stringify(next, null, 2)}\n`, { encoding: "utf8", mode: 0o600 });
    await rename(temp, path);
    await chmod(path, 0o600).catch(() => undefined);
  } catch {
    return { ok: false, error: "write-failed" };
  }
  return { ok: true, status: await readSunsamMeshStatus(path, fetchImpl) };
}

export function registerSunsamMeshIpcHandlers(logger: Logger): void {
  ipcMain.handle(SUNSAM_MESH_CHANNELS.status, () => readSunsamMeshStatus());
  ipcMain.handle(SUNSAM_MESH_CHANNELS.save, async (_event, settings: SunsamMeshSettings) => {
    const result = await saveSunsamMeshSettings(settings);
    if (!result.ok) logger.warn("[sunsam-mesh] no se pudo guardar la configuración", { error: result.error });
    return result;
  });
}
