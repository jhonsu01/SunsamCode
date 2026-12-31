/**
 * Sunsam: certificado TLS autofirmado local (X.509 v3 con SAN de IP/hostname) para el servidor
 * LAN del control remoto móvil.
 *
 * Los navegadores móviles (Android Chrome / iOS Safari) sólo exponen `navigator.mediaDevices.getUserMedia`
 * (micrófono en vivo dentro de la página) en contextos seguros (`https://`). Usar `node-forge`
 * (ya incluido en `@zcode/desktop`) nos permite generar y cachear un certificado válido por 365 días
 * con todas las IPs LAN/Tailscale activas sin dependencias externas ni OpenSSL del sistema.
 */
import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer as createHttpServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { createServer as createHttpsServer, type Server as HttpsServer } from "node:https";
import { createRequire } from "node:module";
import { createServer as createNetServer, isIP, type Server as NetServer, type Socket } from "node:net";
import { dirname, join } from "node:path";
import type { Duplex } from "node:stream";

interface ForgeModule {
  md: { sha256: { create(): unknown } };
  pki: {
    rsa: {
      generateKeyPair(options: { bits: number }): {
        publicKey: unknown;
        privateKey: unknown;
      };
    };
    createCertificate(): {
      publicKey: unknown;
      serialNumber: string;
      validity: { notBefore: Date; notAfter: Date };
      setSubject(attrs: Array<{ name: string; value: string }>): void;
      setIssuer(attrs: Array<{ name: string; value: string }>): void;
      setExtensions(exts: Array<Record<string, unknown>>): void;
      sign(privateKey: unknown, md: unknown): void;
    };
    certificateToPem(cert: unknown): string;
    privateKeyToPem(key: unknown): string;
  };
}

const require = createRequire(import.meta.url);
let cachedForge: ForgeModule | null = null;

function loadForge(): ForgeModule {
  cachedForge ??= require("node-forge") as ForgeModule;
  return cachedForge;
}

export interface SunsamLocalTlsCert {
  keyPem: string;
  certPem: string;
  sans: string[];
  expiresAt: number;
}

const CERT_FILENAME = "sunsam-remote-tls.json";
// Límite de Apple iOS/macOS es 398 días; 365 días es seguro en todas las plataformas.
const CERT_VALIDITY_DAYS = 365;
const RENEW_MARGIN_MS = 7 * 24 * 60 * 60 * 1000;

function normalizeHosts(hosts: readonly string[]): string[] {
  const unique = new Set<string>(["127.0.0.1", "localhost"]);
  for (const raw of hosts) {
    const trimmed = raw.trim().replace(/^\[|\]$/g, "");
    if (trimmed) unique.add(trimmed);
  }
  return [...unique].sort();
}

function generateSelfSignedCert(sans: string[]): SunsamLocalTlsCert {
  const forge = loadForge();
  const keys = forge.pki.rsa.generateKeyPair({ bits: 2048 });
  const cert = forge.pki.createCertificate();
  cert.publicKey = keys.publicKey;
  // Primer octeto 01 garantiza entero positivo ASN.1; 15 bytes aleatorios evitan colisión de serie.
  cert.serialNumber = `01${randomBytes(15).toString("hex")}`;

  const now = Date.now();
  // 5 minutos hacia atrás para tolerar ligeros desfases de reloj entre PC y móvil.
  const notBefore = new Date(now - 5 * 60 * 1000);
  const expiresAt = now + CERT_VALIDITY_DAYS * 24 * 60 * 60 * 1000;
  const notAfter = new Date(expiresAt);
  cert.validity.notBefore = notBefore;
  cert.validity.notAfter = notAfter;

  const attrs = [
    { name: "commonName", value: "Sunsam Code Local LAN" },
    { name: "organizationName", value: "Sunsam Code" },
  ];
  cert.setSubject(attrs);
  cert.setIssuer(attrs);

  const altNames = sans.map((host) =>
    isIP(host) !== 0 ? { type: 7, ip: host } : { type: 2, value: host },
  );
  cert.setExtensions([
    { name: "basicConstraints", cA: false },
    {
      name: "keyUsage",
      digitalSignature: true,
      keyEncipherment: true,
    },
    {
      name: "extKeyUsage",
      serverAuth: true,
    },
    {
      name: "subjectAltName",
      altNames,
    },
  ]);

  cert.sign(keys.privateKey, forge.md.sha256.create());
  return {
    keyPem: forge.pki.privateKeyToPem(keys.privateKey),
    certPem: forge.pki.certificateToPem(cert),
    sans,
    expiresAt,
  };
}

/**
 * Devuelve un certificado TLS local persistido en `configDir/sunsam-remote-tls.json` que cubre
 * todos los `hosts` indicados; lo regenera automáticamente si falta algún host o está por caducar.
 */
export async function ensureSunsamLocalTlsCert(
  configDir: string,
  hosts: readonly string[],
): Promise<SunsamLocalTlsCert> {
  const requiredSans = normalizeHosts(hosts);
  const certPath = join(configDir, CERT_FILENAME);

  try {
    const stored = JSON.parse(await readFile(certPath, "utf8")) as Partial<SunsamLocalTlsCert>;
    const validStrings =
      typeof stored.keyPem === "string" &&
      stored.keyPem.includes("PRIVATE KEY") &&
      typeof stored.certPem === "string" &&
      stored.certPem.includes("BEGIN CERTIFICATE") &&
      Array.isArray(stored.sans) &&
      typeof stored.expiresAt === "number";
    if (
      validStrings &&
      (stored.expiresAt as number) - Date.now() > RENEW_MARGIN_MS &&
      requiredSans.every((san) => (stored.sans as string[]).includes(san))
    ) {
      return stored as SunsamLocalTlsCert;
    }
  } catch {
    // No existe o está corrupto: se genera abajo.
  }

  const generated = generateSelfSignedCert(requiredSans);
  await mkdir(dirname(certPath), { recursive: true, mode: 0o700 });
  await writeFile(certPath, JSON.stringify(generated), { encoding: "utf8", mode: 0o600 });
  return generated;
}

export interface SunsamDualTlsListeners {
  tcpServer: NetServer;
  httpsServer: HttpsServer;
  httpRedirectServer: Server;
  activeSockets: Set<Socket>;
}

/**
 * Crea el multiplexor TCP en un solo puerto LAN:
 * - Si el primer byte es `0x16` (TLS ClientHello), entrega el socket a `httpsServer` (HTTPS + WSS).
 * - Si llega HTTP plano (p. ej. un marcador antiguo), redirige `302` a `https://` en el mismo puerto.
 */
export function createSunsamDualTlsListeners(options: {
  tls: SunsamLocalTlsCert;
  fallbackHost: string;
  defaultRoute: string;
  onRequest: (request: IncomingMessage, response: ServerResponse) => void;
  onUpgrade: (request: IncomingMessage, socket: Duplex, head: Buffer) => void;
}): SunsamDualTlsListeners {
  const httpsServer = createHttpsServer(
    { key: options.tls.keyPem, cert: options.tls.certPem },
    options.onRequest,
  );
  httpsServer.on("upgrade", options.onUpgrade);

  const httpRedirectServer = createHttpServer((request, response) => {
    const hostHeader = request.headers.host || options.fallbackHost;
    const targetUrl = `https://${hostHeader}${request.url ?? options.defaultRoute}`;
    response.writeHead(302, { Location: targetUrl, "Cache-Control": "no-store" });
    response.end();
  });

  const activeSockets = new Set<Socket>();
  const tcpServer = createNetServer((socket) => {
    activeSockets.add(socket);
    socket.once("close", () => activeSockets.delete(socket));
    socket.on("error", () => socket.destroy());
    socket.once("readable", () => {
      const chunk = socket.read() as Buffer | null;
      if (!chunk || chunk.length === 0) return;
      socket.unshift(chunk);
      if (chunk[0] === 0x16) {
        httpsServer.emit("connection", socket);
      } else {
        httpRedirectServer.emit("connection", socket);
      }
    });
  });

  return { tcpServer, httpsServer, httpRedirectServer, activeSockets };
}
