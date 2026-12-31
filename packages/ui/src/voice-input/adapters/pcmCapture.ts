/**
 * 麦克风 PCM 采集：getUserMedia → AudioWorklet → 16kHz 单声道 PCM16LE，每 100ms（3200 字节）一块。
 *
 * AudioContext 直接以 16kHz 创建，由 Chromium 完成重采样，worklet 只做 Float32 → Int16 和分块。
 * 第一版只在桌面端（Electron/Chromium）启用，不需要兼容不支持自定义采样率的浏览器。
 */
const SAMPLE_RATE = 16000;
const CHUNK_SAMPLES = 1600;

// worklet 必须是独立脚本；用 Blob URL 加载，桌面 file:// 与开发服务器下行为一致。
const WORKLET_SOURCE = `
class ZCodePcmCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Int16Array(${CHUNK_SAMPLES});
    this.offset = 0;
    this.peak = 0;
    this.running = true;
    this.port.onmessage = (event) => {
      if (event.data !== "flush" || !this.running) return;
      this.running = false;
      if (this.offset > 0) this.post(this.buffer.slice(0, this.offset));
      this.port.postMessage({ type: "flushed" });
    };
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
    for (let i = 0; i < length; i++) {
      let value = 0;
      for (let c = 0; c < channels.length; c++) value += channels[c][i];
      value /= channels.length;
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

export async function startPcmCapture(handlers: {
  /** chunk：100ms PCM16；peak：该块的峰值电平（满量程 1），用于音量点阵 */
  onChunk: (chunk: Uint8Array, peak: number) => void;
  /** 录音中设备断开（音轨 ended） */
  onEnded: () => void;
  /** En navegador móvil sobre HTTP LAN (sin getUserMedia), la captura nativa entrega el clip y termina sola. */
  onAutoStop?: () => void;
  /** El usuario canceló el grabador nativo del móvil sin grabar audio. */
  onCancelled?: () => void;
}): Promise<PcmCapture> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    return startNativeFileAudioCapture(handlers);
  }
  // getUserMedia 的 DOMException 原样抛出，由调用方按 name 分类。
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
  });
  const context = new AudioContext({ sampleRate: SAMPLE_RATE });
  let released = false;
  let peak = 0;
  let samples = 0;
  const release = () => {
    if (released) return;
    released = true;
    for (const track of stream.getTracks()) track.stop();
    void context.close().catch(() => undefined);
  };
  try {
    const url = URL.createObjectURL(new Blob([WORKLET_SOURCE], { type: "text/javascript" }));
    try {
      await context.audioWorklet.addModule(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    release();
    throw error;
  }
  const source = context.createMediaStreamSource(stream);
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
  for (const track of stream.getAudioTracks()) {
    track.addEventListener("ended", () => {
      if (!released) handlers.onEnded();
    });
  }
  source.connect(node);
  return {
    async stop() {
      if (!released) {
        const flushed = new Promise<void>((resolve) => {
          resolveFlushed = resolve;
        });
        node.port.postMessage("flush");
        await flushed;
      }
      release();
      return { peak, durationMs: (samples / SAMPLE_RATE) * 1000, bytes: samples * 2 };
    },
    abort: release,
  };
}

/**
 * Sunsam: fallback de captura de voz para navegadores móviles en LAN sobre HTTP
 * (donde `navigator.mediaDevices.getUserMedia` no existe por contexto no seguro).
 * Abre el grabador nativo de audio del teléfono, decodifica a PCM16LE 16 kHz mono
 * en memoria y entrega los bloques exactamente igual que AudioWorklet.
 */
function startNativeFileAudioCapture(handlers: {
  onChunk: (chunk: Uint8Array, peak: number) => void;
  onEnded: () => void;
  onAutoStop?: () => void;
  onCancelled?: () => void;
}): Promise<PcmCapture> {
  if (typeof document === "undefined") {
    return Promise.reject(new DOMException("Microphone unavailable", "NotFoundError"));
  }
  let aborted = false;
  let peak = 0;
  let samples = 0;

  const input = document.createElement("input");
  input.type = "file";
  input.accept = "audio/*";
  input.setAttribute("capture", "microphone");
  input.style.display = "none";
  document.body.appendChild(input);

  const cleanup = () => {
    input.onchange = null;
    input.oncancel = null;
    input.remove();
  };

  const handleFile = async (file: File) => {
    const AudioCtx =
      globalThis.AudioContext ??
      (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      handlers.onEnded();
      return;
    }
    const arrayBuffer = await file.arrayBuffer();
    if (aborted) return;
    const decodeCtx = new AudioCtx();
    let decoded: AudioBuffer;
    try {
      decoded = await decodeCtx.decodeAudioData(arrayBuffer);
    } finally {
      void decodeCtx.close().catch(() => undefined);
    }
    if (aborted) return;
    const targetLength = Math.max(1, Math.ceil(decoded.duration * SAMPLE_RATE));
    const offline = new OfflineAudioContext(1, targetLength, SAMPLE_RATE);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    if (aborted) return;
    const floatData = rendered.getChannelData(0);
    for (let off = 0; off < floatData.length; off += CHUNK_SAMPLES) {
      const end = Math.min(off + CHUNK_SAMPLES, floatData.length);
      const count = end - off;
      const int16 = new Int16Array(count);
      let chunkPeak = 0;
      for (let i = 0; i < count; i++) {
        const v = floatData[off + i] ?? 0;
        const abs = v < 0 ? -v : v;
        if (abs > chunkPeak) chunkPeak = abs;
        const clamped = v > 1 ? 1 : v < -1 ? -1 : v;
        int16[i] = clamped < 0 ? clamped * 32768 : clamped * 32767;
      }
      if (chunkPeak > peak) peak = chunkPeak;
      samples += count;
      handlers.onChunk(new Uint8Array(int16.buffer, int16.byteOffset, int16.byteLength), chunkPeak);
    }
    handlers.onAutoStop?.();
  };

  input.onchange = () => {
    const file = input.files?.[0];
    cleanup();
    if (aborted) return;
    if (!file) {
      handlers.onCancelled?.();
      return;
    }
    void handleFile(file).catch(() => {
      if (!aborted) handlers.onEnded();
    });
  };
  input.oncancel = () => {
    cleanup();
    if (!aborted) handlers.onCancelled?.();
  };

  input.click();

  return Promise.resolve({
    async stop() {
      cleanup();
      return { peak, durationMs: (samples / SAMPLE_RATE) * 1000, bytes: samples * 2 };
    },
    abort() {
      aborted = true;
      cleanup();
    },
  });
}
