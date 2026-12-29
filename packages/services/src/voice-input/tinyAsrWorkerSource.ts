/**
 * Código autocontenido del Worker (`worker_threads`) que ejecuta `tinyasr-relaxed.wasm`
 * (o `tinyasr.wasm` si el procesador no soporta Relaxed SIMD) fuera del hilo principal del Host.
 *
 * Incluye tanto el motor de reconocimiento (`tinyasr_*`) como el detector de idioma hablado
 * (`tinylid_*`), ambos en el mismo binario WebAssembly con instancias de memoria separadas
 * para que puedan operar sin interferirse.
 */
export const TINYASR_WORKER_SOURCE = `
"use strict";
const { parentPort } = require("node:worker_threads");

let asrEx = null;
let vadBytes = null;
let paraBytes = null;
const models = Object.create(null);
let activeModel = 0;
let session = 0;
const BEAM = 1;

let lidEx = null;
let lidHandle = 0;
let lidLangs = [];

function asrMem() {
  return new Uint8Array(asrEx.memory.buffer);
}

function asrStr(ptr) {
  if (!ptr) return "";
  const m = asrMem();
  let end = ptr;
  while (m[end]) end++;
  return new TextDecoder().decode(m.slice(ptr, end));
}

function asrPut(bytes) {
  const ptr = asrEx.tinyasr_alloc(bytes.length);
  asrMem().set(bytes, ptr);
  return [ptr, bytes.length];
}

function asrFree(pair) {
  asrEx.tinyasr_dealloc(pair[0], pair[1]);
}

function asrCstr(text) {
  return asrPut(new TextEncoder().encode(text + "\\0"));
}

function asrWithPcm(f32, fn) {
  const ptr = asrEx.tinyasr_alloc(f32.length * 4);
  new Float32Array(asrEx.memory.buffer, ptr, f32.length).set(f32);
  try {
    return fn(ptr);
  } finally {
    asrEx.tinyasr_dealloc(ptr, f32.length * 4);
  }
}

function lidMem() {
  return new Uint8Array(lidEx.memory.buffer);
}

function lidStr(ptr) {
  if (!ptr) return "";
  const m = lidMem();
  let end = ptr;
  while (m[end]) end++;
  return new TextDecoder().decode(m.slice(ptr, end));
}

function instantiateWasm(wasmBytes) {
  const mod = new WebAssembly.Module(wasmBytes);
  return new WebAssembly.Instance(mod, {
    env: { now: () => performance.now() / 1000 },
  }).exports;
}

function loadModel(file, buf) {
  if (models[file]) return;
  const a = asrPut(new Uint8Array(buf));
  const v = asrPut(vadBytes);
  const err = asrEx.tinyasr_alloc(256);
  asrMem()[err] = 0;
  const handle = asrEx.tinyasr_load(a[0], a[1], v[0], v[1], err, 256);
  asrFree(a);
  asrFree(v);
  const errMsg = asrStr(err);
  asrEx.tinyasr_dealloc(err, 256);
  if (!handle) {
    throw new Error(errMsg || "tinyasr_load failed for " + file);
  }
  if (paraBytes && paraBytes.length > 0) {
    const p = asrPut(paraBytes);
    const pe = asrEx.tinyasr_alloc(256);
    asrMem()[pe] = 0;
    asrEx.tinyasr_set_para(handle, p[0], p[1], pe, 256);
    asrFree(p);
    asrEx.tinyasr_dealloc(pe, 256);
  }
  models[file] = handle;
}

function freeSession() {
  if (session) {
    asrEx.tinyasr_session_free(session);
    session = 0;
  }
}

function newSession(file, lang) {
  freeSession();
  const handle = models[file];
  if (!handle) throw new Error("Model not loaded: " + file);
  activeModel = handle;
  const l = asrCstr(lang);
  const err = asrEx.tinyasr_alloc(512);
  asrMem()[err] = 0;
  const s = asrEx.tinyasr_session_new(
    activeModel,
    l[0],
    asrEx.tinyasr_clock(),
    BEAM,
    0,
    err,
    512,
  );
  const errMsg = asrStr(err);
  asrFree(l);
  asrEx.tinyasr_dealloc(err, 512);
  if (!s) throw new Error(errMsg || "tinyasr_session_new failed for " + lang);
  session = s;
}

function parseEvents(ptr) {
  const raw = asrStr(ptr);
  if (!raw) return [];
  return JSON.parse(raw);
}

parentPort.on("message", (msg) => {
  const { id, type } = msg;
  try {
    if (type === "init") {
      vadBytes = new Uint8Array(msg.vad);
      paraBytes = msg.para ? new Uint8Array(msg.para) : null;
      asrEx = instantiateWasm(new Uint8Array(msg.wasm));
      parentPort.postMessage({ id, ok: true });
      return;
    }
    if (type === "initLid") {
      if (!lidHandle) {
        lidEx = instantiateWasm(new Uint8Array(msg.wasm));
        const b = new Uint8Array(msg.model);
        const p = lidEx.tinylid_alloc(b.length);
        lidMem().set(b, p);
        lidHandle = lidEx.tinylid_load(p, b.length);
        lidEx.tinylid_dealloc(p, b.length);
        if (!lidHandle) throw new Error("tinylid_load failed");
        const count = lidEx.tinylid_num_languages(lidHandle);
        lidLangs = [];
        for (let i = 0; i < count; i++) {
          lidLangs.push(lidStr(lidEx.tinylid_language(lidHandle, i)));
        }
      }
      parentPort.postMessage({ id, ok: true, langs: lidLangs });
      return;
    }
    if (type === "loadModel") {
      loadModel(msg.file, msg.buf);
      parentPort.postMessage({ id, ok: true });
      return;
    }
    if (type === "start") {
      newSession(msg.file, msg.lang);
      parentPort.postMessage({ id, ok: true });
      return;
    }
    if (type === "audio") {
      if (!session) {
        parentPort.postMessage({ id, ok: true, events: [] });
        return;
      }
      const f32 = new Float32Array(msg.pcm);
      const events = parseEvents(
        asrWithPcm(f32, (p) => asrEx.tinyasr_session_push(session, p, f32.length)),
      );
      parentPort.postMessage({ id, ok: true, events });
      return;
    }
    if (type === "replay") {
      newSession(msg.file, msg.lang);
      const events = [];
      for (const buf of msg.chunks) {
        const f32 = new Float32Array(buf);
        if (f32.length === 0) continue;
        const ev = parseEvents(
          asrWithPcm(f32, (p) => asrEx.tinyasr_session_push(session, p, f32.length)),
        );
        for (const item of ev) events.push(item);
      }
      if (msg.finish && session) {
        const fin = parseEvents(asrEx.tinyasr_session_finish(session));
        for (const item of fin) events.push(item);
        freeSession();
      }
      parentPort.postMessage({ id, ok: true, events });
      return;
    }
    if (type === "finish") {
      if (!session) {
        parentPort.postMessage({ id, ok: true, events: [] });
        return;
      }
      const events = parseEvents(asrEx.tinyasr_session_finish(session));
      freeSession();
      parentPort.postMessage({ id, ok: true, events });
      return;
    }
    if (type === "cancel") {
      freeSession();
      parentPort.postMessage({ id, ok: true });
      return;
    }
    if (type === "lidPredict") {
      if (!lidHandle || !lidEx) {
        parentPort.postMessage({ id, ok: true, probs: null });
        return;
      }
      const f32 = new Float32Array(msg.pcm);
      const n = lidLangs.length;
      const a = lidEx.tinylid_alloc(f32.length * 4);
      const o = lidEx.tinylid_alloc(n * 4);
      new Float32Array(lidEx.memory.buffer, a, f32.length).set(f32);
      const rc = lidEx.tinylid_predict(lidHandle, a, f32.length, 16000, 0, o);
      const probs = rc === 0 ? Array.from(new Float32Array(lidEx.memory.buffer, o, n)) : null;
      lidEx.tinylid_dealloc(a, f32.length * 4);
      lidEx.tinylid_dealloc(o, n * 4);
      parentPort.postMessage({ id, ok: true, probs, langs: lidLangs });
      return;
    }
    parentPort.postMessage({ id, ok: false, error: "Unknown worker command: " + String(type) });
  } catch (error) {
    parentPort.postMessage({
      id,
      ok: false,
      error: error instanceof Error ? error.stack || error.message : String(error),
    });
  }
});
`;
