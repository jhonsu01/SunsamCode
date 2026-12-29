/**
 * Motor local de reconocimiento de voz TinyASR (WebAssembly en Worker Thread).
 *
 * Implementa `IVoiceInputService` sin enviar audio a la nube:
 * - Lee la configuración de idioma en `~/.zcode/v2/sunsam-voice/config.json` en cada sesión:
 *   - `mode: "ui"` (por defecto): usa automáticamente el idioma activo de la interfaz (los 8 locales de Sunsam).
 *   - `mode: "auto"`: arranca con el idioma de la interfaz y ejecuta `tinylid` en paralelo para
 *     detectar el idioma hablado y cambiar de modelo + reproducir lo grabado si detecta otro idioma.
 *   - `mode: "manual"`: fija el idioma elegido en Ajustes.
 * - Descarga modelos `.tzf.gz` bajo demanda en `~/.sunsam/tinyasr/` (con eventos `downloading` para la UI)
 *   y los mantiene cargados en memoria del Worker para sesiones instantáneas posteriores.
 */
import { Worker } from "node:worker_threads";
import { Emitter } from "@zcode/rpc";
import {
  TINYASR_RUNTIME_FILES,
  resolveEffectiveTinyAsrSession,
  resolveTinyAsrTargetForLid,
  type SunsamVoiceConfig,
} from "@zcode/shared";
import { createServiceLogger } from "#src/logger/serviceLogger.js";
import type {
  IVoiceInputService,
  VoiceInputErrorCode,
  VoiceInputEvent,
} from "#src/voice-input/contract.js";
import {
  ensureTinyAsrModelFile,
  loadTinyAsrWasmBytes,
  readSunsamVoiceConfig,
  readUncompressedTinyAsrModel,
  type FetchLike,
} from "#src/voice-input/tinyAsrStore.js";
import {
  concatFloat32,
  extractSpeechOnly,
  formatTinyAsrSnapshot,
  joinTinyAsrWords,
  pcm16LeToFloat32,
  type TinyAsrWord,
  type TinyAsrWorkerEvent,
} from "#src/voice-input/tinyAsrAudio.js";
import { TINYASR_WORKER_SOURCE } from "#src/voice-input/tinyAsrWorkerSource.js";

export { extractSpeechOnly, formatTinyAsrSnapshot, joinTinyAsrWords, pcm16LeToFloat32 };
export type { TinyAsrWord, TinyAsrWorkerEvent };

const log = createServiceLogger("voice-input");

const SAMPLE_RATE = 16_000;
const LID_AT: readonly (readonly [number, number])[] = [
  [1, 0.85],
  [2, 0.75],
  [5, 0.6],
  [10, 0.6],
  [20, 0.6],
];
const LID_MOVE = 0.4;

interface WorkerPending {
  resolve: (value: Record<string, unknown>) => void;
  reject: (error: Error) => void;
}

interface ActiveSession {
  attemptId: string;
  startedAt: number;
  uiLanguage: string;
  langCode: string;
  modelFile: string;
  autoDetect: boolean;
  started: boolean;
  finishRequested: boolean;
  settled: boolean;
  pending: Uint8Array[];
  recChunks: Float32Array[];
  recSamples: number;
  committed: TinyAsrWord[];
  openWords: TinyAsrWord[];
  tailWords: TinyAsrWord[];
  lastEmittedText: string;
  lidStep: number;
  lidBusy: boolean;
  lidConfirmed: boolean;
  abortController: AbortController;
  chain: Promise<void>;
}

export interface TinyAsrVoiceServiceOptions {
  cacheDir?: string;
  wasmDir?: string | null;
  configPath?: string;
  fetchImpl?: FetchLike;
  readConfig?: () => Promise<SunsamVoiceConfig>;
}

export function createTinyAsrVoiceInputService(
  options: TinyAsrVoiceServiceOptions = {},
): IVoiceInputService & { dispose(): void } {
  const emitter = new Emitter<VoiceInputEvent>();
  let current: ActiveSession | null = null;
  let disposed = false;

  let worker: Worker | null = null;
  let workerInitPromise: Promise<void> | null = null;
  let lidInitPromise: Promise<boolean> | null = null;
  let lidReady = false;
  let wasmBytesCache: Uint8Array | null = null;
  const loadedModels = new Set<string>();
  const modelLoads = new Map<string, Promise<void>>();
  let seq = 0;
  const pendingCalls = new Map<number, WorkerPending>();

  function emit(session: ActiveSession, event: VoiceInputEvent) {
    if (current !== session || session.settled) return;
    if (event.type === "completed" || event.type === "error") {
      session.settled = true;
    }
    emitter.fire(event);
  }

  function fail(session: ActiveSession, code: VoiceInputErrorCode, detail: Record<string, unknown>) {
    if (current !== session || session.settled) return;
    log.warn(undefined, "tinyasr voice input failed", {
      attemptId: session.attemptId,
      langCode: session.langCode,
      modelFile: session.modelFile,
      elapsedMs: Date.now() - session.startedAt,
      code,
      ...detail,
    });
    emit(session, { attemptId: session.attemptId, type: "error", code });
    if (current === session) current = null;
  }

  function ensureWorker(): Worker {
    if (worker) return worker;
    const w = new Worker(TINYASR_WORKER_SOURCE, { eval: true });
    w.on("message", (msg: Record<string, unknown>) => {
      const id = typeof msg.id === "number" ? msg.id : -1;
      const pending = pendingCalls.get(id);
      if (!pending) return;
      pendingCalls.delete(id);
      if (msg.ok) {
        pending.resolve(msg);
      } else {
        pending.reject(new Error(typeof msg.error === "string" ? msg.error : "TinyASR worker error"));
      }
    });
    w.on("error", (error) => {
      log.warn(undefined, "tinyasr worker crashed", {
        message: error instanceof Error ? error.message : String(error),
      });
      resetWorker(error instanceof Error ? error : new Error(String(error)));
    });
    w.on("exit", (code) => {
      if (worker === w && !disposed && code !== 0) {
        resetWorker(new Error(`TinyASR worker exited with code ${code}`));
      }
    });
    worker = w;
    return w;
  }

  function resetWorker(reason: Error) {
    const old = worker;
    worker = null;
    workerInitPromise = null;
    lidInitPromise = null;
    lidReady = false;
    loadedModels.clear();
    modelLoads.clear();
    for (const [, pending] of pendingCalls) {
      pending.reject(reason);
    }
    pendingCalls.clear();
    if (old) {
      void old.terminate().catch(() => undefined);
    }
  }

  function callWorker(
    payload: Record<string, unknown>,
    transferList: ArrayBuffer[] = [],
  ): Promise<Record<string, unknown>> {
    if (disposed) {
      return Promise.reject(new Error("TinyASR service disposed"));
    }
    const w = ensureWorker();
    const id = ++seq;
    return new Promise((resolve, reject) => {
      pendingCalls.set(id, { resolve, reject });
      try {
        w.postMessage({ ...payload, id }, transferList);
      } catch (error) {
        pendingCalls.delete(id);
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    });
  }

  async function ensureWasmBytes(): Promise<Uint8Array> {
    if (!wasmBytesCache) {
      wasmBytesCache = await loadTinyAsrWasmBytes(options.wasmDir);
    }
    return wasmBytesCache;
  }

  async function ensureWorkerInitialized(session: ActiveSession): Promise<void> {
    if (workerInitPromise) return workerInitPromise;
    const init = (async () => {
      const wasm = await ensureWasmBytes();
      const vadPath = await ensureTinyAsrModelFile(TINYASR_RUNTIME_FILES.vad, {
        cacheDir: options.cacheDir,
        fetchImpl: options.fetchImpl,
        signal: session.abortController.signal,
        onProgress: (p) =>
          emit(session, {
            attemptId: session.attemptId,
            type: "downloading",
            modelFile: p.file,
            language: session.langCode,
            receivedBytes: p.receivedBytes,
            totalBytes: p.totalBytes,
          }),
      });
      const vad = await readUncompressedTinyAsrModel(vadPath);
      let para: Uint8Array | null = null;
      try {
        const paraPath = await ensureTinyAsrModelFile(TINYASR_RUNTIME_FILES.para, {
          cacheDir: options.cacheDir,
          fetchImpl: options.fetchImpl,
          signal: session.abortController.signal,
        });
        para = await readUncompressedTinyAsrModel(paraPath);
      } catch {
        para = null;
      }
      const wasmCopy = wasm.slice().buffer;
      const vadCopy = vad.slice().buffer;
      const transfer: ArrayBuffer[] = [wasmCopy, vadCopy];
      const paraCopy = para ? para.slice().buffer : null;
      if (paraCopy) transfer.push(paraCopy);
      await callWorker({ type: "init", wasm: wasmCopy, vad: vadCopy, para: paraCopy }, transfer);
    })();
    workerInitPromise = init;
    try {
      await init;
    } catch (error) {
      if (workerInitPromise === init) workerInitPromise = null;
      throw error;
    }
  }

  async function ensureLidInitialized(): Promise<boolean> {
    if (lidReady) return true;
    if (lidInitPromise) return lidInitPromise;
    const init = (async () => {
      try {
        const wasm = await ensureWasmBytes();
        const lidPath = await ensureTinyAsrModelFile(TINYASR_RUNTIME_FILES.lid, {
          cacheDir: options.cacheDir,
          fetchImpl: options.fetchImpl,
        });
        const lidModel = await readUncompressedTinyAsrModel(lidPath);
        const wasmCopy = wasm.slice().buffer;
        const modelCopy = lidModel.slice().buffer;
        await callWorker(
          { type: "initLid", wasm: wasmCopy, model: modelCopy },
          [wasmCopy, modelCopy],
        );
        lidReady = true;
        return true;
      } catch (error) {
        log.warn(undefined, "tinylid initialization failed; continuing without auto-detect", {
          message: error instanceof Error ? error.message : String(error),
        });
        return false;
      }
    })();
    lidInitPromise = init;
    const ok = await init;
    if (!ok && lidInitPromise === init) {
      lidInitPromise = null;
    }
    return ok;
  }

  async function ensureModelLoaded(
    session: ActiveSession,
    modelFile: string,
    langCode: string,
  ): Promise<void> {
    if (loadedModels.has(modelFile)) return;
    const inFlight = modelLoads.get(modelFile);
    if (inFlight) return inFlight;

    const loadTask = (async () => {
      const gzFile = modelFile.endsWith(".gz") ? modelFile : `${modelFile}.gz`;
      const filePath = await ensureTinyAsrModelFile(gzFile, {
        cacheDir: options.cacheDir,
        fetchImpl: options.fetchImpl,
        signal: session.abortController.signal,
        onProgress: (p) =>
          emit(session, {
            attemptId: session.attemptId,
            type: "downloading",
            modelFile: p.file,
            language: langCode,
            receivedBytes: p.receivedBytes,
            totalBytes: p.totalBytes,
          }),
      });
      const bytes = await readUncompressedTinyAsrModel(filePath);
      const buf = bytes.slice().buffer;
      await callWorker({ type: "loadModel", file: modelFile, buf }, [buf]);
      loadedModels.add(modelFile);
    })();
    modelLoads.set(modelFile, loadTask);
    try {
      await loadTask;
    } finally {
      if (modelLoads.get(modelFile) === loadTask) {
        modelLoads.delete(modelFile);
      }
    }
  }

  function applyWorkerEvents(
    session: ActiveSession,
    events: readonly TinyAsrWorkerEvent[],
    reset = false,
  ) {
    if (reset) {
      session.committed = [];
      session.openWords = [];
      session.tailWords = [];
    }
    for (const ev of events) {
      if (ev.type === "commit") {
        session.committed.push(...ev.words);
        session.openWords = [];
        session.tailWords = [];
      } else if (ev.type === "replace") {
        session.committed = [...ev.words];
        session.openWords = [];
        session.tailWords = [];
      } else if (ev.type === "partial") {
        session.openWords = ev.open;
        session.tailWords = ev.tail;
      }
    }
  }

  function emitSnapshotIfChanged(session: ActiveSession, force = false) {
    const text = formatTinyAsrSnapshot(session.committed, session.openWords, session.tailWords);
    if (!force && text === session.lastEmittedText) return;
    session.lastEmittedText = text;
    if (text.length > 0 || force) {
      emit(session, {
        attemptId: session.attemptId,
        type: "result",
        text,
        language: session.langCode,
      });
    }
  }

  async function predictLid(
    samples: Float32Array,
  ): Promise<{ lang: string; prob: number; top: Array<{ lang: string; prob: number }> } | null> {
    if (!lidReady || samples.length === 0) return null;
    const copy = samples.slice().buffer;
    const res = await callWorker({ type: "lidPredict", pcm: copy }, [copy]);
    const probs = res.probs as number[] | null;
    const langs = res.langs as string[] | undefined;
    if (!probs || !langs || probs.length === 0) return null;
    const top = probs
      .map((prob, index) => ({ lang: langs[index] ?? "", prob }))
      .filter((item) => item.lang.length > 0)
      .sort((a, b) => b.prob - a.prob)
      .slice(0, 5);
    if (top.length === 0) return null;
    return { lang: top[0]!.lang, prob: top[0]!.prob, top };
  }

  async function switchSessionLanguage(
    session: ActiveSession,
    targetModelFile: string,
    targetLangCode: string,
    finishAfterReplay: boolean,
  ): Promise<void> {
    if (current !== session || session.settled) return;
    await ensureModelLoaded(session, targetModelFile, targetLangCode);
    if (current !== session || session.settled) return;
    session.modelFile = targetModelFile;
    session.langCode = targetLangCode;
    const chunks = session.recChunks.map((c) => c.slice().buffer);
    const res = await callWorker(
      {
        type: "replay",
        file: targetModelFile,
        lang: targetLangCode,
        chunks,
        finish: finishAfterReplay,
      },
      chunks,
    );
    if (current !== session || session.settled) return;
    const events = (res.events as TinyAsrWorkerEvent[] | undefined) ?? [];
    applyWorkerEvents(session, events, true);
    if (!finishAfterReplay) {
      emitSnapshotIfChanged(session, true);
    }
  }

  async function maybeStepAutoDetect(session: ActiveSession): Promise<void> {
    if (!session.autoDetect || !lidReady || session.lidBusy || session.finishRequested) return;
    if (session.lidStep >= LID_AT.length) return;
    const [sec, minProb] = LID_AT[session.lidStep]!;
    if (session.recSamples < sec * SAMPLE_RATE) return;

    session.lidBusy = true;
    try {
      const merged = concatFloat32(session.recChunks, session.recSamples);
      const speech = extractSpeechOnly(merged);
      if (speech.length < sec * SAMPLE_RATE) return;
      session.lidStep++;
      const verdict = await predictLid(speech.subarray(0, sec * SAMPLE_RATE));
      if (!verdict || current !== session || session.settled) return;
      const sure = verdict.prob >= minProb && verdict.lang !== "other";
      if (!sure) return;
      const target = resolveTinyAsrTargetForLid(verdict.lang);
      if (!target) return;
      if (target.langCode === session.langCode && target.pack.file === session.modelFile) {
        session.lidConfirmed = true;
        return;
      }
      if (session.lidConfirmed && verdict.prob < 0.8) return;
      session.lidConfirmed = true;
      log.info(undefined, "tinyasr auto-detect switched language", {
        attemptId: session.attemptId,
        from: session.langCode,
        to: target.langCode,
        prob: Number(verdict.prob.toFixed(3)),
      });
      await switchSessionLanguage(session, target.pack.file, target.langCode, false);
    } catch (error) {
      log.warn(undefined, "tinyasr auto-detect step failed", {
        attemptId: session.attemptId,
        message: error instanceof Error ? error.message : String(error),
      });
    } finally {
      session.lidBusy = false;
    }
  }

  async function runFinalAutoDetect(session: ActiveSession): Promise<boolean> {
    if (!session.autoDetect || !lidReady || session.lidConfirmed || session.recSamples === 0) {
      return false;
    }
    const merged = concatFloat32(session.recChunks, session.recSamples);
    const speech = extractSpeechOnly(merged);
    const speechSec = speech.length / SAMPLE_RATE;
    if (speechSec < 0.5 || speechSec > 30) return false;
    const verdict = await predictLid(speech);
    if (!verdict || current !== session || session.settled) return false;

    let chosen: { pack: { file: string }; langCode: string } | undefined;
    if (verdict.prob >= 0.6 && verdict.lang !== "other") {
      chosen = resolveTinyAsrTargetForLid(verdict.lang);
    } else {
      const bestSupported = verdict.top.find((candidate) => {
        if (candidate.prob < LID_MOVE) return false;
        return Boolean(resolveTinyAsrTargetForLid(candidate.lang));
      });
      if (bestSupported) {
        chosen = resolveTinyAsrTargetForLid(bestSupported.lang);
      }
    }
    if (!chosen) return false;
    if (chosen.langCode === session.langCode && chosen.pack.file === session.modelFile) {
      return false;
    }
    log.info(undefined, "tinyasr final auto-detect switched language", {
      attemptId: session.attemptId,
      from: session.langCode,
      to: chosen.langCode,
      prob: Number(verdict.prob.toFixed(3)),
    });
    await switchSessionLanguage(session, chosen.pack.file, chosen.langCode, true);
    return true;
  }

  async function pushChunkToWorker(session: ActiveSession, chunk: Uint8Array): Promise<void> {
    if (current !== session || session.settled) return;
    const f32 = pcm16LeToFloat32(chunk);
    if (f32.length === 0) return;
    if (session.autoDetect) {
      session.recChunks.push(f32);
      session.recSamples += f32.length;
    }
    const copy = f32.slice().buffer;
    const res = await callWorker({ type: "audio", pcm: copy }, [copy]);
    if (current !== session || session.settled) return;
    const events = (res.events as TinyAsrWorkerEvent[] | undefined) ?? [];
    if (events.length > 0) {
      applyWorkerEvents(session, events);
      emitSnapshotIfChanged(session);
    }
    if (session.autoDetect) {
      await maybeStepAutoDetect(session);
    }
  }

  async function finishSessionInWorker(session: ActiveSession): Promise<void> {
    if (current !== session || session.settled) return;
    let replayedAndFinished = false;
    if (session.autoDetect) {
      try {
        replayedAndFinished = await runFinalAutoDetect(session);
      } catch (error) {
        log.warn(undefined, "tinyasr final auto-detect failed", {
          attemptId: session.attemptId,
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }
    if (current !== session || session.settled) return;
    if (!replayedAndFinished) {
      const res = await callWorker({ type: "finish" });
      if (current !== session || session.settled) return;
      const events = (res.events as TinyAsrWorkerEvent[] | undefined) ?? [];
      applyWorkerEvents(session, events);
    }
    const finalText = formatTinyAsrSnapshot(session.committed, [], []).trim();
    log.info(undefined, "tinyasr voice input completed", {
      attemptId: session.attemptId,
      langCode: session.langCode,
      modelFile: session.modelFile,
      elapsedMs: Date.now() - session.startedAt,
      length: finalText.length,
    });
    emit(session, {
      attemptId: session.attemptId,
      type: "completed",
      text: finalText,
      language: session.langCode,
    });
    if (current === session) current = null;
  }

  function classifyError(error: unknown): VoiceInputErrorCode {
    const message = error instanceof Error ? error.message : String(error);
    if (/WebAssembly binary|WASM binary missing/i.test(message)) {
      return "unavailable";
    }
    if (/Failed to download|fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|network/i.test(message)) {
      return "network";
    }
    return "failed";
  }

  async function bootSession(session: ActiveSession): Promise<void> {
    try {
      const config = options.readConfig
        ? await options.readConfig()
        : await readSunsamVoiceConfig(options.configPath);
      if (current !== session || session.settled) return;

      const resolved = resolveEffectiveTinyAsrSession(config, session.uiLanguage);
      session.langCode = resolved.langCode;
      session.modelFile = resolved.pack.file;
      session.autoDetect = resolved.autoDetect;

      await ensureWorkerInitialized(session);
      if (current !== session || session.settled) return;

      await ensureModelLoaded(session, session.modelFile, session.langCode);
      if (current !== session || session.settled) return;

      if (session.autoDetect) {
        // Inicia tinylid en segundo plano sin bloquear el arranque del dictado.
        void ensureLidInitialized();
      }

      await callWorker({ type: "start", file: session.modelFile, lang: session.langCode });
      if (current !== session || session.settled) return;

      session.started = true;
      log.info(undefined, "tinyasr voice input started", {
        attemptId: session.attemptId,
        langCode: session.langCode,
        modelFile: session.modelFile,
        autoDetect: session.autoDetect,
        elapsedMs: Date.now() - session.startedAt,
      });
      emit(session, {
        attemptId: session.attemptId,
        type: "started",
        language: session.langCode,
      });

      const buffered = session.pending.splice(0);
      for (const chunk of buffered) {
        await pushChunkToWorker(session, chunk);
      }
      if (session.finishRequested) {
        await finishSessionInWorker(session);
      }
    } catch (error) {
      if (session.abortController.signal.aborted || current !== session || session.settled) {
        return;
      }
      fail(session, classifyError(error), {
        stage: "boot",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  function enqueue(session: ActiveSession, task: () => Promise<void>) {
    session.chain = session.chain
      .then(async () => {
        if (current !== session || session.settled) return;
        await task();
      })
      .catch((error: unknown) => {
        if (session.abortController.signal.aborted || current !== session || session.settled) {
          return;
        }
        fail(session, classifyError(error), {
          stage: "stream",
          message: error instanceof Error ? error.message : String(error),
        });
      });
  }

  return {
    onEvent: emitter.event,
    async start({ attemptId, language }) {
      if (current) {
        const previous = current;
        previous.settled = true;
        previous.abortController.abort();
        current = null;
        if (worker) {
          void callWorker({ type: "cancel" }).catch(() => undefined);
        }
      }
      const session: ActiveSession = {
        attemptId,
        startedAt: Date.now(),
        uiLanguage: language,
        langCode: language,
        modelFile: "",
        autoDetect: false,
        started: false,
        finishRequested: false,
        settled: false,
        pending: [],
        recChunks: [],
        recSamples: 0,
        committed: [],
        openWords: [],
        tailWords: [],
        lastEmittedText: "",
        lidStep: 0,
        lidBusy: false,
        lidConfirmed: false,
        abortController: new AbortController(),
        chain: Promise.resolve(),
      };
      current = session;
      log.info(undefined, "tinyasr voice input start requested", { attemptId, language });
      enqueue(session, () => bootSession(session));
    },
    async sendAudio({ attemptId, chunk }) {
      const session = current;
      if (!session || session.attemptId !== attemptId || session.finishRequested || session.settled) {
        return;
      }
      if (!session.started) {
        session.pending.push(chunk);
        return;
      }
      enqueue(session, () => pushChunkToWorker(session, chunk));
    },
    async finish({ attemptId }) {
      const session = current;
      if (!session || session.attemptId !== attemptId || session.finishRequested || session.settled) {
        return;
      }
      session.finishRequested = true;
      if (session.started) {
        enqueue(session, () => finishSessionInWorker(session));
      }
    },
    async cancel({ attemptId }) {
      const session = current;
      if (!session || session.attemptId !== attemptId) return;
      log.info(undefined, "tinyasr voice input cancelled", {
        attemptId: session.attemptId,
        elapsedMs: Date.now() - session.startedAt,
      });
      session.settled = true;
      session.abortController.abort();
      current = null;
      if (worker) {
        void callWorker({ type: "cancel" }).catch(() => undefined);
      }
    },
    dispose() {
      disposed = true;
      if (current) {
        current.settled = true;
        current.abortController.abort();
        current = null;
      }
      resetWorker(new Error("TinyASR service disposed"));
      emitter.dispose();
    },
  };
}
