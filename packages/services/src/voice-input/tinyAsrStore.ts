/**
 * Almacenamiento, configuración, localización de binarios WASM y descarga/caché local de modelos
 * TinyASR (`~/.sunsam/tinyasr/`) y configuración (`~/.zcode/v2/sunsam-voice/config.json`).
 *
 * Compartido entre el proceso Main (panel de Ajustes) y el proceso Host (`voiceInputService`)
 * para que ambos lean/escriban exactamente el mismo estado sin duplicar lógica.
 */
import { createWriteStream, existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { gunzipSync } from "node:zlib";
import {
  TINYASR_MODEL_BASE_URL,
  TINYASR_RUNTIME_FILES,
  findTinyAsrModelPackForLanguage,
  normalizeSunsamVoiceConfig,
  resolveTinyAsrLanguageForLocale,
  type SunsamVoiceCachedFile,
  type SunsamVoiceConfig,
  type SunsamVoiceDownloadProgress,
  type SunsamVoiceStatus,
} from "@zcode/shared";

export type FetchLike = (
  url: string,
  init?: { signal?: AbortSignal },
) => Promise<{
  ok: boolean;
  status: number;
  statusText: string;
  headers: { get(name: string): string | null };
  body: ReadableStream<Uint8Array> | null;
  arrayBuffer(): Promise<ArrayBuffer>;
}>;

export function resolveSunsamVoiceHome(): string {
  const env =
    process.env.ZCODE_DESKTOP_HOME_DIR?.trim() ||
    process.env.HOME?.trim() ||
    process.env.USERPROFILE?.trim();
  return env && env.length > 0 ? env : homedir();
}

export function resolveSunsamVoiceConfigPath(home: string = resolveSunsamVoiceHome()): string {
  return join(home, ".zcode", "v2", "sunsam-voice", "config.json");
}

export function resolveTinyAsrCacheDir(home: string = resolveSunsamVoiceHome()): string {
  const override = process.env.SUNSAM_TINYASR_CACHE_DIR?.trim();
  if (override) return resolve(override);
  return join(home, ".sunsam", "tinyasr");
}

export function resolveTinyAsrWasmDir(): string | null {
  const override = process.env.SUNSAM_TINYASR_WASM_DIR?.trim();
  const resourcesPath = (process as NodeJS.Process & { resourcesPath?: string }).resourcesPath?.trim();
  const moduleDir = typeof import.meta?.dirname === "string" ? import.meta.dirname : null;
  const candidates = [
    override ? resolve(override) : null,
    resourcesPath ? join(resourcesPath, "tinyasr") : null,
    // Entorno de desarrollo / tests dentro del monorepo
    resolve(process.cwd(), "packages/desktop/resources/tinyasr"),
    resolve(process.cwd(), "resources/tinyasr"),
    moduleDir ? resolve(moduleDir, "../../../desktop/resources/tinyasr") : null,
    moduleDir ? resolve(moduleDir, "../../../../packages/desktop/resources/tinyasr") : null,
  ].filter((item): item is string => Boolean(item));

  for (const dir of candidates) {
    if (
      existsSync(join(dir, "tinyasr-relaxed.wasm")) ||
      existsSync(join(dir, "tinyasr.wasm"))
    ) {
      return dir;
    }
  }
  return null;
}

/** Selecciona `tinyasr-relaxed.wasm` cuando el motor WebAssembly actual valida Relaxed SIMD. */
export async function loadTinyAsrWasmBytes(
  wasmDir: string | null = resolveTinyAsrWasmDir(),
): Promise<Uint8Array> {
  if (!wasmDir) {
    throw new Error("TinyASR WebAssembly binary directory not found");
  }
  const relaxedPath = join(wasmDir, "tinyasr-relaxed.wasm");
  if (existsSync(relaxedPath)) {
    const relaxed = new Uint8Array(await readFile(relaxedPath));
    const wasmGlobal = (globalThis as { WebAssembly?: { validate(bytes: Uint8Array): boolean } })
      .WebAssembly;
    if (wasmGlobal?.validate(relaxed)) {
      return relaxed;
    }
  }
  const plainPath = join(wasmDir, "tinyasr.wasm");
  if (existsSync(plainPath)) {
    return new Uint8Array(await readFile(plainPath));
  }
  throw new Error(`TinyASR WASM binary missing in ${wasmDir}`);
}

export async function readSunsamVoiceConfig(
  configPath: string = resolveSunsamVoiceConfigPath(),
): Promise<SunsamVoiceConfig> {
  try {
    const parsed = JSON.parse(await readFile(configPath, "utf8")) as unknown;
    return normalizeSunsamVoiceConfig(parsed);
  } catch {
    return normalizeSunsamVoiceConfig(null);
  }
}

export async function writeSunsamVoiceConfig(
  config: SunsamVoiceConfig,
  configPath: string = resolveSunsamVoiceConfigPath(),
): Promise<SunsamVoiceConfig> {
  const normalized = normalizeSunsamVoiceConfig(config);
  await mkdir(dirname(configPath), { recursive: true });
  const temp = `${configPath}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");
  await rename(temp, configPath);
  return normalized;
}

export async function listTinyAsrCachedFiles(
  cacheDir: string = resolveTinyAsrCacheDir(),
): Promise<SunsamVoiceCachedFile[]> {
  try {
    const entries = await readdir(cacheDir, { withFileTypes: true });
    const files: SunsamVoiceCachedFile[] = [];
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (entry.name.endsWith(".part") || entry.name.endsWith(".tmp")) continue;
      const info = await stat(join(cacheDir, entry.name)).catch(() => null);
      if (info && info.size > 0) {
        files.push({ file: entry.name, sizeBytes: info.size });
      }
    }
    files.sort((a, b) => a.file.localeCompare(b.file));
    return files;
  } catch {
    return [];
  }
}

export async function readSunsamVoiceStatus(options?: {
  configPath?: string;
  cacheDir?: string;
  wasmDir?: string | null;
}): Promise<SunsamVoiceStatus> {
  const cacheDir = options?.cacheDir ?? resolveTinyAsrCacheDir();
  const [config, cachedFiles] = await Promise.all([
    readSunsamVoiceConfig(options?.configPath),
    listTinyAsrCachedFiles(cacheDir),
  ]);
  const totalCachedBytes = cachedFiles.reduce((sum, item) => sum + item.sizeBytes, 0);
  const wasmDir = options?.wasmDir !== undefined ? options.wasmDir : resolveTinyAsrWasmDir();
  return {
    config,
    cacheDir,
    cachedFiles,
    totalCachedBytes,
    wasmAvailable: wasmDir !== null,
  };
}

export async function clearTinyAsrCache(
  cacheDir: string = resolveTinyAsrCacheDir(),
): Promise<SunsamVoiceStatus> {
  try {
    const entries = await readdir(cacheDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      await unlink(join(cacheDir, entry.name)).catch(() => undefined);
    }
  } catch {
    // La carpeta aún no existe: ya está vacía.
  }
  return readSunsamVoiceStatus({ cacheDir });
}

const inFlightDownloads = new Map<string, Promise<string>>();

/**
 * Asegura que `fileName` (p. ej. `en-es-it-pt.tzf.gz` o `silero_vad.onnx.gz`) exista en caché
 * local y devuelve su ruta. Descarga atómicamente vía `.part` y deduplica descargas concurrentes.
 */
export async function ensureTinyAsrModelFile(
  fileName: string,
  options?: {
    cacheDir?: string;
    baseUrl?: string;
    fetchImpl?: FetchLike;
    onProgress?: (progress: SunsamVoiceDownloadProgress) => void;
    signal?: AbortSignal;
  },
): Promise<string> {
  const cacheDir = options?.cacheDir ?? resolveTinyAsrCacheDir();
  const targetPath = join(cacheDir, fileName);
  const existing = await stat(targetPath).catch(() => null);
  if (existing && existing.isFile() && existing.size > 0) {
    return targetPath;
  }

  const key = `${cacheDir}::${fileName}`;
  const existingDownload = inFlightDownloads.get(key);
  if (existingDownload) {
    return existingDownload;
  }

  const task = (async () => {
    await mkdir(cacheDir, { recursive: true });
    const baseUrl = options?.baseUrl ?? TINYASR_MODEL_BASE_URL;
    const url = new URL(fileName, baseUrl).href;
    const fetchFn: FetchLike = options?.fetchImpl ?? (globalThis.fetch as unknown as FetchLike);
    const response = await fetchFn(url, { signal: options?.signal });
    if (!response.ok) {
      throw new Error(`Failed to download ${fileName}: HTTP ${response.status} ${response.statusText}`);
    }
    const contentLength = Number(response.headers.get("content-length") ?? "0");
    const totalBytes = Number.isFinite(contentLength) && contentLength > 0 ? contentLength : 0;
    const partPath = `${targetPath}.${process.pid}.${Date.now()}.part`;
    let receivedBytes = 0;

    try {
      if (response.body) {
        const reader = response.body.getReader();
        const out = createWriteStream(partPath);
        let lastProgressAt = 0;
        try {
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            if (!value || value.byteLength === 0) continue;
            receivedBytes += value.byteLength;
            await new Promise<void>((resolveWrite, rejectWrite) => {
              out.write(value, (err) => (err ? rejectWrite(err) : resolveWrite()));
            });
            const now = Date.now();
            if (options?.onProgress && (now - lastProgressAt >= 150 || receivedBytes === totalBytes)) {
              lastProgressAt = now;
              options.onProgress({ file: fileName, receivedBytes, totalBytes });
            }
          }
          await new Promise<void>((resolveEnd, rejectEnd) => {
            out.end((err?: Error | null) => (err ? rejectEnd(err) : resolveEnd()));
          });
        } catch (err) {
          out.destroy();
          throw err;
        }
      } else {
        const buf = new Uint8Array(await response.arrayBuffer());
        receivedBytes = buf.byteLength;
        await writeFile(partPath, buf);
        options?.onProgress?.({ file: fileName, receivedBytes, totalBytes: totalBytes || receivedBytes });
      }
      await rename(partPath, targetPath);
      options?.onProgress?.({
        file: fileName,
        receivedBytes,
        totalBytes: totalBytes || receivedBytes,
        done: true,
      });
      return targetPath;
    } catch (error) {
      await unlink(partPath).catch(() => undefined);
      throw error;
    }
  })();

  inFlightDownloads.set(key, task);
  try {
    return await task;
  } finally {
    if (inFlightDownloads.get(key) === task) {
      inFlightDownloads.delete(key);
    }
  }
}

/** Lee un archivo de modelo desde caché y lo descomprime si viene en formato gzip. */
export async function readUncompressedTinyAsrModel(filePath: string): Promise<Uint8Array> {
  const raw = await readFile(filePath);
  if (raw.byteLength >= 2 && raw[0] === 0x1f && raw[1] === 0x8b) {
    return new Uint8Array(gunzipSync(raw));
  }
  return new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
}

/** Pre-descarga los modelos necesarios (VAD + opcional tinylid + opcional tinypar + paquete del idioma). */
export async function downloadSunsamVoiceModels(options: {
  language?: string;
  includeLid?: boolean;
  cacheDir?: string;
  fetchImpl?: FetchLike;
  onProgress?: (progress: SunsamVoiceDownloadProgress) => void;
}): Promise<SunsamVoiceStatus> {
  const files: string[] = [TINYASR_RUNTIME_FILES.vad, TINYASR_RUNTIME_FILES.para];
  if (options.includeLid) {
    files.push(TINYASR_RUNTIME_FILES.lid);
  }
  if (options.language) {
    const langCode = resolveTinyAsrLanguageForLocale(options.language);
    const pack = findTinyAsrModelPackForLanguage(langCode);
    if (pack) {
      files.push(`${pack.file}.gz`);
    }
  }
  for (const file of files) {
    await ensureTinyAsrModelFile(file, {
      cacheDir: options.cacheDir,
      fetchImpl: options.fetchImpl,
      onProgress: options.onProgress,
    });
  }
  return readSunsamVoiceStatus({ cacheDir: options.cacheDir });
}
