/**
 * 麦克风 PCM 采集：getUserMedia → AudioWorklet（带重采样）→ 16kHz 单声道 PCM16LE，每 100ms（3200 字节）一块。
 *
 * Sunsam: compatible tanto con escritorio (Electron) como con navegadores móviles (Android Chrome /
 * iOS Safari sobre HTTPS local). Crea el AudioContext a la frecuencia nativa del dispositivo y
 * remuestrea en tiempo real a 16 kHz dentro del worklet (con fallback a ScriptProcessorNode si un
 * navegador móvil no soporta AudioWorklet), evitando tanto el silencio en móviles como salir de la app.
 */
const SAMPLE_RATE = 16000;
const CHUNK_SAMPLES = 1600;

// worklet 必须是独立脚本；用 Blob URL 加载，桌面 file:// 与移动端 HTTPS 下行为一致。
const WORKLET_SOURCE = `
class ZCodePcmCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Int16Array(${CHUNK_SAMPLES});
    this.offset = 0;
    this.peak = 0;
    this.running = true;
    this.ratio = sampleRate / ${SAMPLE_RATE};
    this.accSum = 0;
    this.accWeight = 0;
    this.port.onmessage = (event) => {
      if (event.data !== "flush" || !this.running) return;
      this.running = false;
      if (this.accWeight > 0) {
        this.pushSample(this.accSum / this.accWeight);
        this.accSum = 0;
        this.accWeight = 0;
      }
      if (this.offset > 0) this.post(this.buffer.slice(0, this.offset));
      this.port.postMessage({ type: "flushed" });
    };
  }
  pushSample(value) {
    const abs = value < 0 ? -value : value;
    if (abs > this.peak) this.peak = abs;
    const clamped = value > 1 ? 1 : value < -1 ? -1 : value;
    this.buffer[this.offset++] = clamped < 0 ? clamped * 32768 : clamped * 32767;
    if (this.offset === ${CHUNK_SAMPLES}) {
      this.post(this.buffer);
      this.buffer = new Int16Array(${CHUNK_SAMPLES});
      this.offset = 0;
    }
  }
  post(samples) {
    const bytes = new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength).slice();
    this.port.postMessage({ type: "audio", bytes, peak: this.peak }, [bytes.buffer]);
    this.peak = 0;
  }
  process(inputs) {
    if (!this.running) return false;
    const channels = inputs[0];
    if (!channels || channels.length === 0) return true;
    const length = channels[0].length;
    const ratio = this.ratio;
    for (let i = 0; i < length; i++) {
      let value = 0;
      for (let c = 0; c < channels.length; c++) value += channels[c][i];
      value /= channels.length;
      if (ratio === 1) {
        this.pushSample(value);
        continue;
      }
      let remaining = 1;
      while (remaining > 0) {
        const needed = ratio - this.accWeight;
        if (remaining < needed) {
          this.accSum += value * remaining;
          this.accWeight += remaining;
          remaining = 0;
        } else {
          this.accSum += value * needed;
          this.pushSample(this.accSum / ratio);
          this.accSum = 0;
          this.accWeight = 0;
          remaining -= needed;
        }
      }
    }
    return true;
  }
}
registerProcessor("zcode-pcm-capture", ZCodePcmCapture);
`;

export interface PcmCaptureStats {
  /** 本次录音的峰值电平，满量程为 1 */
  peak: number;
  durationMs: number;
  /** 本次采集并交给 onChunk 的 PCM 总字节数（含 flush 出的尾块） */
  bytes: number;
}

export interface PcmCapture {
  /** 停止采集，发出剩余音频后返回统计 */
  stop(): Promise<PcmCaptureStats>;
  /** 立即释放设备，不再发出音频 */
  abort(): void;
}

function resolveAudioContextCtor(): typeof AudioContext {
  const ctor =
    globalThis.AudioContext ??
    (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!ctor) {
    throw new DOMException("Web Audio API unavailable", "NotSupportedError");
  }
  return ctor;
}

export async function startPcmCapture(handlers: {
  /** chunk：100ms PCM16；peak：该块的峰值电平（满量程 1），用于音量点阵 */
  onChunk: (chunk: Uint8Array, peak: number) => void;
  /** 录音中设备断开（音轨 ended） */
  onEnded: () => void;
}): Promise<PcmCapture> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    throw new DOMException(
      "Microphone capture requires a secure HTTPS context.",
      "InsecureContextError",
    );
  }
  // getUserMedia 的 DOMException 原样抛出，由调用方按 name 分类。
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
  });
  const AudioCtx = resolveAudioContextCtor();
  // Usamos la frecuencia nativa del dispositivo (p. ej. 48 kHz en Android/iOS) y remuestreamos
  // a 16 kHz en el procesador para evitar silencio o errores de hardware en navegadores móviles.
  const context = new AudioCtx();
  let released = false;
  let peak = 0;
  let samples = 0;
  const release = () => {
    if (released) return;
    released = true;
    for (const track of stream.getTracks()) track.stop();
    void context.close().catch(() => undefined);
  };

  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      // Continuamos; algunos navegadores reanudan al conectar la fuente.
    }
  }

  for (const track of stream.getAudioTracks()) {
    track.addEventListener("ended", () => {
      if (!released) handlers.onEnded();
    });
  }

  const source = context.createMediaStreamSource(stream);

  // Ruta principal: AudioWorklet (baja latencia, sin bloquear el hilo principal).
  if (typeof AudioWorkletNode !== "undefined" && context.audioWorklet) {
    try {
      const url = URL.createObjectURL(new Blob([WORKLET_SOURCE], { type: "text/javascript" }));
      try {
        await context.audioWorklet.addModule(url);
      } finally {
        URL.revokeObjectURL(url);
      }
      const node = new AudioWorkletNode(context, "zcode-pcm-capture", {
        numberOfInputs: 1,
        numberOfOutputs: 0,
      });
      let resolveFlushed: (() => void) | null = null;
      node.port.onmessage = (
        event: MessageEvent<{ type: string; bytes?: Uint8Array; peak?: number }>,
      ) => {
        if (released) return;
        if (event.data.type === "audio" && event.data.bytes) {
          peak = Math.max(peak, event.data.peak ?? 0);
          samples += event.data.bytes.byteLength / 2;
          handlers.onChunk(event.data.bytes, event.data.peak ?? 0);
        } else if (event.data.type === "flushed") {
          resolveFlushed?.();
        }
      };
      source.connect(node);
      return {
        async stop() {
          if (!released) {
            const flushed = new Promise<void>((resolve) => {
              resolveFlushed = resolve;
              // Límite de seguridad por si el worklet se detuvo en segundo plano en móvil.
              setTimeout(resolve, 400);
            });
            node.port.postMessage("flush");
            await flushed;
          }
          release();
          return { peak, durationMs: (samples / SAMPLE_RATE) * 1000, bytes: samples * 2 };
        },
        abort: release,
      };
    } catch {
      // Si el navegador móvil bloqueó AudioWorklet con Blob URL, caemos al fallback ScriptProcessor.
    }
  }

  // Fallback dentro de la misma página (sin salir de la app) para WebViews antiguos sin AudioWorklet.
  const processor = context.createScriptProcessor(4096, 1, 1);
  const silentGain = context.createGain();
  silentGain.gain.value = 0;
  const ratio = context.sampleRate / SAMPLE_RATE;
  let buffer = new Int16Array(CHUNK_SAMPLES);
  let offset = 0;
  let chunkPeak = 0;
  let accSum = 0;
  let accWeight = 0;

  const emitChunk = (pcm: Int16Array) => {
    const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength).slice();
    const p = chunkPeak;
    chunkPeak = 0;
    peak = Math.max(peak, p);
    samples += pcm.length;
    handlers.onChunk(bytes, p);
  };

  const pushSample = (value: number) => {
    const abs = value < 0 ? -value : value;
    if (abs > chunkPeak) chunkPeak = abs;
    const clamped = value > 1 ? 1 : value < -1 ? -1 : value;
    buffer[offset++] = clamped < 0 ? clamped * 32768 : clamped * 32767;
    if (offset === CHUNK_SAMPLES) {
      emitChunk(buffer);
      buffer = new Int16Array(CHUNK_SAMPLES);
      offset = 0;
    }
  };

  processor.onaudioprocess = (event) => {
    if (released) return;
    const input = event.inputBuffer.getChannelData(0);
    for (let i = 0; i < input.length; i++) {
      const value = input[i] ?? 0;
      if (ratio === 1) {
        pushSample(value);
        continue;
      }
      let remaining = 1;
      while (remaining > 0) {
        const needed = ratio - accWeight;
        if (remaining < needed) {
          accSum += value * remaining;
          accWeight += remaining;
          remaining = 0;
        } else {
          accSum += value * needed;
          pushSample(accSum / ratio);
          accSum = 0;
          accWeight = 0;
          remaining -= needed;
        }
      }
    }
  };

  source.connect(processor);
  processor.connect(silentGain);
  silentGain.connect(context.destination);

  return {
    async stop() {
      if (!released) {
        if (accWeight > 0) {
          pushSample(accSum / accWeight);
          accSum = 0;
          accWeight = 0;
        }
        if (offset > 0) {
          emitChunk(buffer.slice(0, offset));
          offset = 0;
        }
        processor.disconnect();
        silentGain.disconnect();
      }
      release();
      return { peak, durationMs: (samples / SAMPLE_RATE) * 1000, bytes: samples * 2 };
    },
    abort() {
      processor.disconnect();
      silentGain.disconnect();
      release();
    },
  };
}
