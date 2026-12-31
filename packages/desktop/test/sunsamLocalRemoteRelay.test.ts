import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { request as httpsRequest } from "node:https";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { WebSocket } from "ws";
import { Emitter } from "@zcode/rpc";
import type { VoiceInputEvent } from "@zcode/services";
import { buildSunsamFirewallCommands, formatSunsamPairingPin } from "@zcode/shared";
import {
  createSunsamLocalRemoteServer,
  listSunsamRemoteAddresses,
  resolveSunsamRemoteHost,
} from "../src/main/sunsamLocalRemoteRelay.js";
import { ensureSunsamLocalTlsCert } from "../src/main/sunsamLocalTlsCert.js";

type Message = Record<string, unknown>;

class Client {
  private readonly queue: Message[] = [];
  private waiters: Array<(message: Message) => void> = [];
  constructor(readonly socket: WebSocket) {
    socket.on("message", (raw) => {
      const message = JSON.parse(String(raw)) as Message;
      const waiter = this.waiters.shift();
      if (waiter) waiter(message);
      else this.queue.push(message);
    });
  }
  static open(url: string): Promise<Client> {
    const socket = new WebSocket(url);
    return new Promise((resolve, reject) => {
      socket.once("open", () => resolve(new Client(socket)));
      socket.once("error", reject);
      socket.once("unexpected-response", (_request, response) =>
        reject(new Error(`HTTP ${response.statusCode}`)),
      );
    });
  }
  send(message: Message): void {
    this.socket.send(JSON.stringify(message));
  }
  next(): Promise<Message> {
    const queued = this.queue.shift();
    if (queued) return Promise.resolve(queued);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), 3000);
      this.waiters.push((message) => {
        clearTimeout(timer);
        resolve(message);
      });
    });
  }
  close(): void {
    this.socket.close();
  }
}

const cleanups: Array<() => Promise<void>> = [];
afterEach(async () => {
  while (cleanups.length) await cleanups.pop()?.();
});

async function startServer(config?: Record<string, unknown>) {
  const dir = await mkdtemp(join(tmpdir(), "sunsam-remote-"));
  const webRoot = join(dir, "web");
  await mkdir(join(webRoot, "assets"), { recursive: true });
  await writeFile(join(webRoot, "index.html"), "<!doctype html><title>remote</title>");
  await writeFile(join(webRoot, "assets", "app.js"), "console.log(1)");
  const configDir = join(dir, "config");
  await mkdir(configDir, { recursive: true });
  await writeFile(
    join(configDir, "sunsam-remote-control.json"),
    JSON.stringify({ port: 47950 + Math.floor(Math.random() * 40), host: "lan", ...config }),
  );
  const server = createSunsamLocalRemoteServer({
    webRoot,
    configDir,
    logger: { info: () => {}, warn: () => {} },
  });
  cleanups.push(async () => {
    await server.stop();
    await rm(dir, { recursive: true, force: true });
  });
  const endpoints = await server.getEndpoints();
  const port = new URL(endpoints.relayWsUrl).port;
  const api = async (path: string, body?: unknown, jwt = endpoints.login.jwt) => {
    const response = await fetch(`${endpoints.origin}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, body: (await response.json()) as Message };
  };
  const token = async (role: "device" | "terminal") =>
    String(((await api("/api/v1/remote/token", { role })).body.data as Message).token);
  const connect = async (role: "device" | "terminal", deviceSid: string) => {
    const client = await Client.open(`${endpoints.relayWsUrl}?token=${await token(role)}`);
    cleanups.push(async () => client.close());
    client.send({ type: "auth_init", device_sid: deviceSid, client_ts: 1 });
    return { client, ack: await client.next() };
  };
  return { server, endpoints, port, configDir, api, token, connect };
}

describe("Sunsam local remote relay (Relay V2)", () => {
  it("requires the local secret for every API call", async () => {
    const { api } = await startServer();
    expect((await api("/api/v1/remote/device", undefined, "wrong")).status).toBe(401);
    expect((await api("/api/v1/remote/token", { role: "device" }, "")).status).toBe(401);
    expect((await api("/api/v1/remote/token", { role: "admin" })).body.code).toBe(3001);
    // Las notificaciones push necesitan un servicio externo: se informan como no disponibles.
    expect((await api("/api/v1/remote/notification/status")).status).toBe(404);
  });

  it("pairs desktop and phone, notifies status changes and forwards data both ways", async () => {
    const { api, connect } = await startServer();
    const sid = String(
      ((await api("/api/v1/remote/device", { device_mid: "m" })).body.data as Message).device_sid,
    );
    const desktop = await connect("device", sid);
    expect(desktop.ack).toMatchObject({ type: "auth_ack", pair_status: "waiting" });

    const phone = await connect("terminal", sid);
    expect(phone.ack).toMatchObject({ type: "auth_ack", pair_status: "matched" });
    expect(String(phone.ack.terminal_sid)).toMatch(/^t_/);
    expect(await desktop.client.next()).toMatchObject({
      type: "pair_status_ack",
      pair_status: "matched",
    });
    // V2: marcas de tiempo en segundos.
    expect(Number(phone.ack.server_ts)).toBeLessThan(1e11);

    phone.client.send({ type: "data", payload: { zcode_type: "bootstrap-request" } });
    expect(await desktop.client.next()).toMatchObject({
      type: "data",
      payload: { zcode_type: "bootstrap-request" },
    });
    desktop.client.send({ type: "data", payload: { zcode_type: "bootstrap-response" } });
    expect(await phone.client.next()).toMatchObject({ type: "data" });

    const listed = (await api("/api/v1/remote/device")).body.data as Message[];
    expect(listed[0]).toMatchObject({ device_sid: sid, online: true });

    phone.client.close();
    expect(await desktop.client.next()).toMatchObject({
      type: "pair_status_ack",
      pair_status: "waiting",
    });
  });

  it("accepts each token once, kicks a replaced phone and tells the phone when the desktop leaves", async () => {
    const { api, token, connect, endpoints } = await startServer();
    const sid = String(
      ((await api("/api/v1/remote/device", { device_mid: "m" })).body.data as Message).device_sid,
    );
    const once = await token("terminal");
    const first = await Client.open(`${endpoints.relayWsUrl}?token=${once}`);
    cleanups.push(async () => first.close());
    await expect(Client.open(`${endpoints.relayWsUrl}?token=${once}`)).rejects.toThrow(/401/);

    const desktop = await connect("device", sid);
    const oldPhone = await connect("terminal", sid);
    expect(await desktop.client.next()).toMatchObject({ pair_status: "matched" });
    const newPhone = await connect("terminal", sid);
    expect(await oldPhone.client.next()).toMatchObject({ type: "error", code: "KICKED" });
    expect(newPhone.ack).toMatchObject({ pair_status: "matched" });

    desktop.client.close();
    expect(await newPhone.client.next()).toMatchObject({ pair_status: "waiting" });
    expect(await newPhone.client.next()).toMatchObject({ type: "error", code: "DEVICE_OFFLINE" });
  });

  it("rejects unknown devices and keeps the secret and devices across restarts", async () => {
    const { api, connect, configDir } = await startServer();
    expect((await connect("terminal", "nope")).ack).toMatchObject({
      type: "error",
      code: "AUTH_FAILED",
    });
    const sid = String(
      ((await api("/api/v1/remote/device", { device_mid: "m" })).body.data as Message).device_sid,
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    const saved = JSON.parse(
      await readFile(join(configDir, "sunsam-remote-devices.json"), "utf8"),
    ) as Record<string, Message>;
    expect(saved[sid]).toMatchObject({ device_mid: "m" });
    expect(
      (await readFile(join(configDir, "sunsam-remote-secret"), "utf8")).length,
    ).toBeGreaterThan(30);
  });

  it("serves the mobile page and its assets, and nothing outside it", async () => {
    const { endpoints, port } = await startServer();
    expect(endpoints.remoteUrl).toMatch(new RegExp(`^http://.+:${port}/remote/v4#k=`));
    const base = `http://127.0.0.1:${port}`;
    const page = await fetch(`${base}/remote/v4?sid=x`);
    expect(page.status).toBe(200);
    expect(await page.text()).toContain("<title>remote</title>");
    const asset = await fetch(`${base}/remote/v4/assets/app.js`);
    expect(asset.headers.get("content-type")).toContain("javascript");
    expect((await fetch(`${base}/remote/v4/../../config/x`)).status).not.toBe(200);
    expect((await fetch(`${base}/other`)).status).toBe(404);
  });
});

describe("Sunsam remote host selection", () => {
  const interfaces = {
    "vEthernet (WSL)": [{ family: "IPv4", internal: false, address: "172.20.0.1" }],
    "Wi-Fi": [{ family: "IPv4", internal: false, address: "192.168.1.20" }],
    Tailscale: [{ family: "IPv4", internal: false, address: "100.101.102.103" }],
    Loopback: [{ family: "IPv4", internal: true, address: "127.0.0.1" }],
  } as unknown as Parameters<typeof listSunsamRemoteAddresses>[0];

  it("puts the default-route address first, ahead of VirtualBox's 192.168.56.x", () => {
    const pc = {
      Ethernet: [{ family: "IPv4", internal: false, address: "192.168.1.8" }],
      "Ethernet 2": [{ family: "IPv4", internal: false, address: "192.168.56.1" }],
    } as unknown as Parameters<typeof listSunsamRemoteAddresses>[0];
    expect(listSunsamRemoteAddresses(pc).lan).toEqual(["192.168.1.8", "192.168.56.1"]);
    expect(listSunsamRemoteAddresses(pc, "192.168.56.1").lan[0]).toBe("192.168.56.1");
  });

  it("puts Wi-Fi before virtual adapters and recognises Tailscale", () => {
    expect(listSunsamRemoteAddresses(interfaces)).toEqual({
      lan: ["192.168.1.20", "172.20.0.1"],
      tailscale: ["100.101.102.103"],
    });
  });

  it("uses Tailscale in auto mode when present, the LAN otherwise, or a fixed host", () => {
    const addresses = listSunsamRemoteAddresses(interfaces);
    expect(resolveSunsamRemoteHost({}, addresses)).toBe("100.101.102.103");
    expect(resolveSunsamRemoteHost({ host: "lan" }, addresses)).toBe("192.168.1.20");
    expect(resolveSunsamRemoteHost({}, { lan: ["192.168.1.20"], tailscale: [] })).toBe(
      "192.168.1.20",
    );
    expect(resolveSunsamRemoteHost({ host: "pc.tail1234.ts.net" }, addresses)).toBe(
      "pc.tail1234.ts.net",
    );
  });
});

describe("Sunsam LAN pairing PIN, firewall helper, Google quota, and mobile voice endpoints", () => {
  it("formats 6-digit PIN and builds OS-specific firewall commands", () => {
    expect(formatSunsamPairingPin("482917")).toBe("482 917");
    expect(buildSunsamFirewallCommands("win32", 47831)[0]?.command).toContain("New-NetFirewallRule");
    expect(buildSunsamFirewallCommands("win32", 47831)[0]?.command).toContain("47831");
    expect(buildSunsamFirewallCommands("linux", 47831).map((c) => c.command).join(" ")).toContain("ufw allow 47831/tcp");
    expect(buildSunsamFirewallCommands("darwin", 47831)[0]?.command).toContain("socketfilterfw");
  });

  it("enforces PIN pairing, rate-limits wrong PINs, revokes phones, and serves Google quota + voice", async () => {
    const dir = await mkdtemp(join(tmpdir(), "sunsam-remote-pin-"));
    const webRoot = join(dir, "web");
    await mkdir(webRoot, { recursive: true });
    await writeFile(join(webRoot, "index.html"), "<!doctype html><title>remote</title>");
    const configDir = join(dir, "config");
    await mkdir(configDir, { recursive: true });
    await writeFile(
      join(configDir, "sunsam-remote-control.json"),
      JSON.stringify({ port: 48200 + Math.floor(Math.random() * 40), host: "lan" }),
    );

    const server = createSunsamLocalRemoteServer({
      webRoot,
      configDir,
      logger: { info: () => {}, warn: () => {} },
      requirePin: true,
      readAntigravityQuota: async () => ({
        groups: [
          {
            name: "Gemini",
            buckets: [{ id: "5h", name: "5h", window: "fiveHour", remainingFraction: 0.85 }],
          },
        ],
      }),
      createVoiceService: () => {
        const emitter = new Emitter<VoiceInputEvent>();
        let receivedBytes = 0;
        let lastLang = "";
        return {
          onEvent: emitter.event,
          async start({ attemptId, language }) {
            receivedBytes = 0;
            lastLang = language;
            queueMicrotask(() => emitter.fire({ attemptId, type: "started", language }));
          },
          async sendAudio({ chunk }) {
            receivedBytes += chunk.byteLength;
          },
          async finish({ attemptId }) {
            emitter.fire({
              attemptId,
              type: "completed",
              text: `ok:${lastLang}:${receivedBytes}`,
              language: lastLang,
            });
          },
          async cancel() {},
          dispose() {
            emitter.dispose();
          },
        };
      },
    });
    cleanups.push(async () => {
      await server.stop();
      await rm(dir, { recursive: true, force: true });
    });

    const endpoints = await server.getEndpoints();
    const info = await server.getLanInfo();
    expect(info.requirePin).toBe(true);
    expect(info.pin).toMatch(/^\d{6}$/);
    // QR must carry #p= pairId, NEVER the raw secret #k=
    expect(new URL(endpoints.remoteUrl).hash).toMatch(/^#p=/);
    expect(endpoints.remoteUrl).not.toContain(endpoints.login.jwt);

    const pairId = new URLSearchParams(new URL(endpoints.remoteUrl).hash.slice(1)).get("p");

    // Wrong PIN fails with 403
    const wrong = await fetch(`${endpoints.origin}/api/v1/sunsam/pair`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: "000000", pairId }),
    });
    expect(wrong.status).toBe(403);

    // Correct PIN issues a per-phone token
    const paired = await fetch(`${endpoints.origin}/api/v1/sunsam/pair`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: info.pin, pairId }),
    });
    expect(paired.status).toBe(200);
    const pairedBody = (await paired.json()) as { ok: boolean; token: string };
    expect(pairedBody.ok).toBe(true);
    expect(pairedBody.token.length).toBeGreaterThan(20);

    // Paired token can check validity, fetch Google quota, and transcribe via TinyASR
    const check = await fetch(`${endpoints.origin}/api/v1/sunsam/pair/check`, {
      headers: { Authorization: `Bearer ${pairedBody.token}` },
    });
    expect(check.status).toBe(200);

    const quotaRes = await fetch(`${endpoints.origin}/api/v1/sunsam/antigravity/quota`, {
      headers: { Authorization: `Bearer ${pairedBody.token}` },
    });
    expect(quotaRes.status).toBe(200);
    expect(await quotaRes.json()).toMatchObject({
      ok: true,
      value: { groups: [{ name: "Gemini" }] },
    });

    const pcm = new Uint8Array(3200);
    const voiceRes = await fetch(`${endpoints.origin}/api/v1/sunsam/voice/transcribe`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${pairedBody.token}`,
        "Content-Type": "application/octet-stream",
        "X-Sunsam-Voice-Language": "es-ES",
      },
      body: pcm,
    });
    expect(voiceRes.status).toBe(200);
    expect(await voiceRes.json()).toEqual({ ok: true, text: "ok:es-ES:3200", language: "es-ES" });

    // Unauthenticated quota & voice requests are rejected with 401
    expect((await fetch(`${endpoints.origin}/api/v1/sunsam/antigravity/quota`)).status).toBe(401);
    expect(
      (await fetch(`${endpoints.origin}/api/v1/sunsam/voice/transcribe`, { method: "POST", body: pcm }))
        .status,
    ).toBe(401);

    // Revoking paired clients invalidates the phone token and rotates the PIN
    const afterRevoke = await server.revokePairedClients();
    expect(afterRevoke.pairedCount).toBe(0);
    const checkAfterRevoke = await fetch(`${endpoints.origin}/api/v1/sunsam/pair/check`, {
      headers: { Authorization: `Bearer ${pairedBody.token}` },
    });
    expect(checkAfterRevoke.status).toBe(401);

    // 5 consecutive wrong PINs trigger 429 rate limiting (even if followed by the correct PIN)
    for (let i = 0; i < 4; i++) {
      const r = await fetch(`${endpoints.origin}/api/v1/sunsam/pair`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: "000000" }),
      });
      expect(r.status).toBe(403);
    }
    const fifthWrong = await fetch(`${endpoints.origin}/api/v1/sunsam/pair`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: "000000" }),
    });
    expect(fifthWrong.status).toBe(429);
    const locked = await fetch(`${endpoints.origin}/api/v1/sunsam/pair`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: afterRevoke.pin }),
    });
    expect(locked.status).toBe(429);
  });

  it("serves mobile over local HTTPS + WSS (with HTTP->HTTPS redirect) while desktop stays HTTP loopback", async () => {
    const dir = await mkdtemp(join(tmpdir(), "sunsam-remote-https-"));
    const webRoot = join(dir, "web");
    await mkdir(webRoot, { recursive: true });
    await writeFile(join(webRoot, "index.html"), "<!doctype html><title>remote-https</title>");
    const configDir = join(dir, "config");
    await mkdir(configDir, { recursive: true });
    await writeFile(
      join(configDir, "sunsam-remote-control.json"),
      JSON.stringify({ port: 48300 + Math.floor(Math.random() * 40), host: "127.0.0.1" }),
    );

    const server = createSunsamLocalRemoteServer({
      webRoot,
      configDir,
      logger: { info: () => {}, warn: () => {} },
      requirePin: true,
      useHttps: true,
      createVoiceService: () => {
        const emitter = new Emitter<VoiceInputEvent>();
        let receivedBytes = 0;
        let lastLang = "";
        return {
          onEvent: emitter.event,
          async start({ attemptId, language }) {
            receivedBytes = 0;
            lastLang = language;
            queueMicrotask(() => emitter.fire({ attemptId, type: "started", language }));
          },
          async sendAudio({ attemptId, chunk }) {
            receivedBytes += chunk.byteLength;
            emitter.fire({ attemptId, type: "result", text: `parcial:${receivedBytes}`, language: lastLang });
          },
          async finish({ attemptId }) {
            emitter.fire({
              attemptId,
              type: "completed",
              text: `final:${lastLang}:${receivedBytes}`,
              language: lastLang,
            });
          },
          async cancel() {},
          dispose() {
            emitter.dispose();
          },
        };
      },
    });
    cleanups.push(async () => {
      await server.stop();
      await rm(dir, { recursive: true, force: true });
    });

    const endpoints = await server.getEndpoints();
    const info = await server.getLanInfo();
    expect(endpoints.remoteUrl).toMatch(new RegExp(`^https://127\\.0\\.0\\.1:${info.port}/remote/v4#p=`));
    expect(endpoints.origin).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/);
    expect(endpoints.relayWsUrl).toMatch(/^ws:\/\/127\.0\.0\.1:\d+\/api\/v1\/remote\/ws2$/);
    expect(new URL(endpoints.origin).port).not.toBe(String(info.port));

    // Cached TLS cert has valid PEM and is reused across calls
    const tls = JSON.parse(await readFile(join(configDir, "sunsam-remote-tls.json"), "utf8")) as {
      certPem: string;
      keyPem: string;
      sans: string[];
    };
    expect(tls.certPem).toContain("BEGIN CERTIFICATE");
    expect(tls.sans).toContain("127.0.0.1");
    const reused = await ensureSunsamLocalTlsCert(configDir, ["127.0.0.1"]);
    expect(reused.certPem).toBe(tls.certPem);

    // Plain HTTP hit on the LAN port redirects 302 to HTTPS
    const httpHit = await fetch(`http://127.0.0.1:${info.port}/remote/v4`, { redirect: "manual" });
    expect(httpHit.status).toBe(302);
    expect(httpHit.headers.get("location")).toBe(`https://127.0.0.1:${info.port}/remote/v4`);

    // Helper using Node's native TLS verification against our generated self-signed cert
    const httpsReq = (
      path: string,
      opts: { method?: string; headers?: Record<string, string>; body?: string } = {},
    ) =>
      new Promise<{ status: number; text: string }>((resolveReq, rejectReq) => {
        const req = httpsRequest(
          {
            hostname: "127.0.0.1",
            port: info.port,
            path,
            method: opts.method ?? "GET",
            headers: opts.headers,
            ca: tls.certPem,
          },
          (res) => {
            const chunks: Buffer[] = [];
            res.on("data", (c) => chunks.push(Buffer.from(c as Buffer)));
            res.on("end", () =>
              resolveReq({
                status: res.statusCode ?? 0,
                text: Buffer.concat(chunks).toString("utf8"),
              }),
            );
          },
        );
        req.on("error", rejectReq);
        if (opts.body) req.write(opts.body);
        req.end();
      });

    // 1. Static SPA over HTTPS
    const page = await httpsReq("/remote/v4");
    expect(page.status).toBe(200);
    expect(page.text).toContain("<title>remote-https</title>");

    // 2. PIN pairing over HTTPS
    const pairRes = await httpsReq("/api/v1/sunsam/pair", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: info.pin }),
    });
    expect(pairRes.status).toBe(200);
    const { token: phoneJwt } = JSON.parse(pairRes.text) as { ok: boolean; token: string };

    // 3. Real-time voice dictation over WSS (simulating mobile in-page mic stream)
    const voiceTokenRes = await httpsReq("/api/v1/sunsam/voice/token", {
      method: "POST",
      headers: { Authorization: `Bearer ${phoneJwt}` },
    });
    expect(voiceTokenRes.status).toBe(200);
    const { token: wsToken } = JSON.parse(voiceTokenRes.text) as { ok: boolean; token: string };

    const voiceEvents = await new Promise<Message[]>((resolveEvents, rejectEvents) => {
      const ws = new WebSocket(`wss://127.0.0.1:${info.port}/api/v1/sunsam/voice/ws?token=${encodeURIComponent(wsToken)}`, {
        ca: tls.certPem,
      });
      const events: Message[] = [];
      ws.on("open", () => {
        ws.send(JSON.stringify({ type: "start", attemptId: "m1", language: "es-ES" }));
      });
      ws.on("message", (raw) => {
        const ev = JSON.parse(String(raw)) as Message;
        events.push(ev);
        if (ev.type === "started") {
          ws.send(Buffer.alloc(3200, 7));
          ws.send(JSON.stringify({ type: "finish", attemptId: "m1" }));
        } else if (ev.type === "completed") {
          ws.close();
          resolveEvents(events);
        }
      });
      ws.on("error", rejectEvents);
    });
    expect(voiceEvents).toEqual([
      { attemptId: "m1", type: "started", language: "es-ES" },
      { attemptId: "m1", type: "result", text: "parcial:3200", language: "es-ES" },
      { attemptId: "m1", type: "completed", text: "final:es-ES:3200", language: "es-ES" },
    ]);

    // 4. Desktop loopback WS <-> Mobile WSS Relay V2 pairing works end-to-end
    const regRes = await fetch(`${endpoints.origin}/api/v1/remote/device`, {
      method: "POST",
      headers: { Authorization: `Bearer ${endpoints.login.jwt}`, "Content-Type": "application/json" },
      body: JSON.stringify({ device_mid: "m-https" }),
    });
    const deviceSid = String(((await regRes.json()) as { data: { device_sid: string } }).data.device_sid);
    const devTokRes = await fetch(`${endpoints.origin}/api/v1/remote/token`, {
      method: "POST",
      headers: { Authorization: `Bearer ${endpoints.login.jwt}`, "Content-Type": "application/json" },
      body: JSON.stringify({ role: "device" }),
    });
    const devTok = String(((await devTokRes.json()) as { data: { token: string } }).data.token);
    const desktopWs = await Client.open(`${endpoints.relayWsUrl}?token=${devTok}`);
    cleanups.push(async () => desktopWs.close());
    desktopWs.send({ type: "auth_init", device_sid: deviceSid, client_ts: 1 });
    expect(await desktopWs.next()).toMatchObject({ type: "auth_ack", pair_status: "waiting" });

    const termTokRes = await httpsReq("/api/v1/remote/token", {
      method: "POST",
      headers: { Authorization: `Bearer ${phoneJwt}`, "Content-Type": "application/json" },
      body: JSON.stringify({ role: "terminal" }),
    });
    const termTok = String((JSON.parse(termTokRes.text) as { data: { token: string } }).data.token);
    const mobileSocket = new WebSocket(
      `wss://127.0.0.1:${info.port}/api/v1/remote/ws2?token=${encodeURIComponent(termTok)}`,
      { ca: tls.certPem },
    );
    await new Promise<void>((res, rej) => {
      mobileSocket.once("open", () => res());
      mobileSocket.once("error", rej);
    });
    const mobileClient = new Client(mobileSocket);
    cleanups.push(async () => mobileClient.close());
    mobileClient.send({ type: "auth_init", device_sid: deviceSid, client_ts: 1 });
    expect(await mobileClient.next()).toMatchObject({ type: "auth_ack", pair_status: "matched" });
    expect(await desktopWs.next()).toMatchObject({ type: "pair_status_ack", pair_status: "matched" });

    mobileClient.send({ type: "data", payload: { zcode_type: "https-ping" } });
    expect(await desktopWs.next()).toMatchObject({
      type: "data",
      payload: { zcode_type: "https-ping" },
    });
  });
});
