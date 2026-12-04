/**
 * Sunsam: modelos de decisión (Laya vía Unsloth Studio). Guarda la configuración, prueba la
 * conexión con la Decision API y registra el servidor MCP integrado `sunsam-decision` en la
 * configuración MCP de usuario (`~/.zcode/cli/config.json`), que el agente recarga sola.
 * La clave solo vive en `~/.zcode/v2/sunsam-decision/config.json`: el servidor MCP la lee de ahí.
 */
import { existsSync } from "node:fs";
import { chmod, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { ipcMain } from "electron";
import {
  SUNSAM_DECISION_CHANNELS,
  SUNSAM_DECISION_MCP_NAME,
  classifySunsamDecisionStatus,
  normalizeSunsamDecisionConfig,
  readSunsamDecisionProbe,
  sunsamDecisionEndpoint,
  sunsamDecisionProbeRequest,
  type SunsamDecisionConfig,
  type SunsamDecisionSaveResult,
  type SunsamDecisionStatus,
  type SunsamDecisionTestResult,
} from "@zcode/shared";
import { SUNSAM_DECISION_MCP_SERVER_SOURCE } from "./sunsamDecisionMcpServer.js";

interface Logger {
  warn(message: string, meta?: Record<string, unknown>): void;
}

/** Misma prioridad que settingService: instancia aislada (ZCODE_DESKTOP_HOME_DIR), HOME o USERPROFILE. */
function resolveHome(): string {
  const env = process.env.ZCODE_DESKTOP_HOME_DIR?.trim() || process.env.HOME?.trim() || process.env.USERPROFILE?.trim();
  return env && env.length > 0 ? env : homedir();
}

export function sunsamDecisionPaths(home: string = resolveHome()) {
  const dir = join(home, ".zcode", "v2", "sunsam-decision");
  return {
    dir,
    config: join(dir, "config.json"),
    server: join(dir, "server.cjs"),
    userMcpConfig: join(home, ".zcode", "cli", "config.json"),
  };
}

async function readJson(path: string): Promise<Record<string, unknown> | undefined> {
  try {
    const parsed = JSON.parse(await readFile(path, "utf8")) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Escritura atómica: un lector nunca ve el archivo a medias. Con `secret`, carpeta 0700 y archivo 0600
 * (en Windows la carpeta de usuario ya es privada y los modos POSIX no aplican).
 */
async function writeJsonAtomic(path: string, value: unknown, secret = false): Promise<void> {
  await mkdir(dirname(path), { recursive: true, ...(secret ? { mode: 0o700 } : {}) });
  const temp = `${path}.${process.pid}.tmp`;
  await writeFile(temp, `${JSON.stringify(value, null, 2)}\n`, { encoding: "utf8", ...(secret ? { mode: 0o600 } : {}) });
  await rename(temp, path);
  if (secret) await chmod(path, 0o600).catch(() => undefined);
}

/**
 * Ejecutable con ruta absoluta para el servidor MCP: el de Sunsam en modo Node (Electron trae `fetch`).
 * Nunca el `node` del PATH, que podría resolverse a un binario plantado en la carpeta de trabajo.
 * En la AppImage de Linux, `process.execPath` cambia en cada arranque: se usa la ruta fija del AppImage.
 */
export function sunsamDecisionRuntime(): { command: string; env: Record<string, string> } {
  const appImage = process.env.APPIMAGE?.trim();
  return { command: appImage || process.execPath, env: { ELECTRON_RUN_AS_NODE: "1" } };
}

function mcpServers(config: Record<string, unknown> | undefined): Record<string, Record<string, unknown>> {
  const mcp = (config?.mcp ?? {}) as Record<string, unknown>;
  return (mcp.servers ?? {}) as Record<string, Record<string, unknown>>;
}

/** Registra o actualiza `sunsam-decision` sin tocar el resto de servidores ni de la configuración. */
export async function upsertSunsamDecisionMcpServer(
  paths: ReturnType<typeof sunsamDecisionPaths>,
  enabled: boolean,
  runtime: { command: string; env: Record<string, string> },
): Promise<void> {
  const userConfig = (await readJson(paths.userMcpConfig)) ?? {};
  const servers = { ...mcpServers(userConfig) };
  if (!enabled && !servers[SUNSAM_DECISION_MCP_NAME]) return;
  servers[SUNSAM_DECISION_MCP_NAME] = {
    type: "stdio",
    command: runtime.command,
    args: [paths.server],
    env: { ...runtime.env, SUNSAM_DECISION_CONFIG: paths.config },
    enabled,
  };
  const mcp = { ...((userConfig.mcp ?? {}) as Record<string, unknown>), servers };
  await writeJsonAtomic(paths.userMcpConfig, { ...userConfig, mcp });
}

export async function readSunsamDecisionStatus(paths = sunsamDecisionPaths()): Promise<SunsamDecisionStatus> {
  const config = normalizeSunsamDecisionConfig(await readJson(paths.config));
  const entry = mcpServers(await readJson(paths.userMcpConfig))[SUNSAM_DECISION_MCP_NAME];
  return { config, registered: Boolean(entry) && entry?.enabled !== false && existsSync(paths.server) };
}

export async function testSunsamDecision(
  input: SunsamDecisionConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<SunsamDecisionTestResult> {
  const config = normalizeSunsamDecisionConfig(input);
  const endpoint = sunsamDecisionEndpoint(config.url);
  if (!endpoint) return { ok: false, code: "invalid-url" };
  const started = Date.now();
  let response: Response;
  try {
    // La primera petición carga el modelo en Unsloth (10-20 s).
    response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(config.apiKey ? { authorization: `Bearer ${config.apiKey}` } : {}),
      },
      body: JSON.stringify(sunsamDecisionProbeRequest(config.model)),
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    return { ok: false, code: "unreachable" };
  }
  if (!response.ok) return { ok: false, code: classifySunsamDecisionStatus(response.status), status: response.status };
  const probe = readSunsamDecisionProbe(await response.json().catch(() => null));
  if (!probe) return { ok: false, code: "bad-response" };
  return { ok: true, model: probe.model, probability: probe.probability, latencyMs: Date.now() - started };
}

export async function saveSunsamDecision(
  input: SunsamDecisionConfig,
  paths = sunsamDecisionPaths(),
  runtime?: { command: string; env: Record<string, string> },
): Promise<SunsamDecisionSaveResult> {
  const config = normalizeSunsamDecisionConfig(input);
  if (!sunsamDecisionEndpoint(config.url)) return { ok: false, error: "invalid-url" };
  await mkdir(paths.dir, { recursive: true, mode: 0o700 });
  await writeJsonAtomic(paths.config, config, true);
  await writeFile(paths.server, SUNSAM_DECISION_MCP_SERVER_SOURCE, "utf8");
  await upsertSunsamDecisionMcpServer(paths, config.enabled, runtime ?? sunsamDecisionRuntime());
  return { ok: true, status: await readSunsamDecisionStatus(paths) };
}

/**
 * Al arrancar, si la herramienta está activa, rehace el servidor y su entrada MCP: la ruta del
 * ejecutable cambia al actualizar Sunsam (y en cada arranque de la AppImage).
 */
export async function refreshSunsamDecisionRegistration(
  paths = sunsamDecisionPaths(),
  runtime = sunsamDecisionRuntime(),
): Promise<boolean> {
  const status = await readSunsamDecisionStatus(paths);
  if (!status.config.enabled) return false;
  await writeFile(paths.server, SUNSAM_DECISION_MCP_SERVER_SOURCE, "utf8");
  await upsertSunsamDecisionMcpServer(paths, true, runtime);
  return true;
}

export function registerSunsamDecisionIpcHandlers(logger: Logger): void {
  void refreshSunsamDecisionRegistration().catch((error: unknown) =>
    logger.warn("[sunsam-decision] no se pudo renovar el servidor MCP", {
      error: error instanceof Error ? error.message : String(error),
    }),
  );
  ipcMain.handle(SUNSAM_DECISION_CHANNELS.status, () => readSunsamDecisionStatus());
  ipcMain.handle(SUNSAM_DECISION_CHANNELS.test, (_event, config: SunsamDecisionConfig) => testSunsamDecision(config));
  ipcMain.handle(SUNSAM_DECISION_CHANNELS.save, async (_event, config: SunsamDecisionConfig) => {
    try {
      return await saveSunsamDecision(config);
    } catch (error) {
      logger.warn("[sunsam-decision] no se pudo guardar", { error: error instanceof Error ? error.message : String(error) });
      return { ok: false, error: "write-failed" } satisfies SunsamDecisionSaveResult;
    }
  });
}
