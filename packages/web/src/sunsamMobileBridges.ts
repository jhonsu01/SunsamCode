/**
 * Sunsam: puentes del cliente web móvil LAN hacia el servidor local del escritorio:
 * 1. Cuota de Google (Antigravity) vía `window.zcode.sunsamAntigravity.quota`
 * 2. Dictado local con TinyASR vía `IVoiceInputService` (WebSocket en vivo cuando hay
 *    `getUserMedia`, o subida PCM16 one-shot sobre HTTP LAN cuando usa el grabador nativo).
 */
import type { SunsamAntigravityQuota, SunsamAntigravityResult } from "@zcode/shared";

type VoiceErrorCode =
  | "network"
  | "proxy"
  | "unauthorized"
  | "rate_limited"
  | "unavailable"
  | "upstream_timeout"
  | "audio_limit_exceeded"
  | "audio_too_short"
  | "failed";

type MobileVoiceEvent =
  | { attemptId: string; type: "started"; language?: string }
  | {
      attemptId: string;
      type: "downloading";
      modelFile: string;
      language: string;
      receivedBytes: number;
      totalBytes: number;
    }
  | { attemptId: string; type: "result"; text: string; language?: string }
  | { attemptId: string; type: "completed"; text: string; language?: string }
  | { attemptId: string; type: "error"; code: VoiceErrorCode };

export interface SunsamMobileVoiceInputService {
  readonly onEvent: (listener: (event: MobileVoiceEvent) => void) => { dispose(): void };
  start(params: { attemptId: string; language: string }): Promise<void>;
  sendAudio(params: { attemptId: string; chunk: Uint8Array }): Promise<void>;
  finish(params: { attemptId: string }): Promise<void>;
  cancel(params: { attemptId: string }): Promise<void>;
}

type AntigravityWindow = Window & {
  zcode?: {
    sunsamAntigravity?: {
      quota: (force?: boolean) => Promise<SunsamAntigravityResult<SunsamAntigravityQuota>>;
    };
  };
};

/** Instala el puente de cuota de Google en `window.zcode` para que el visor del compositor funcione en el móvil. */
export function installSunsamMobileQuotaBridge(
  origin: string,
  getToken: () => string | null,
): void {
  if (typeof window === "undefined") return;
  const win = window as AntigravityWindow;
  win.zcode = {
    ...win.zcode,
    sunsamAntigravity: {
      ...win.zcode?.sunsamAntigravity,
      quota: async (force = false) => {
        const token = getToken();
        if (!token) return { ok: false, error: "unauthorized" };
        try {
          const url = `${origin}/api/v1/sunsam/antigravity/quota${force ? "?force=1" : ""}`;
          const res = await fetch(url, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
          return (await res.json()) as SunsamAntigravityResult<SunsamAntigravityQuota>;
        } catch (error) {
          return {
            ok: false,
            error: error instanceof Error ? error.message : String(error),
          };
        }
      },
    },
  };
}

interface MobileVoiceSession {
  attemptId: string;
  language: string;
  mode: "ws" | "http";
  socket: WebSocket | null;
  started: boolean;
  finishRequested: boolean;
  settled: boolean;
  pending: Uint8Array[];
  httpChunks: Uint8Array[];
  abortController: AbortController;
}

function toWsUrl(origin: string, path: string): string {
  const url = new URL(path, origin);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.href;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return copy;
}

function concatToArrayBuffer(chunks: readonly Uint8Array[]): ArrayBuffer {
  const total = chunks.reduce((sum, c) => sum + c.byteLength, 0);
  const copy = new ArrayBuffer(total);
  const view = new Uint8Array(copy);
  let offset = 0;
  for (const c of chunks) {
    view.set(c, offset);
    offset += c.byteLength;
  }
  return copy;
}

/**
 * Implementación de `IVoiceInputService` para el navegador móvil en LAN.
 * - Si el navegador soporta `getUserMedia` (HTTPS / Tailscale / localhost): streaming en tiempo real por WebSocket.
 * - Si el navegador está sobre HTTP LAN sin `getUserMedia`: acumula el audio capturado por el grabador nativo
 *   y lo envía a `POST /api/v1/sunsam/voice/transcribe` para que TinyASR en el escritorio lo transcriba.
 */
export function createSunsamMobileVoiceInputService(
  origin: string,
  getToken: () => string | null,
): SunsamMobileVoiceInputService {
  const listeners = new Set<(event: MobileVoiceEvent) => void>();
  let current: MobileVoiceSession | null = null;

  function fire(event: MobileVoiceEvent) {
    for (const listener of listeners) listener(event);
  }

  function emit(session: MobileVoiceSession, event: MobileVoiceEvent) {
    if (current !== session || session.settled) return;
    if (event.type === "completed" || event.type === "error") {
      session.settled = true;
    }
    fire(event);
  }

  function release(session: MobileVoiceSession) {
    session.abortController.abort();
    const ws = session.socket;
    session.socket = null;
    if (ws && ws.readyState <= WebSocket.OPEN) {
      try {
        ws.close(1000);
      } catch {
        // ya cerrado
      }
    }
    if (current === session) current = null;
  }

  async function openVoiceWebSocket(session: MobileVoiceSession): Promise<void> {
    const token = getToken();
    if (!token) {
      emit(session, { attemptId: session.attemptId, type: "error", code: "unauthorized" });
      release(session);
      return;
    }
    let wsToken: string;
    try {
      const res = await fetch(`${origin}/api/v1/sunsam/voice/token`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        signal: session.abortController.signal,
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; token?: string };
      if (!res.ok || !body.ok || !body.token) {
        emit(session, {
          attemptId: session.attemptId,
          type: "error",
          code: res.status === 401 ? "unauthorized" : "failed",
        });
        release(session);
        return;
      }
      wsToken = body.token;
    } catch {
      if (!session.abortController.signal.aborted) {
        emit(session, { attemptId: session.attemptId, type: "error", code: "network" });
      }
      release(session);
      return;
    }
    if (current !== session || session.settled) return;

    const ws = new WebSocket(
      toWsUrl(origin, `/api/v1/sunsam/voice/ws?token=${encodeURIComponent(wsToken)}`),
    );
    session.socket = ws;
    ws.onopen = () => {
      if (current !== session || session.settled) {
        ws.close(1000);
        return;
      }
      ws.send(
        JSON.stringify({
          type: "start",
          attemptId: session.attemptId,
          language: session.language,
        }),
      );
    };
    ws.onmessage = (msg) => {
      if (current !== session || session.settled || typeof msg.data !== "string") return;
      try {
        const event = JSON.parse(msg.data) as MobileVoiceEvent;
        if (event.attemptId !== session.attemptId) return;
        if (event.type === "started") {
          session.started = true;
          emit(session, event);
          for (const chunk of session.pending.splice(0)) {
            if (ws.readyState === WebSocket.OPEN) ws.send(toArrayBuffer(chunk));
          }
          if (session.finishRequested && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "finish", attemptId: session.attemptId }));
          }
          return;
        }
        emit(session, event);
        if (event.type === "completed" || event.type === "error") {
          release(session);
        }
      } catch {
        // mensaje no válido
      }
    };
    ws.onerror = () => {
      if (current === session && !session.settled) {
        emit(session, { attemptId: session.attemptId, type: "error", code: "network" });
        release(session);
      }
    };
    ws.onclose = () => {
      if (current === session && !session.settled) {
        emit(session, { attemptId: session.attemptId, type: "error", code: "failed" });
        release(session);
      }
    };
  }

  async function finishViaHttp(session: MobileVoiceSession): Promise<void> {
    const token = getToken();
    if (!token) {
      emit(session, { attemptId: session.attemptId, type: "error", code: "unauthorized" });
      release(session);
      return;
    }
    const bodyBytes = concatToArrayBuffer(session.httpChunks);
    try {
      const res = await fetch(`${origin}/api/v1/sunsam/voice/transcribe`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/octet-stream",
          "X-Sunsam-Voice-Language": session.language,
        },
        body: bodyBytes,
        signal: session.abortController.signal,
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        text?: string;
        language?: string;
        code?: VoiceErrorCode;
      };
      if (res.ok && body.ok) {
        emit(session, {
          attemptId: session.attemptId,
          type: "completed",
          text: body.text ?? "",
          language: body.language,
        });
      } else {
        emit(session, {
          attemptId: session.attemptId,
          type: "error",
          code: body.code ?? (res.status === 401 ? "unauthorized" : "failed"),
        });
      }
    } catch {
      if (!session.abortController.signal.aborted) {
        emit(session, { attemptId: session.attemptId, type: "error", code: "network" });
      }
    } finally {
      release(session);
    }
  }

  return {
    onEvent(listener) {
      listeners.add(listener);
      return {
        dispose() {
          listeners.delete(listener);
        },
      };
    },
    async start({ attemptId, language }) {
      if (current) {
        const previous = current;
        previous.settled = true;
        release(previous);
      }
      const hasLiveMic =
        typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
      const session: MobileVoiceSession = {
        attemptId,
        language,
        mode: hasLiveMic ? "ws" : "http",
        socket: null,
        started: false,
        finishRequested: false,
        settled: false,
        pending: [],
        httpChunks: [],
        abortController: new AbortController(),
      };
      current = session;
      if (session.mode === "ws") {
        void openVoiceWebSocket(session);
      } else {
        // En modo HTTP LAN (grabador nativo), emitimos `started` de inmediato para no bloquear la UI.
        session.started = true;
        queueMicrotask(() => emit(session, { attemptId, type: "started" }));
      }
    },
    async sendAudio({ attemptId, chunk }) {
      const session = current;
      if (!session || session.attemptId !== attemptId || session.finishRequested || session.settled) {
        return;
      }
      if (session.mode === "http") {
        session.httpChunks.push(chunk.slice());
        return;
      }
      if (!session.started || !session.socket || session.socket.readyState !== WebSocket.OPEN) {
        session.pending.push(chunk.slice());
      } else {
        session.socket.send(toArrayBuffer(chunk));
      }
    },
    async finish({ attemptId }) {
      const session = current;
      if (!session || session.attemptId !== attemptId || session.finishRequested || session.settled) {
        return;
      }
      session.finishRequested = true;
      if (session.mode === "http") {
        void finishViaHttp(session);
        return;
      }
      if (session.started && session.socket?.readyState === WebSocket.OPEN) {
        session.socket.send(JSON.stringify({ type: "finish", attemptId }));
      }
    },
    async cancel({ attemptId }) {
      const session = current;
      if (!session || session.attemptId !== attemptId) return;
      session.settled = true;
      if (session.socket?.readyState === WebSocket.OPEN) {
        session.socket.send(JSON.stringify({ type: "cancel", attemptId }));
      }
      release(session);
    },
  };
}
