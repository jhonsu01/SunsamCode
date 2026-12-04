/**
 * Sunsam: panel de Sunsam Mesh en Ajustes. Lee el estado de la pasarela (`/health`,
 * `/sunsam/status`) y edita las opciones del router y del feedback en `~/.sunsam/mesh.json`
 * sin tocar el resto del archivo. Mesh lee el archivo al arrancar: los cambios se aplican al reiniciarlo.
 * Este módulo solo tiene constantes, tipos y lógica pura, compartidos por el escritorio y la UI.
 */

export const SUNSAM_MESH_CHANNELS = {
  status: "sunsam:mesh:status",
  save: "sunsam:mesh:save",
} as const;

export const SUNSAM_MESH_DEFAULTS = {
  host: "127.0.0.1",
  port: 4141,
  threshold: 0.75,
  classifier: "heuristic",
  layaUrl: "http://127.0.0.1:8000",
  layaTimeoutMs: 1500,
} as const;

export interface SunsamMeshSampling {
  readonly enabled: boolean;
  readonly sampleRate: number;
}

/** Lo que el panel deja editar. Todo lo demás de mesh.json se conserva tal cual. */
export interface SunsamMeshSettings {
  readonly threshold: number;
  readonly classifier: "heuristic" | "laya";
  readonly laya: { readonly url: string; readonly apiKey?: string; readonly model?: string; readonly timeoutMs: number };
  readonly feedback: {
    readonly rlcd: SunsamMeshSampling;
    readonly byteDistill: SunsamMeshSampling;
    readonly layaSoftLabels: SunsamMeshSampling;
  };
}

export interface SunsamMeshPeer {
  readonly id: string;
  readonly tier: string;
  readonly baseUrl: string;
  readonly healthy: boolean;
  readonly inflight: number;
  readonly maxInflight?: number;
  readonly ttftMs?: number;
  readonly bpb?: number;
  readonly discovered: boolean;
  readonly lastError?: string;
}

export interface SunsamMeshCalibration {
  readonly count: number;
  readonly brier: number | null;
  readonly expectedCalibrationError: number | null;
  readonly threshold?: number;
  readonly suggestedThreshold?: number | null;
}

export interface SunsamMeshStatus {
  readonly configPath: string;
  readonly configExists: boolean;
  /** Error al leer o interpretar mesh.json (texto fijo, sin contenido del archivo). */
  readonly configError?: "invalid-json";
  readonly gatewayUrl: string;
  readonly running: boolean;
  /** La pasarela responde pero pide una clave que no coincide con server.apiKey. */
  readonly unauthorized?: boolean;
  readonly nodeId?: string;
  readonly peers: readonly SunsamMeshPeer[];
  readonly calibration?: SunsamMeshCalibration;
  readonly feedbackQueue?: number;
  readonly settings: SunsamMeshSettings;
}

export type SunsamMeshSaveResult =
  | { readonly ok: true; readonly status: SunsamMeshStatus }
  | { readonly ok: false; readonly error: "invalid-json" | "write-failed" | "invalid-settings" };

export interface SunsamMeshBridge {
  status(): Promise<SunsamMeshStatus>;
  save(settings: SunsamMeshSettings): Promise<SunsamMeshSaveResult>;
}

type JsonRecord = Record<string, unknown>;

function rec(value: unknown): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as JsonRecord) : {};
}

function numIn(value: unknown, fallback: number, min: number, max: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? value : fallback;
}

function sampling(value: unknown, fallback: SunsamMeshSampling): SunsamMeshSampling {
  const raw = rec(value);
  return {
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : fallback.enabled,
    sampleRate: numIn(raw.sampleRate, fallback.sampleRate, 0, 1),
  };
}

/** Opciones editables a partir del mesh.json crudo, con los valores por defecto de Mesh. */
export function readSunsamMeshSettings(raw: unknown): SunsamMeshSettings {
  const config = rec(raw);
  const router = rec(config.router);
  const laya = rec(router.laya);
  const feedback = rec(config.feedback);
  const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);
  const apiKey = text(laya.apiKey);
  const model = text(laya.model);
  return {
    threshold: numIn(router.threshold, SUNSAM_MESH_DEFAULTS.threshold, 0, 1),
    classifier: router.classifier === "laya" ? "laya" : "heuristic",
    laya: {
      url: (text(laya.url) ?? SUNSAM_MESH_DEFAULTS.layaUrl).replace(/\/+$/u, ""),
      timeoutMs: numIn(laya.timeoutMs, SUNSAM_MESH_DEFAULTS.layaTimeoutMs, 50, 60_000),
      ...(apiKey ? { apiKey } : {}),
      ...(model ? { model } : {}),
    },
    feedback: {
      rlcd: sampling(feedback.rlcd, { enabled: false, sampleRate: 0.1 }),
      byteDistill: sampling(feedback.byteDistill, { enabled: false, sampleRate: 0.05 }),
      layaSoftLabels: sampling(feedback.layaSoftLabels, { enabled: false, sampleRate: 0.2 }),
    },
  };
}

/** Comprueba los rangos que Mesh valida al arrancar; `null` si todo es correcto. */
export function validateSunsamMeshSettings(settings: SunsamMeshSettings): string | null {
  const inUnit = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1;
  if (!inUnit(settings.threshold)) return "threshold";
  if (settings.classifier !== "heuristic" && settings.classifier !== "laya") return "classifier";
  if (!/^https?:\/\/\S+$/u.test(settings.laya.url)) return "laya.url";
  if (!Number.isFinite(settings.laya.timeoutMs) || settings.laya.timeoutMs < 50 || settings.laya.timeoutMs > 60_000)
    return "laya.timeoutMs";
  for (const [name, value] of Object.entries(settings.feedback)) {
    if (!inUnit(value.sampleRate)) return `feedback.${name}.sampleRate`;
  }
  return null;
}

/** Aplica las opciones del panel a un mesh.json crudo y conserva todo lo demás (peers, rutas…). */
export function applySunsamMeshSettings(raw: unknown, settings: SunsamMeshSettings): JsonRecord {
  const config = { ...rec(raw) };
  const router = { ...rec(config.router) };
  const laya: JsonRecord = { ...rec(router.laya), url: settings.laya.url, timeoutMs: settings.laya.timeoutMs };
  if (settings.laya.apiKey) laya.apiKey = settings.laya.apiKey;
  else delete laya.apiKey;
  if (settings.laya.model) laya.model = settings.laya.model;
  else delete laya.model;
  router.threshold = settings.threshold;
  router.classifier = settings.classifier;
  router.laya = laya;
  config.router = router;
  const feedback = { ...rec(config.feedback) };
  for (const name of ["rlcd", "byteDistill", "layaSoftLabels"] as const) {
    feedback[name] = { ...rec(feedback[name]), ...settings.feedback[name] };
  }
  config.feedback = feedback;
  return config;
}

/** Equipos del `/sunsam/status` de la pasarela, sin claves. */
export function readSunsamMeshPeers(value: unknown): SunsamMeshPeer[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const peer = rec(item);
    const config = rec(peer.config);
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
    return {
      id: String(config.id ?? "?"),
      tier: String(config.tier ?? ""),
      baseUrl: String(config.baseUrl ?? ""),
      healthy: peer.healthy === true,
      inflight: num(peer.inflight) ?? 0,
      ...(num(config.maxInflight) !== undefined ? { maxInflight: num(config.maxInflight) } : {}),
      ...(num(peer.ttftMs) !== undefined ? { ttftMs: num(peer.ttftMs) } : {}),
      ...(num(peer.bpb) !== undefined ? { bpb: num(peer.bpb) } : {}),
      discovered: peer.discovered === true,
      ...(typeof peer.lastError === "string" ? { lastError: peer.lastError } : {}),
    };
  });
}
