/**
 * Sunsam: tarjeta de configuración de dictado local TinyASR en Ajustes → General.
 * Permite elegir seguir el idioma de la interfaz (por defecto, los 8 idiomas de Sunsam),
 * autodetección hablada con `tinylid` o un idioma fijo, además de pre-descargar o limpiar
 * la caché local de modelos (`~/.sunsam/tinyasr/`).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { DownloadIcon, Loader2Icon, Trash2Icon } from "lucide-react";
import {
  SUNSAM_VOICE_DEFAULT_CONFIG,
  TINYASR_LANGUAGE_OPTIONS,
  getTinyAsrLanguageNativeName,
  resolveEffectiveTinyAsrSession,
  resolveTinyAsrLanguageForLocale,
  type SunsamVoiceBridge,
  type SunsamVoiceConfig,
  type SunsamVoiceDownloadProgress,
  type SunsamVoiceStatus,
} from "@zcode/shared";
import { Button } from "@/components/ui/button.js";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.js";
import { toast } from "@/components/ui/toast.js";
import { useZCodeIntl } from "@/i18n/IntlProvider.js";
import { SettingsGroupCard, SettingsRow } from "@/settings/SettingsPageParts.js";

type VoiceWindow = Window & { zcode?: { sunsamVoice?: SunsamVoiceBridge } };

function getSunsamVoiceBridge(): SunsamVoiceBridge | undefined {
  return typeof window === "undefined" ? undefined : (window as VoiceWindow).zcode?.sunsamVoice;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function encodeSelectValue(config: SunsamVoiceConfig): string {
  if (config.mode === "ui") return "ui";
  if (config.mode === "auto") return "auto";
  return `lang:${config.language}`;
}

function decodeSelectValue(value: string, fallbackLanguage: string): SunsamVoiceConfig {
  if (value === "ui") return { mode: "ui", language: fallbackLanguage };
  if (value === "auto") return { mode: "auto", language: fallbackLanguage };
  if (value.startsWith("lang:")) {
    return { mode: "manual", language: value.slice("lang:".length) };
  }
  return { mode: "ui", language: fallbackLanguage };
}

export function SunsamVoiceSettingsCard() {
  const { intl, locale } = useZCodeIntl();
  const bridge = getSunsamVoiceBridge();
  const [status, setStatus] = useState<SunsamVoiceStatus | null>(null);
  const [config, setConfig] = useState<SunsamVoiceConfig>(SUNSAM_VOICE_DEFAULT_CONFIG);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<SunsamVoiceDownloadProgress | null>(null);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (!bridge) return;
    let active = true;
    void bridge.status().then((next) => {
      if (!active) return;
      setStatus(next);
      setConfig(next.config);
    });
    const unsubscribe = bridge.onDownloadProgress((update) => {
      if (!active) return;
      if (update.error || update.done) {
        setProgress(null);
      } else {
        setProgress(update);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [bridge]);

  const uiLangCode = useMemo(() => resolveTinyAsrLanguageForLocale(locale), [locale]);
  const uiLangName = useMemo(() => getTinyAsrLanguageNativeName(uiLangCode), [uiLangCode]);
  const effective = useMemo(
    () => resolveEffectiveTinyAsrSession(config, locale),
    [config, locale],
  );

  const cachedPack = useMemo(() => {
    if (!status) return undefined;
    const gzName = `${effective.pack.file}.gz`;
    return status.cachedFiles.find(
      (item) => item.file === gzName || item.file === effective.pack.file,
    );
  }, [effective.pack.file, status]);

  const handleSelectChange = useCallback(
    async (value: string) => {
      if (!bridge) return;
      const next = decodeSelectValue(value, config.language);
      setConfig(next);
      const res = await bridge.save(next);
      if (res.ok && res.status) {
        setStatus(res.status);
        setConfig(res.status.config);
      }
    },
    [bridge, config.language],
  );

  const handleDownload = useCallback(async () => {
    if (!bridge || downloading) return;
    setDownloading(true);
    setProgress(null);
    try {
      const res = await bridge.download({
        language: effective.langCode,
        includeLid: config.mode === "auto",
      });
      if (res.ok && res.status) {
        setStatus(res.status);
        toast(intl.formatMessage({ id: "sunsam.voice.downloaded" }));
      } else {
        toast(intl.formatMessage({ id: "sunsam.voice.downloadFailed" }), { variant: "warning" });
      }
    } finally {
      setDownloading(false);
      setProgress(null);
    }
  }, [bridge, config.mode, downloading, effective.langCode, intl]);

  const handleClearCache = useCallback(async () => {
    if (!bridge || clearing) return;
    setClearing(true);
    try {
      const next = await bridge.clearCache();
      setStatus(next);
      toast(intl.formatMessage({ id: "sunsam.voice.cacheCleared" }));
    } finally {
      setClearing(false);
    }
  }, [bridge, clearing, intl]);

  if (!bridge) return null;

  const downloadPercent =
    progress && progress.totalBytes > 0
      ? Math.min(100, Math.round((progress.receivedBytes / progress.totalBytes) * 100))
      : null;

  const modelStatusLine = cachedPack
    ? intl.formatMessage(
        { id: "sunsam.voice.modelReady" },
        { file: effective.pack.file, size: formatBytes(cachedPack.sizeBytes) },
      )
    : intl.formatMessage(
        { id: "sunsam.voice.modelNotDownloaded" },
        { file: effective.pack.file, mb: effective.pack.mb.toFixed(0) },
      );

  const cacheSummary =
    status && status.cachedFiles.length > 0
      ? intl.formatMessage(
          { id: "sunsam.voice.cacheTotal" },
          { size: formatBytes(status.totalCachedBytes), count: status.cachedFiles.length },
        )
      : intl.formatMessage({ id: "sunsam.voice.cacheEmpty" });

  return (
    <SettingsGroupCard>
      <SettingsRow
        label={intl.formatMessage({ id: "sunsam.voice.title" })}
        description={intl.formatMessage({ id: "sunsam.voice.description" })}
        control={
          <Select value={encodeSelectValue(config)} onValueChange={(v) => void handleSelectChange(v)}>
            <SelectTrigger
              size="lg"
              className="w-[260px] min-w-0 justify-between"
              data-testid="sunsam-voice-language-select"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>
                  {intl.formatMessage({ id: "sunsam.voice.group.automatic" })}
                </SelectLabel>
                <SelectItem value="ui">
                  {intl.formatMessage({ id: "sunsam.voice.mode.ui" }, { language: uiLangName })}
                </SelectItem>
                <SelectItem value="auto">
                  {intl.formatMessage({ id: "sunsam.voice.mode.auto" })}
                </SelectItem>
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>
                  {intl.formatMessage({ id: "sunsam.voice.group.languages" })}
                </SelectLabel>
                {TINYASR_LANGUAGE_OPTIONS.map((option) => (
                  <SelectItem key={option.code} value={`lang:${option.code}`}>
                    {option.nativeName}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        }
      />
      <SettingsRow
        label={intl.formatMessage({ id: "sunsam.voice.modelLabel" })}
        description={`${modelStatusLine} · ${cacheSummary}`}
        control={
          <div className="flex items-center gap-2">
            {!cachedPack || config.mode === "auto" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={downloading || clearing}
                onClick={() => void handleDownload()}
              >
                {downloading ? (
                  <>
                    <Loader2Icon className="mr-1.5 size-3.5 animate-spin" aria-hidden="true" />
                    {downloadPercent !== null
                      ? intl.formatMessage(
                          { id: "sunsam.voice.downloading" },
                          { pct: downloadPercent },
                        )
                      : intl.formatMessage({ id: "sunsam.voice.downloadingIndeterminate" })}
                  </>
                ) : (
                  <>
                    <DownloadIcon className="mr-1.5 size-3.5" aria-hidden="true" />
                    {intl.formatMessage({ id: "sunsam.voice.download" })}
                  </>
                )}
              </Button>
            ) : null}
            {status && status.cachedFiles.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={downloading || clearing}
                onClick={() => void handleClearCache()}
              >
                <Trash2Icon className="mr-1.5 size-3.5" aria-hidden="true" />
                {intl.formatMessage({ id: "sunsam.voice.clearCache" })}
              </Button>
            ) : null}
          </div>
        }
      />
    </SettingsGroupCard>
  );
}
