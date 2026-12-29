/**
 * Sunsam: IPC del proceso Main para configurar el dictado local TinyASR (modo de idioma,
 * pre-descarga de modelos con progreso en vivo y limpieza de caché en `~/.sunsam/tinyasr/`).
 */
import { BrowserWindow, ipcMain } from "electron";
import {
  SUNSAM_VOICE_CHANNELS,
  type SunsamVoiceConfig,
  type SunsamVoiceDownloadProgress,
  type SunsamVoiceDownloadResult,
  type SunsamVoiceSaveResult,
} from "@zcode/shared";
import {
  clearTinyAsrCache,
  downloadSunsamVoiceModels,
  readSunsamVoiceStatus,
  writeSunsamVoiceConfig,
} from "@zcode/services/node";

interface Logger {
  warn(message: string, meta?: Record<string, unknown>): void;
}

function broadcastProgress(progress: SunsamVoiceDownloadProgress): void {
  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed()) {
      win.webContents.send(SUNSAM_VOICE_CHANNELS.downloadProgress, progress);
    }
  }
}

export function registerSunsamVoiceIpcHandlers(logger: Logger): void {
  ipcMain.handle(SUNSAM_VOICE_CHANNELS.status, () => readSunsamVoiceStatus());

  ipcMain.handle(
    SUNSAM_VOICE_CHANNELS.save,
    async (_event, config: SunsamVoiceConfig): Promise<SunsamVoiceSaveResult> => {
      try {
        await writeSunsamVoiceConfig(config);
        return { ok: true, status: await readSunsamVoiceStatus() };
      } catch (error) {
        logger.warn("[sunsam-voice] no se pudo guardar configuración", {
          error: error instanceof Error ? error.message : String(error),
        });
        return { ok: false, error: "write-failed" };
      }
    },
  );

  ipcMain.handle(
    SUNSAM_VOICE_CHANNELS.download,
    async (
      _event,
      params: { language?: string; includeLid?: boolean },
    ): Promise<SunsamVoiceDownloadResult> => {
      try {
        const status = await downloadSunsamVoiceModels({
          language: params?.language,
          includeLid: params?.includeLid,
          onProgress: broadcastProgress,
        });
        return { ok: true, status };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        logger.warn("[sunsam-voice] error descargando modelos TinyASR", { error: message });
        broadcastProgress({ file: "", receivedBytes: 0, totalBytes: 0, error: message });
        return { ok: false, error: message };
      }
    },
  );

  ipcMain.handle(SUNSAM_VOICE_CHANNELS.clearCache, () => clearTinyAsrCache());
}
