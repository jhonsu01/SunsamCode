/**
 * Sunsam: control remoto desde el móvil sin pasar por servidores externos.
 *
 * - Sirve la página móvil (`packages/web`, compilada en `out/remote-web` con base `/remote/v4/`).
 * - Relay V2 local (`/api/v1/remote/*` y `/api/v1/remote/ws2`) sin cuenta de Z.ai.
 * - Seguridad en LAN mediante PIN de 6 dígitos (`requirePin: true`): el QR lleva un identificador
 *   de emparejamiento (`#p=...`), nunca el secreto, y el móvil debe introducir el PIN mostrado en
 *   escritorio para recibir su token propio (con límite de intentos contra fuerza bruta).
 * - Endpoints locales autenticados para el móvil:
 *   - `GET /api/v1/sunsam/antigravity/quota` (cuota de Google Antigravity)
 *   - `POST /api/v1/sunsam/voice/transcribe` y WS `/api/v1/sunsam/voice/ws` (dictado TinyASR local)
 */
import { createSocket } from "node:dgram";
import { createReadStream } from "node:fs";
import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { Server as HttpsServer } from "node:https";
import type { Server as NetServer, Socket } from "node:net";
import { networkInterfaces } from "node:os";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import type { Duplex } from "node:stream";
import { WebSocket, WebSocketServer } from "ws";
import type {
  SunsamAntigravityQuota,
  SunsamRemoteLanInfo,
  SunsamRemotePlatform,
} from "@zcode/shared";
import { WEB_REMOTE_CONTROL_RELAY_V2_WS_PATH } from "@zcode/shared/web-remote-relay";
import type { IVoiceInputService } from "@zcode/services";
import { createTinyAsrVoiceInputService } from "@zcode/services/node";
import {
  SUNSAM_LOCAL_USER_ID,
  SunsamLocalRelayV2,
  type SunsamRelayDeviceRecord,
} from "./sunsamLocalRelayProtocol.js";
import {
  createSunsamDualTlsListeners,
  ensureSunsamLocalTlsCert,
} from "./sunsamLocalTlsCert.js";

export const SUNSAM_REMOTE_DEFAULT_PORT = 47831;
const REMOTE_ROUTE = "/remote/v4";
const PORT_ATTEMPTS = 10;
const SUNSAM_API_PREFIX = "/api/v1/sunsam/";
const VOICE_WS_PATH = "/api/v1/sunsam/voice/ws";
const MAX_PAIR_BODY_BYTES = 16 * 1024;
const MAX_VOICE_PCM_BYTES = 20 * 1024 * 1024; // ~10 min de PCM16LE 16 kHz mono
const PIN_MAX_ATTEMPTS = 5;
const PIN_LOCKOUT_MS = 5 * 60_000;
const VOICE_TOKEN_TTL_MS = 60_000;

export type SunsamRemoteHostMode = "auto" | "lan" | "tailscale";

export interface SunsamRemoteControlConfig {
  /** "auto" (Tailscale si está activo, si no la red local), "lan", "tailscale" o un host fijo. */
  host?: SunsamRemoteHostMode | string;
  port?: number;
  /** Sirve el cliente móvil por HTTPS local (requerido para micrófono en vivo en móvil). */
  https?: boolean;
}

interface Logger {
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
}

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".wasm": "application/wasm",
  ".bcmap": "application/octet-stream",
  ".map": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

/** 100.64.0.0/10: rango CGNAT que usa Tailscale para las direcciones de sus nodos. */
export function isTailscaleIpv4(address: string): boolean {
  const [a, b] = address.split(".").map(Number);
  return a === 100 && b !== undefined && b >= 64 && b <= 127;
}

function isPrivateLanIpv4(address: string): boolean {
  const [a, b] = address.split(".").map(Number);
  if (a === 10) return true;
  if (a === 192 && b === 168) return true;
  return a === 172 && b !== undefined && b >= 16 && b <= 31;
}

export interface SunsamRemoteAddresses {
  lan: string[];
  tailscale: string[];
}

export function detectDefaultRouteIpv4(timeoutMs = 1000): Promise<string | undefined> {
  return new Promise((resolveRoute) => {
    const socket = createSocket("udp4");
    const finish = (address?: string) => {
      clearTimeout(timer);
      try {
        socket.close();
      } catch {
        // ya cerrado
      }
      resolveRoute(address);
    };
    const timer = setTimeout(() => finish(), timeoutMs);
    socket.once("error", () => finish());
    try {
      socket.connect(53, "1.1.1.1", () => {
        try {
          finish(socket.address().address);
        } catch {
          finish();
        }
      });
    } catch {
      finish();
    }
  });
}

function isVirtualAdapter(name: string, address: string): boolean {
  return (
    /vEthernet|docker|br-|virtual|vmnet|vbox|wsl|hyper-v/i.test(name) ||
    address.startsWith("192.168.56.")
  );
}

export function listSunsamRemoteAddresses(
  interfaces: ReturnType<typeof networkInterfaces> = networkInterfaces(),
  defaultRouteIp?: string,
): SunsamRemoteAddresses {
  const real: string[] = [];
  const virtual: string[] = [];
  const tailscale: string[] = [];
  for (const [name, entries] of Object.entries(interfaces)) {
    for (const entry of entries ?? []) {
      if (entry.family !== "IPv4" || entry.internal) continue;
      if (isTailscaleIpv4(entry.address) || /tailscale/i.test(name)) {
        tailscale.push(entry.address);
      } else if (isPrivateLanIpv4(entry.address)) {
        (isVirtualAdapter(name, entry.address) ? virtual : real).push(entry.address);
      }
    }
  }
  const lan = [...real, ...virtual];
  if (defaultRouteIp && lan.includes(defaultRouteIp)) {
    lan.splice(lan.indexOf(defaultRouteIp), 1);
    lan.unshift(defaultRouteIp);
  }
  return { lan, tailscale };
}

export function resolveSunsamRemoteHost(
  config: SunsamRemoteControlConfig,
  addresses: SunsamRemoteAddresses,
): string {
  const mode = config.host?.trim() || "auto";
  if (mode === "lan") return addresses.lan[0] ?? addresses.tailscale[0] ?? "127.0.0.1";
  if (mode === "tailscale") return addresses.tailscale[0] ?? addresses.lan[0] ?? "127.0.0.1";
  if (mode === "auto") return addresses.tailscale[0] ?? addresses.lan[0] ?? "127.0.0.1";
  return mode;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

function generatePin(): string {
  return String(randomInt(100_000, 1_000_000));
}

function generatePairId(): string {
  return randomBytes(12).toString("base64url");
}

function currentRemotePlatform(): SunsamRemotePlatform {
  if (process.platform === "win32") return "win32";
  if (process.platform === "darwin") return "darwin";
  return "linux";
}

async function readBodyBuffer(request: IncomingMessage, maxBytes: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of request) {
    const buf = Buffer.from(chunk as Buffer);
    total += buf.byteLength;
    if (total > maxBytes) throw new Error("body too large");
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

function sendJson(response: ServerResponse, status: number, payload: unknown): void {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
}

async function serveStatic(
  webRoot: string,
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  const url = new URL(request.url ?? "/", "http://local");
  const pathname = decodeURIComponent(url.pathname);
  if (pathname === "/" || pathname === "/remote" || pathname === "/remote/") {
    response.writeHead(302, { Location: `${REMOTE_ROUTE}${url.search}` });
    response.end();
    return;
  }
  if (pathname === "/favicon.ico") {
    return sendFile(join(webRoot, "favicon.ico"), response, "public, max-age=86400");
  }
  if (pathname !== REMOTE_ROUTE && !pathname.startsWith(`${REMOTE_ROUTE}/`)) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }
  const relative = pathname.slice(REMOTE_ROUTE.length).replace(/^\/+/, "");
  const target = normalize(join(webRoot, relative));
  if (target !== webRoot && !target.startsWith(webRoot + sep)) {
    response.writeHead(403);
    response.end();
    return;
  }
  const info = relative ? await stat(target).catch(() => null) : null;
  if (info?.isFile()) {
    const immutable = relative.startsWith("assets/");
    return sendFile(
      target,
      response,
      immutable ? "public, max-age=31536000, immutable" : "no-cache",
    );
  }
  return sendFile(join(webRoot, "index.html"), response, "no-cache");
}

async function sendFile(
  path: string,
  response: ServerResponse,
  cacheControl: string,
): Promise<void> {
  const info = await stat(path).catch(() => null);
  if (!info?.isFile()) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }
  response.writeHead(200, {
    "Content-Type": MIME_TYPES[extname(path).toLowerCase()] ?? "application/octet-stream",
    "Content-Length": info.size,
    "Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  createReadStream(path).pipe(response);
}

export interface SunsamLocalRemoteServerOptions {
  /** Carpeta con la página móvil compilada (index.html + assets). */
  webRoot: string;
  /** Carpeta de configuración (~/.zcode/v2): `sunsam-remote-control.json` y las sesiones. */
  configDir: string;
  logger: Logger;
  /** Si es true, el QR lleva `#p=<pairId>` y exige el PIN de 6 dígitos en el móvil. */
  requirePin?: boolean;
  /**
   * Si es true, la interfaz móvil en LAN se sirve sobre HTTPS local con certificado autofirmado
   * (habilitando `window.isSecureContext` y micrófono en vivo `getUserMedia` dentro de la página)
   * mientras el proceso Main del escritorio sigue hablando por HTTP loopback (`127.0.0.1`).
   */
  useHttps?: boolean;
  /** Lectura de cuota de Google (Antigravity) para exponerla al móvil emparejado. */
  readAntigravityQuota?: (force: boolean) => Promise<SunsamAntigravityQuota>;
  /** Servicio de voz TinyASR opcional (por defecto se crea uno local bajo demanda). */
  createVoiceService?: () => IVoiceInputService & { dispose(): void };
}

export interface SunsamLocalRemoteEndpoints {
  /** Origen del API del relay para el escritorio (siempre loopback). */
  origin: string;
  relayWsUrl: string;
  /** Página móvil (`#p=<pairId>` si `requirePin: true`, o `#k=<secret>` en modo sin PIN). */
  remoteUrl: string;
  /** "Login" local que sustituye a la cuenta de Z.ai en el manager de upstream. */
  login: { userId: string; jwt: string };
}

interface RunningState {
  /** Listener principal en `0.0.0.0:<port>` (HTTP directo, o multiplexor TCP HTTP→HTTPS + TLS). */
  publicServer: Server | NetServer;
  /** Servidor HTTPS cuando `useHttps` está activo (recibe los sockets TLS del multiplexor). */
  httpsServer?: HttpsServer;
  /** Redirección 302 de `http://` a `https://` en el mismo puerto LAN cuando `useHttps` está activo. */
  httpRedirectServer?: Server;
  /** Servidor HTTP loopback (`127.0.0.1:<loopbackPort>`) para Electron Main cuando `useHttps` está activo. */
  loopbackServer?: Server;
  relay: SunsamLocalRelayV2;
  voiceWsServer: WebSocketServer;
  port: number;
  loopbackPort: number;
  httpsEnabled: boolean;
  certSans: string[];
  activeSockets: Set<Socket>;
  secret: string;
  host: string;
}

export function createSunsamLocalRemoteServer(options: SunsamLocalRemoteServerOptions) {
  const configPath = join(options.configDir, "sunsam-remote-control.json");
  const devicesPath = join(options.configDir, "sunsam-remote-devices.json");
  const clientsPath = join(options.configDir, "sunsam-remote-clients.json");
  const secretPath = join(options.configDir, "sunsam-remote-secret");
  const requirePin = options.requirePin === true;

  let starting: Promise<RunningState> | undefined;
  let currentPin = generatePin();
  let currentPairId = generatePairId();
  let pairedTokens = new Set<string>();
  const failedPinAttempts = new Map<string, { count: number; lockedUntil: number }>();
  const voiceWsTokens = new Map<string, number>();
  let sharedVoiceService: (IVoiceInputService & { dispose(): void }) | null = null;

  function getVoiceService(): IVoiceInputService & { dispose(): void } {
    if (!sharedVoiceService) {
      sharedVoiceService = options.createVoiceService
        ? options.createVoiceService()
        : createTinyAsrVoiceInputService();
    }
    return sharedVoiceService;
  }

  async function readJson<T>(path: string, fallback: T): Promise<T> {
    try {
      return JSON.parse(await readFile(path, "utf8")) as T;
    } catch {
      return fallback;
    }
  }

  async function readConfig(): Promise<SunsamRemoteControlConfig> {
    const config = await readJson<SunsamRemoteControlConfig>(configPath, {});
    return config && typeof config === "object" ? config : {};
  }

  async function writePrivate(path: string, content: string): Promise<void> {
    await mkdir(dirname(path), { recursive: true, mode: 0o700 });
    await writeFile(path, content, { encoding: "utf8", mode: 0o600 });
  }

  async function persistPairedTokens(): Promise<void> {
    await writePrivate(clientsPath, JSON.stringify([...pairedTokens])).catch((error: unknown) =>
      options.logger.warn("[sunsam-remote] could not save paired clients", {
        error: String(error),
      }),
    );
  }

  function isTokenAuthorized(secret: string, jwt: string | undefined): boolean {
    if (!jwt) return false;
    if (safeEqual(secret, jwt)) return true;
    for (const token of pairedTokens) {
      if (safeEqual(token, jwt)) return true;
    }
    return false;
  }

  function bearerFromRequest(request: IncomingMessage): string | undefined {
    return request.headers.authorization?.match(/^Bearer (.+)$/i)?.[1]?.trim();
  }

  async function handleSunsamHttp(
    request: IncomingMessage,
    response: ServerResponse,
    secret: string,
  ): Promise<boolean> {
    const url = new URL(request.url ?? "/", "http://local");
    if (!url.pathname.startsWith(SUNSAM_API_PREFIX)) return false;

    // 1. Emparejamiento con PIN de 6 dígitos (sin Bearer previo; con límite de intentos por IP)
    if (url.pathname === "/api/v1/sunsam/pair" && request.method === "POST") {
      const ip = request.socket.remoteAddress ?? "unknown";
      const now = Date.now();
      const attempt = failedPinAttempts.get(ip);
      if (attempt && attempt.lockedUntil > now) {
        const retryAfterSec = Math.ceil((attempt.lockedUntil - now) / 1000);
        sendJson(response, 429, { ok: false, error: "rate_limited", retryAfterSec });
        return true;
      }
      let parsed: { pin?: unknown; pairId?: unknown };
      try {
        const raw = await readBodyBuffer(request, MAX_PAIR_BODY_BYTES);
        parsed = JSON.parse(raw.toString("utf8") || "{}") as { pin?: unknown; pairId?: unknown };
      } catch {
        sendJson(response, 400, { ok: false, error: "invalid_body" });
        return true;
      }
      const receivedPin = typeof parsed.pin === "string" ? parsed.pin.replace(/\s+/g, "") : "";
      const receivedPairId = typeof parsed.pairId === "string" ? parsed.pairId.trim() : "";
      const pairOk = !receivedPairId || safeEqual(currentPairId, receivedPairId);
      if (!pairOk || !safeEqual(currentPin, receivedPin)) {
        const expiredLock = attempt ? attempt.lockedUntil > 0 && attempt.lockedUntil <= now : false;
        const nextCount = (expiredLock ? 0 : attempt?.count ?? 0) + 1;
        const lockedUntil = nextCount >= PIN_MAX_ATTEMPTS ? now + PIN_LOCKOUT_MS : 0;
        failedPinAttempts.set(ip, { count: nextCount, lockedUntil });
        if (lockedUntil > now) {
          sendJson(response, 429, {
            ok: false,
            error: "rate_limited",
            retryAfterSec: Math.ceil(PIN_LOCKOUT_MS / 1000),
          });
        } else {
          sendJson(response, 403, {
            ok: false,
            error: "invalid_pin",
            remainingAttempts: Math.max(0, PIN_MAX_ATTEMPTS - nextCount),
          });
        }
        return true;
      }
      failedPinAttempts.delete(ip);
      const clientToken = randomBytes(32).toString("base64url");
      pairedTokens.add(clientToken);
      await persistPairedTokens();
      options.logger.info("[sunsam-remote] mobile paired via PIN", { ip });
      sendJson(response, 200, { ok: true, token: clientToken });
      return true;
    }

    // 2. Comprobación rápida de si el token guardado del móvil sigue vigente
    if (url.pathname === "/api/v1/sunsam/pair/check" && request.method === "GET") {
      if (!isTokenAuthorized(secret, bearerFromRequest(request))) {
        sendJson(response, 401, { ok: false, requirePin });
        return true;
      }
      sendJson(response, 200, { ok: true });
      return true;
    }

    // Todos los demás endpoints Sunsam requieren estar autenticado (secreto o token emparejado)
    if (!isTokenAuthorized(secret, bearerFromRequest(request))) {
      sendJson(response, 401, { ok: false, error: "unauthorized" });
      return true;
    }

    // 3. Cuota de Google (Antigravity) para mostrarla en el móvil igual que en escritorio
    if (url.pathname === "/api/v1/sunsam/antigravity/quota" && request.method === "GET") {
      if (!options.readAntigravityQuota) {
        sendJson(response, 404, { ok: false, error: "quota_unavailable" });
        return true;
      }
      const force = url.searchParams.get("force") === "1";
      try {
        const value = await options.readAntigravityQuota(force);
        sendJson(response, 200, { ok: true, value });
      } catch (error) {
        sendJson(response, 200, {
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        });
      }
      return true;
    }

    // 4. Token de un solo uso para el WebSocket de dictado TinyASR en vivo desde el móvil
    if (url.pathname === "/api/v1/sunsam/voice/token" && request.method === "POST") {
      const now = Date.now();
      for (const [k, exp] of voiceWsTokens) if (exp <= now) voiceWsTokens.delete(k);
      const token = randomBytes(16).toString("base64url");
      voiceWsTokens.set(token, now + VOICE_TOKEN_TTL_MS);
      sendJson(response, 200, { ok: true, token, expiresIn: VOICE_TOKEN_TTL_MS / 1000 });
      return true;
    }

    // 5. Transcripción one-shot de audio PCM16LE 16 kHz mono (funciona incluso sobre HTTP LAN)
    if (url.pathname === "/api/v1/sunsam/voice/transcribe" && request.method === "POST") {
      const language =
        (typeof request.headers["x-sunsam-voice-language"] === "string"
          ? request.headers["x-sunsam-voice-language"]
          : url.searchParams.get("language")) || "en-US";
      let pcmBuffer: Buffer;
      try {
        pcmBuffer = await readBodyBuffer(request, MAX_VOICE_PCM_BYTES);
      } catch {
        sendJson(response, 413, { ok: false, code: "audio_limit_exceeded" });
        return true;
      }
      if (pcmBuffer.byteLength < 640) {
        sendJson(response, 400, { ok: false, code: "audio_too_short" });
        return true;
      }
      const voice = getVoiceService();
      const attemptId = `mobile-${randomBytes(8).toString("hex")}`;
      try {
        const result = await new Promise<{ text: string; language?: string }>((resolveRes, rejectRes) => {
          const timer = setTimeout(() => {
            sub.dispose();
            void voice.cancel({ attemptId });
            rejectRes(new Error("upstream_timeout"));
          }, 120_000);
          const sub = voice.onEvent((ev) => {
            if (ev.attemptId !== attemptId) return;
            if (ev.type === "completed") {
              clearTimeout(timer);
              sub.dispose();
              resolveRes({ text: ev.text, language: ev.language });
            } else if (ev.type === "error") {
              clearTimeout(timer);
              sub.dispose();
              rejectRes(new Error(ev.code));
            }
          });
          void (async () => {
            await voice.start({ attemptId, language });
            for (let off = 0; off < pcmBuffer.byteLength; off += 3200) {
              const slice = new Uint8Array(
                pcmBuffer.buffer,
                pcmBuffer.byteOffset + off,
                Math.min(3200, pcmBuffer.byteLength - off),
              );
              await voice.sendAudio({ attemptId, chunk: slice });
            }
            await voice.finish({ attemptId });
          })().catch((err) => {
            clearTimeout(timer);
            sub.dispose();
            rejectRes(err);
          });
        });
        sendJson(response, 200, { ok: true, text: result.text, language: result.language });
      } catch (error) {
        const code = error instanceof Error ? error.message : "failed";
        sendJson(response, 200, { ok: false, code });
      }
      return true;
    }

    sendJson(response, 404, { ok: false, error: "not_found" });
    return true;
  }

  function handleVoiceUpgrade(
    voiceWsServer: WebSocketServer,
    request: IncomingMessage,
    socket: Duplex,
    head: Buffer,
  ): boolean {
    const url = new URL(request.url ?? "/", "http://local");
    if (url.pathname !== VOICE_WS_PATH) return false;
    const token = url.searchParams.get("token") ?? "";
    const expiresAt = voiceWsTokens.get(token);
    if (!expiresAt || expiresAt <= Date.now()) {
      socket.end("HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n");
      return true;
    }
    voiceWsTokens.delete(token);
    voiceWsServer.handleUpgrade(request, socket, head, (ws) => {
      const voice = getVoiceService();
      let activeAttemptId: string | null = null;
      const sub = voice.onEvent((event) => {
        if (event.attemptId !== activeAttemptId) return;
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(event));
        }
      });
      ws.on("message", (data, isBinary) => {
        if (isBinary) {
          if (!activeAttemptId) return;
          const raw = Buffer.isBuffer(data) ? data : Buffer.concat(data as Buffer[]);
          const chunk = new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
          void voice.sendAudio({ attemptId: activeAttemptId, chunk });
          return;
        }
        try {
          const msg = JSON.parse(String(data)) as {
            type?: string;
            attemptId?: string;
            language?: string;
          };
          if (msg.type === "start" && typeof msg.attemptId === "string") {
            activeAttemptId = msg.attemptId;
            void voice.start({ attemptId: msg.attemptId, language: msg.language ?? "en-US" });
          } else if (msg.type === "finish" && typeof msg.attemptId === "string") {
            void voice.finish({ attemptId: msg.attemptId });
          } else if (msg.type === "cancel" && typeof msg.attemptId === "string") {
            void voice.cancel({ attemptId: msg.attemptId });
            if (activeAttemptId === msg.attemptId) activeAttemptId = null;
          }
        } catch {
          // mensaje JSON inválido: ignorar
        }
      });
      ws.on("close", () => {
        sub.dispose();
        if (activeAttemptId) {
          void voice.cancel({ attemptId: activeAttemptId });
          activeAttemptId = null;
        }
      });
      ws.on("error", () => ws.terminate());
    });
    return true;
  }

  async function listenOn(
    server: Server | NetServer,
    bindHost: string,
    firstPort: number,
    attempts = PORT_ATTEMPTS,
  ): Promise<number> {
    if (firstPort === 0) {
      return await new Promise<number>((resolveListen, rejectListen) => {
        server.once("error", rejectListen);
        server.listen(0, bindHost, () => {
          server.off("error", rejectListen);
          const addr = server.address();
          resolveListen(typeof addr === "object" && addr ? addr.port : 0);
        });
      });
    }
    for (let port = firstPort; port < firstPort + attempts; port += 1) {
      const ok = await new Promise<boolean>((resolveListen) => {
        const onError = () => {
          server.off("listening", onListening);
          resolveListen(false);
        };
        const onListening = () => {
          server.off("error", onError);
          resolveListen(true);
        };
        server.once("error", onError);
        server.once("listening", onListening);
        server.listen(port, bindHost);
      });
      if (ok) return port;
    }
    throw new Error(
      `No free port for Sunsam remote control (${firstPort}-${firstPort + attempts - 1})`,
    );
  }

  async function loadSecret(): Promise<string> {
    try {
      const stored = (await readFile(secretPath, "utf8")).trim();
      if (stored.length >= 32) return stored;
    } catch {
      // Primera vez: se genera abajo.
    }
    const secret = randomBytes(32).toString("base64url");
    await writePrivate(secretPath, secret);
    return secret;
  }

  async function start(): Promise<RunningState> {
    const config = await readConfig();
    const secret = await loadSecret();
    const devices = await readJson<Record<string, SunsamRelayDeviceRecord>>(devicesPath, {});
    const storedClients = await readJson<string[]>(clientsPath, []);
    pairedTokens = new Set(Array.isArray(storedClients) ? storedClients.filter((x) => typeof x === "string" && x.length >= 16) : []);

    const relay = new SunsamLocalRelayV2({
      secret,
      isAuthorized: (jwt) => isTokenAuthorized(secret, jwt),
      devices,
      persist: (snapshot) => {
        void writePrivate(devicesPath, JSON.stringify(snapshot)).catch((error: unknown) =>
          options.logger.warn("[sunsam-remote] could not save devices", { error: String(error) }),
        );
      },
    });
    const voiceWsServer = new WebSocketServer({ noServer: true, maxPayload: 1024 * 1024 });
    const webRoot = resolve(options.webRoot);
    const handleRequest = (request: IncomingMessage, response: ServerResponse) => {
      void handleSunsamHttp(request, response, secret)
        .then((handled) => (handled ? true : relay.handleHttp(request, response)))
        .then((handled) => (handled ? undefined : serveStatic(webRoot, request, response)))
        .catch((error: unknown) => {
          options.logger.warn("[sunsam-remote] request error", { error: String(error) });
          if (!response.headersSent) response.writeHead(500);
          response.end();
        });
    };
    const handleUpgrade = (request: IncomingMessage, socket: Duplex, head: Buffer) => {
      if (handleVoiceUpgrade(voiceWsServer, request, socket, head)) return;
      if (!relay.handleUpgrade(request, socket, head)) socket.destroy();
    };

    const preferredPort =
      Number.isInteger(config.port) && (config.port ?? 0) > 0 && (config.port ?? 0) < 65536
        ? (config.port as number)
        : SUNSAM_REMOTE_DEFAULT_PORT;
    const addresses = listSunsamRemoteAddresses(
      networkInterfaces(),
      await detectDefaultRouteIpv4(),
    );
    const host = resolveSunsamRemoteHost(config, addresses);
    const httpsEnabled = config.https ?? options.useHttps === true;
    const activeSockets = new Set<Socket>();

    if (!httpsEnabled) {
      const server = createServer(handleRequest);
      server.on("upgrade", handleUpgrade);
      server.on("close", () => {
        relay.close();
        voiceWsServer.close();
      });
      const port = await listenOn(server, "0.0.0.0", preferredPort);
      options.logger.info(`[sunsam-remote] local remote control listening on http://0.0.0.0:${port}`);
      return {
        publicServer: server,
        relay,
        voiceWsServer,
        port,
        loopbackPort: port,
        httpsEnabled: false,
        certSans: [],
        activeSockets,
        secret,
        host,
      };
    }

    // Modo HTTPS LAN: el móvil se conecta por TLS en 0.0.0.0:<port> (contexto seguro para micrófono en vivo)
    // y el proceso Main del escritorio habla por HTTP loopback en 127.0.0.1:<loopbackPort>.
    const tls = await ensureSunsamLocalTlsCert(options.configDir, [
      host,
      ...addresses.lan,
      ...addresses.tailscale,
    ]);
    const dual = createSunsamDualTlsListeners({
      tls,
      fallbackHost: `${host}:${preferredPort}`,
      defaultRoute: REMOTE_ROUTE,
      onRequest: handleRequest,
      onUpgrade: handleUpgrade,
    });
    const loopbackServer = createServer(handleRequest);
    loopbackServer.on("upgrade", handleUpgrade);

    const port = await listenOn(dual.tcpServer, "0.0.0.0", preferredPort);
    const loopbackPort = await listenOn(loopbackServer, "127.0.0.1", 0);
    dual.tcpServer.on("close", () => {
      relay.close();
      voiceWsServer.close();
    });

    options.logger.info(
      `[sunsam-remote] local remote control listening on https://0.0.0.0:${port} (loopback http://127.0.0.1:${loopbackPort})`,
    );
    return {
      publicServer: dual.tcpServer,
      httpsServer: dual.httpsServer,
      httpRedirectServer: dual.httpRedirectServer,
      loopbackServer,
      relay,
      voiceWsServer,
      port,
      loopbackPort,
      httpsEnabled: true,
      certSans: tls.sans,
      activeSockets: dual.activeSockets,
      secret,
      host,
    };
  }

  async function ensureRunning(): Promise<RunningState> {
    starting ??= start().catch((error: unknown) => {
      starting = undefined;
      throw error;
    });
    return starting;
  }

  async function buildLanInfo(): Promise<SunsamRemoteLanInfo> {
    const running = starting ? await starting.catch(() => undefined) : undefined;
    const config = await readConfig();
    const addresses = listSunsamRemoteAddresses(
      networkInterfaces(),
      await detectDefaultRouteIpv4(),
    );
    const host = running?.host ?? resolveSunsamRemoteHost(config, addresses);
    const port =
      running?.port ??
      (Number.isInteger(config.port) && (config.port ?? 0) > 0 && (config.port ?? 0) < 65536
        ? (config.port as number)
        : SUNSAM_REMOTE_DEFAULT_PORT);
    return {
      enabled: true,
      host,
      port,
      pin: currentPin,
      requirePin,
      pairedCount: pairedTokens.size,
      platform: currentRemotePlatform(),
      exePath: process.execPath,
    };
  }

  return {
    async getEndpoints(): Promise<SunsamLocalRemoteEndpoints> {
      const state = await ensureRunning();
      const addresses = listSunsamRemoteAddresses(
        networkInterfaces(),
        await detectDefaultRouteIpv4(),
      );
      const host = resolveSunsamRemoteHost(await readConfig(), addresses);
      state.host = host;
      if (state.httpsEnabled && state.httpsServer && !state.certSans.includes(host)) {
        const refreshed = await ensureSunsamLocalTlsCert(options.configDir, [
          host,
          ...addresses.lan,
          ...addresses.tailscale,
        ]);
        state.httpsServer.setSecureContext({ key: refreshed.keyPem, cert: refreshed.certPem });
        state.certSans = refreshed.sans;
      }
      const hostPart = host.includes(":") && !host.startsWith("[") ? `[${host}]` : host;
      const origin = `http://127.0.0.1:${state.loopbackPort}`;
      const protocol = state.httpsEnabled ? "https" : "http";
      const fragment = requirePin
        ? `#p=${encodeURIComponent(currentPairId)}`
        : `#k=${encodeURIComponent(state.secret)}`;
      return {
        origin,
        relayWsUrl: `ws://127.0.0.1:${state.loopbackPort}${WEB_REMOTE_CONTROL_RELAY_V2_WS_PATH}`,
        remoteUrl: `${protocol}://${hostPart}:${state.port}${REMOTE_ROUTE}${fragment}`,
        login: { userId: SUNSAM_LOCAL_USER_ID, jwt: state.secret },
      };
    },
    getLanInfo: buildLanInfo,
    async regeneratePin(): Promise<SunsamRemoteLanInfo> {
      currentPin = generatePin();
      currentPairId = generatePairId();
      failedPinAttempts.clear();
      return buildLanInfo();
    },
    async revokePairedClients(): Promise<SunsamRemoteLanInfo> {
      pairedTokens.clear();
      await persistPairedTokens();
      currentPin = generatePin();
      currentPairId = generatePairId();
      failedPinAttempts.clear();
      voiceWsTokens.clear();
      const running = starting ? await starting.catch(() => undefined) : undefined;
      running?.relay.kickAllTerminals();
      return buildLanInfo();
    },
    async stop(): Promise<void> {
      const current = await starting?.catch(() => undefined);
      starting = undefined;
      if (sharedVoiceService) {
        sharedVoiceService.dispose();
        sharedVoiceService = null;
      }
      if (!current) return;
      for (const socket of current.activeSockets) socket.destroy();
      const closeServer = (srv?: Server | HttpsServer | NetServer) =>
        new Promise<void>((resolveClose) => {
          if (!srv) return resolveClose();
          if ("closeAllConnections" in srv && typeof srv.closeAllConnections === "function") {
            srv.closeAllConnections();
          }
          if (!srv.listening) return resolveClose();
          srv.close(() => resolveClose());
        });
      await Promise.all([
        closeServer(current.publicServer),
        closeServer(current.loopbackServer),
      ]);
      current.httpsServer?.close();
      current.httpRedirectServer?.close();
    },
  };
}
