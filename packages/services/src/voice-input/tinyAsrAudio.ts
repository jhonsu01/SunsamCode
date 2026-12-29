/**
 * Utilidades puras de audio y formato de transcripción para TinyASR:
 * conversión PCM16LE → Float32, filtrado de voz para `tinylid` y unión de palabras.
 */

export interface TinyAsrWord {
  text: string;
  start?: number;
  end?: number;
  join?: boolean;
}

export type TinyAsrWorkerEvent =
  | { type: "commit"; words: TinyAsrWord[] }
  | { type: "replace"; words: TinyAsrWord[] }
  | { type: "partial"; open: TinyAsrWord[]; tail: TinyAsrWord[] };

/** Convierte PCM16LE 16kHz mono a Float32Array normalizado [-1, 1]. */
export function pcm16LeToFloat32(chunk: Uint8Array): Float32Array {
  const sampleCount = Math.floor(chunk.byteLength / 2);
  const out = new Float32Array(sampleCount);
  const view = new DataView(chunk.buffer, chunk.byteOffset, sampleCount * 2);
  for (let i = 0; i < sampleCount; i++) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

/**
 * Filtra silencios y ruido de fondo antes de pasar audio a `tinylid`
 * (frames de 30 ms > max(piso_10% + 12 dB, -55 dBFS) ± 200 ms).
 */
export function extractSpeechOnly(samples: Float32Array): Float32Array {
  const hop = 480; // 30 ms a 16 kHz
  const numFrames = Math.floor(samples.length / hop);
  if (numFrames <= 0) return new Float32Array(0);
  const db = new Float32Array(numFrames);
  for (let f = 0; f < numFrames; f++) {
    let energy = 0;
    const base = f * hop;
    for (let i = base; i < base + hop; i++) {
      const s = samples[i]!;
      energy += s * s;
    }
    db[f] = 10 * Math.log10(energy / hop + 1e-12);
  }
  const sorted = Float32Array.from(db).sort();
  const floor = sorted[Math.floor(numFrames * 0.1)] ?? -60;
  const threshold = Math.max(floor + 12, -55);
  const pad = Math.round(0.2 / 0.03);
  const keep = new Uint8Array(numFrames);
  let keptFrames = 0;
  for (let f = 0; f < numFrames; f++) {
    if (db[f]! > threshold) {
      const lo = Math.max(0, f - pad);
      const hi = Math.min(numFrames - 1, f + pad);
      for (let g = lo; g <= hi; g++) {
        if (!keep[g]) {
          keep[g] = 1;
          keptFrames++;
        }
      }
    }
  }
  const out = new Float32Array(keptFrames * hop);
  let offset = 0;
  for (let f = 0; f < numFrames; f++) {
    if (keep[f]) {
      out.set(samples.subarray(f * hop, (f + 1) * hop), offset);
      offset += hop;
    }
  }
  return out;
}

/** Une una lista de palabras TinyASR respetando `w.join` y saltos de línea. */
export function joinTinyAsrWords(words: readonly TinyAsrWord[]): string {
  let text = "";
  for (let i = 0; i < words.length; i++) {
    const word = words[i]!;
    if (word.text === "\n" || word.text === "\n\n") {
      text += word.text;
      continue;
    }
    const needsSpace = i > 0 && !word.join && text.length > 0 && !text.endsWith("\n");
    text += (needsSpace ? " " : "") + word.text;
  }
  return text;
}

/** Construye la instantánea completa de transcripción (committed + open + tail). */
export function formatTinyAsrSnapshot(
  committed: readonly TinyAsrWord[],
  openWords: readonly TinyAsrWord[],
  tailWords: readonly TinyAsrWord[],
): string {
  let out = joinTinyAsrWords(committed);
  if (openWords.length > 0) {
    const openText = joinTinyAsrWords(openWords);
    const sep = out.length > 0 && !out.endsWith("\n") && !openWords[0]!.join ? " " : "";
    out += sep + openText;
  }
  if (tailWords.length > 0) {
    const tailText = joinTinyAsrWords(tailWords);
    const sep = out.length > 0 && !out.endsWith("\n") && !tailWords[0]!.join ? " " : "";
    out += sep + tailText;
  }
  return out;
}

export function concatFloat32(chunks: readonly Float32Array[], totalLength: number): Float32Array {
  const merged = new Float32Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged;
}
