import { ServiceChannels } from "@zcode/shared";
import type { Event } from "@zcode/rpc";
import { createServiceDescriptor } from "../descriptors.js";

/**
 * 语音输入失败原因（docs/chat/composer-voice-input.md「服务端失败」）。
 * UI 只按这里的分类给提示，不感知 zcode-server 的原始错误码。
 */
export type VoiceInputErrorCode =
  | "network"
  /** 经 HTTP 代理时，WS 在 started 前非正常关闭：服务端的 error / close 帧没有到达客户端 */
  | "proxy"
  | "unauthorized"
  | "rate_limited"
  | "unavailable"
  | "upstream_timeout"
  | "audio_limit_exceeded"
  | "audio_too_short"
  | "failed";

export type VoiceInputEvent =
  | { attemptId: string; type: "started"; language?: string }
  /** 首次使用本地 TinyASR 模型时通知下载进度 */
  | {
      attemptId: string;
      type: "downloading";
      modelFile: string;
      language: string;
      receivedBytes: number;
      totalBytes: number;
    }
  /** text 是本次识别的完整快照，替换上一条，不追加 */
  | { attemptId: string; type: "result"; text: string; language?: string }
  | { attemptId: string; type: "completed"; text: string; language?: string }
  | { attemptId: string; type: "error"; code: VoiceInputErrorCode };

/**
 * 桌面本机 Host 的语音输入服务：使用本地 TinyASR WebAssembly 引擎识别 PCM16 音频。
 * 同一时间只有一个会话；新的 start 会取消上一个。只在桌面 base 连接注册给 renderer。
 */
export interface IVoiceInputService {
  readonly onEvent: Event<VoiceInputEvent>;
  /** 立即返回；连接/模型准备结果通过 onEvent 的 downloading / started / error 通知 */
  start(params: { attemptId: string; language: string }): Promise<void>;
  /** 16kHz 单声道 PCM16LE；started 之前到达的音频按顺序缓存 */
  sendAudio(params: { attemptId: string; chunk: Uint8Array }): Promise<void>;
  /** 结束录音，等待 completed */
  finish(params: { attemptId: string }): Promise<void>;
  /** 取消识别，不再发出该 attempt 的事件 */
  cancel(params: { attemptId: string }): Promise<void>;
}

export const IVoiceInputService = createServiceDescriptor<IVoiceInputService>(
  ServiceChannels.VoiceInput,
);
