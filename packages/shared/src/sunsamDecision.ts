/**
 * Sunsam: modelos de decisión (Laya) servidos por la Decision API de Unsloth Studio
 * (`POST /v1/systemone`). No conversan: reciben un texto y preguntas tipadas y devuelven
 * probabilidades calibradas. Sunsam los ofrece al agente como herramienta MCP `decide`
 * (servidor integrado `sunsam-decision`) y Sunsam Mesh los usa como router.
 * Este módulo solo tiene constantes, tipos y lógica pura, compartidos por el escritorio y la UI.
 */

export const SUNSAM_DECISION_DEFAULT_URL = "http://localhost:8888";
/** Nombre del servidor MCP integrado que expone la herramienta `decide`. */
export const SUNSAM_DECISION_MCP_NAME = "sunsam-decision";
export const SUNSAM_DECISION_ENDPOINT = "/v1/systemone";

/** Modelos que acepta Unsloth; `laya` = el elegido en Unsloth Studio → Settings → API. */
export const SUNSAM_DECISION_MODELS = [
  "laya",
  "laya-multilingual",
  "laya-english",
  "laya-typed-decisions",
] as const;

export const SUNSAM_DECISION_CHANNELS = {
  status: "sunsam:decision:status",
  test: "sunsam:decision:test",
  save: "sunsam:decision:save",
} as const;

export interface SunsamDecisionConfig {
  readonly enabled: boolean;
  readonly url: string;
  /** `sk-unsloth-…`; vacío si Unsloth tiene activado el acceso sin clave en localhost. */
  readonly apiKey?: string;
  readonly model: string;
}

export interface SunsamDecisionStatus {
  readonly config: SunsamDecisionConfig;
  /** El servidor MCP `sunsam-decision` está registrado y activo en la configuración de usuario. */
  readonly registered: boolean;
}

export type SunsamDecisionErrorCode = "unreachable" | "unauthorized" | "not-serving" | "bad-response" | "invalid-url";

export type SunsamDecisionTestResult =
  | { readonly ok: true; readonly model: string; readonly latencyMs: number; readonly probability: number }
  | { readonly ok: false; readonly code: SunsamDecisionErrorCode; readonly status?: number };

export type SunsamDecisionSaveResult =
  | { readonly ok: true; readonly status: SunsamDecisionStatus }
  | { readonly ok: false; readonly error: string };

export interface SunsamDecisionBridge {
  status(): Promise<SunsamDecisionStatus>;
  test(config: SunsamDecisionConfig): Promise<SunsamDecisionTestResult>;
  save(config: SunsamDecisionConfig): Promise<SunsamDecisionSaveResult>;
}

export const SUNSAM_DECISION_DEFAULT_CONFIG: SunsamDecisionConfig = {
  enabled: false,
  url: SUNSAM_DECISION_DEFAULT_URL,
  model: "laya",
};

/** Normaliza la configuración guardada o escrita a mano; nunca lanza. */
export function normalizeSunsamDecisionConfig(value: unknown): SunsamDecisionConfig {
  const raw = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const url = typeof raw.url === "string" && raw.url.trim() ? raw.url.trim().replace(/\/+$/u, "") : SUNSAM_DECISION_DEFAULT_URL;
  const apiKey = typeof raw.apiKey === "string" && raw.apiKey.trim() ? raw.apiKey.trim() : undefined;
  const model = typeof raw.model === "string" && raw.model.trim() ? raw.model.trim() : "laya";
  return { enabled: raw.enabled === true, url, model, ...(apiKey ? { apiKey } : {}) };
}

/** Solo http(s); la URL base no debe incluir ya el endpoint. */
export function sunsamDecisionEndpoint(baseUrl: string): string | null {
  try {
    const url = new URL(baseUrl.replace(/\/+$/u, "").replace(/\/v1\/systemone$/u, ""));
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return `${url.origin}${url.pathname.replace(/\/+$/u, "")}${SUNSAM_DECISION_ENDPOINT}`;
  } catch {
    return null;
  }
}

/** Petición mínima para probar la conexión: una pregunta sí/no con respuesta evidente. */
export function sunsamDecisionProbeRequest(model: string) {
  return {
    model,
    state: "Please refund my duplicate charge today.",
    questions: { refund: { type: "noul", instructions: "Does the customer ask for a refund?" } },
  };
}

/** Clasifica un fallo HTTP en un código fijo (la UI muestra un texto traducido, nunca la respuesta cruda). */
export function classifySunsamDecisionStatus(status: number): SunsamDecisionErrorCode {
  if (status === 401 || status === 403) return "unauthorized";
  if (status === 404 || status === 503) return "not-serving";
  return "bad-response";
}

/** Lee la probabilidad de la prueba; `null` si la respuesta no tiene la forma de la Decision API. */
export function readSunsamDecisionProbe(payload: unknown): { model: string; probability: number } | null {
  const record = payload as { model?: unknown; answers?: { refund?: { noul?: unknown } } } | null;
  const probability = record?.answers?.refund?.noul;
  if (typeof probability !== "number" || !Number.isFinite(probability)) return null;
  return { model: typeof record?.model === "string" ? record.model : "laya", probability };
}
