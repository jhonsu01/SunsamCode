/**
 * Sunsam: configuración, catálogo de modelos y utilidades puras para dictado local con TinyASR
 * (TelegramMessenger/TinyASR · Apache-2.0). Cubre los 8 idiomas de interfaz de Sunsam y los
 * idiomas adicionales soportados por TinyASR, con seguimiento automático del idioma de la UI,
 * autodetección hablada (tinylid) o selección manual.
 */

export const SUNSAM_VOICE_CHANNELS = {
  status: "sunsam:voice:status",
  save: "sunsam:voice:save",
  download: "sunsam:voice:download",
  clearCache: "sunsam:voice:clear-cache",
  downloadProgress: "sunsam:voice:download-progress",
} as const;

export const TINYASR_MODEL_BASE_URL =
  "https://huggingface.co/TelegramMessenger/TinyASR/resolve/main/models/";

export const TINYASR_RUNTIME_FILES = {
  vad: "silero_vad.onnx.gz",
  lid: "tinylid.bin.gz",
  para: "tinypar.tpar.gz",
} as const;

export interface TinyAsrModelPack {
  /** Nombre del archivo .tzf (en Hugging Face se descarga como `<file>.gz`) */
  readonly file: string;
  /** Tamaño aproximado de descarga gzip en MB */
  readonly mb: number;
  /** Códigos de idioma aceptados por `tinyasr_session_new` dentro de este paquete */
  readonly langs: readonly string[];
}

export interface TinyAsrLanguageOption {
  /** Código pasado a `tinyasr_session_new` (p. ej. "es", "en", "zh-Hans") */
  readonly code: string;
  /** Nombre nativo del idioma */
  readonly nativeName: string;
  /** Archivo de paquete `.tzf` que contiene este idioma */
  readonly modelFile: string;
  /** Si corresponde directamente a uno de los 8 idiomas de interfaz de Sunsam */
  readonly uiLocale?: string;
}

/**
 * Paquetes oficiales de TelegramMessenger/TinyASR (idénticos al demo web oficial).
 * Nota: el inglés está en `en-ru-uk.tzf`; los demás modelos (como `en-es-it-pt.tzf`) mantienen
 * palabras sueltas en inglés dichas dentro del habla del idioma seleccionado.
 */
export const TINYASR_MODEL_PACKS: readonly TinyAsrModelPack[] = [
  { file: "en-ru-uk.tzf", mb: 33.4, langs: ["en", "ru", "uk"] },
  { file: "en-es-it-pt.tzf", mb: 32.2, langs: ["es", "it", "pt"] },
  { file: "fr-de.tzf", mb: 32.3, langs: ["fr", "de"] },
  { file: "zh.tzf", mb: 37.2, langs: ["zh-Hans", "zh-Hant"] },
  { file: "ja.tzf", mb: 37.0, langs: ["ja", "ja-Hira", "ja-Kana"] },
  { file: "ko.tzf", mb: 36.0, langs: ["ko"] },
  {
    file: "ar.tzf",
    mb: 31.3,
    langs: [
      "ar",
      "ar-EG",
      "ar-Levantine",
      "ar-Gulf",
      "ar-IQ",
      "ar-MA",
      "ar-DZ",
      "ar-TN",
      "ar-LY",
      "ar-SD",
      "ar-YE",
      "ar-MR",
    ],
  },
  { file: "nl-sv-no-da-is-af.tzf", mb: 36.5, langs: ["nl", "sv", "no-Bokmål", "no-Nynorsk", "da", "is", "af"] },
  { file: "pl-cs-sk.tzf", mb: 31.8, langs: ["pl", "cs", "sk"] },
  { file: "tr-az.tzf", mb: 31.3, langs: ["tr", "az"] },
  { file: "id-ms.tzf", mb: 31.3, langs: ["id", "ms"] },
  { file: "vi.tzf", mb: 35.1, langs: ["vi"] },
  { file: "hi-mr-ur.tzf", mb: 31.8, langs: ["hi", "hi-Deva", "mr", "mr-Deva", "ur"] },
  { file: "bg-sr-hr-bs-sl-mk.tzf", mb: 35.8, langs: ["bg", "sr", "sr_latn", "hr", "bs", "sl", "mk"] },
  { file: "hu-fi-et.tzf", mb: 36.2, langs: ["hu", "fi", "et"] },
  { file: "ro-sq.tzf", mb: 35.1, langs: ["ro", "sq"] },
  { file: "el.tzf", mb: 34.2, langs: ["el"] },
  { file: "he.tzf", mb: 36.1, langs: ["he"] },
  { file: "fa.tzf", mb: 35.8, langs: ["fa"] },
  { file: "th-lo.tzf", mb: 35.1, langs: ["th", "lo"] },
  { file: "uz.tzf", mb: 34.2, langs: ["uz-Latn", "uz-Latin-Russian", "uz-Cyrl"] },
  { file: "kk-ky.tzf", mb: 36.0, langs: ["kk", "ky"] },
  { file: "gu-bn-pa-si-or-as.tzf", mb: 36.5, langs: ["gu", "bn", "pa", "si", "or", "as"] },
  { file: "ta-te-kn-ml.tzf", mb: 37.0, langs: ["ta", "te", "kn", "ml"] },
  { file: "ka-hy.tzf", mb: 35.1, langs: ["ka", "hy"] },
  { file: "lt-lv.tzf", mb: 35.1, langs: ["lt", "lv"] },
  { file: "yue.tzf", mb: 37.9, langs: ["yue"] },
  { file: "ku.tzf", mb: 35.1, langs: ["ku-Kurmanji", "ku-Sorani"] },
  { file: "tt-ba.tzf", mb: 36.0, langs: ["tt", "ba"] },
  { file: "mn.tzf", mb: 35.0, langs: ["mn"] },
  { file: "tg.tzf", mb: 35.0, langs: ["tg"] },
  { file: "tk.tzf", mb: 35.0, langs: ["tk"] },
  { file: "am.tzf", mb: 35.0, langs: ["am"] },
  { file: "be.tzf", mb: 35.1, langs: ["be"] },
  { file: "bn.tzf", mb: 34.2, langs: ["bn"] },
  { file: "en-km.tzf", mb: 30.1, langs: ["km"] },
  { file: "my.tzf", mb: 34.2, langs: ["my"] },
];

/** Opciones de idioma mostradas en Ajustes (los 8 de la interfaz de Sunsam primero + idiomas principales). */
export const TINYASR_LANGUAGE_OPTIONS: readonly TinyAsrLanguageOption[] = [
  { code: "en", nativeName: "English", modelFile: "en-ru-uk.tzf", uiLocale: "en-US" },
  { code: "es", nativeName: "Español", modelFile: "en-es-it-pt.tzf", uiLocale: "es-ES" },
  { code: "pt", nativeName: "Português", modelFile: "en-es-it-pt.tzf", uiLocale: "pt-BR" },
  { code: "fr", nativeName: "Français", modelFile: "fr-de.tzf", uiLocale: "fr-FR" },
  { code: "ru", nativeName: "Русский", modelFile: "en-ru-uk.tzf", uiLocale: "ru-RU" },
  { code: "zh-Hans", nativeName: "中文（简体）", modelFile: "zh.tzf", uiLocale: "zh-CN" },
  { code: "ja", nativeName: "日本語", modelFile: "ja.tzf", uiLocale: "ja-JP" },
  { code: "ko", nativeName: "한국어", modelFile: "ko.tzf", uiLocale: "ko-KR" },
  { code: "de", nativeName: "Deutsch", modelFile: "fr-de.tzf" },
  { code: "it", nativeName: "Italiano", modelFile: "en-es-it-pt.tzf" },
  { code: "uk", nativeName: "Українська", modelFile: "en-ru-uk.tzf" },
  { code: "zh-Hant", nativeName: "中文（繁體）", modelFile: "zh.tzf" },
  { code: "ar", nativeName: "العربية", modelFile: "ar.tzf" },
  { code: "nl", nativeName: "Nederlands", modelFile: "nl-sv-no-da-is-af.tzf" },
  { code: "pl", nativeName: "Polski", modelFile: "pl-cs-sk.tzf" },
  { code: "cs", nativeName: "Čeština", modelFile: "pl-cs-sk.tzf" },
  { code: "tr", nativeName: "Türkçe", modelFile: "tr-az.tzf" },
  { code: "vi", nativeName: "Tiếng Việt", modelFile: "vi.tzf" },
  { code: "id", nativeName: "Bahasa Indonesia", modelFile: "id-ms.tzf" },
  { code: "hi", nativeName: "हिन्दी", modelFile: "hi-mr-ur.tzf" },
  { code: "sv", nativeName: "Svenska", modelFile: "nl-sv-no-da-is-af.tzf" },
  { code: "no-Bokmål", nativeName: "Norsk (Bokmål)", modelFile: "nl-sv-no-da-is-af.tzf" },
  { code: "da", nativeName: "Dansk", modelFile: "nl-sv-no-da-is-af.tzf" },
  { code: "fi", nativeName: "Suomi", modelFile: "hu-fi-et.tzf" },
  { code: "hu", nativeName: "Magyar", modelFile: "hu-fi-et.tzf" },
  { code: "ro", nativeName: "Română", modelFile: "ro-sq.tzf" },
  { code: "el", nativeName: "Ελληνικά", modelFile: "el.tzf" },
  { code: "he", nativeName: "עברית", modelFile: "he.tzf" },
  { code: "fa", nativeName: "فارسی", modelFile: "fa.tzf" },
  { code: "th", nativeName: "ไทย", modelFile: "th-lo.tzf" },
];

/** Mapeo directo de los 8 locales de interfaz de Sunsam → código de idioma TinyASR. */
export const TINYASR_UI_LOCALE_TO_LANG: Readonly<Record<string, string>> = {
  "en-US": "en",
  "es-ES": "es",
  "pt-BR": "pt",
  "fr-FR": "fr",
  "ru-RU": "ru",
  "zh-CN": "zh-Hans",
  "ja-JP": "ja",
  "ko-KR": "ko",
};

const LID_CODE_OVERRIDES: Readonly<Record<string, string>> = {
  zh: "zh-Hans",
  no: "no-Bokmål",
  nn: "no-Nynorsk",
  uz: "uz-Latn",
  kmr: "ku-Kurmanji",
  ckb: "ku-Sorani",
  ku: "ku-Kurmanji",
};

export type SunsamVoiceLanguageMode = "ui" | "auto" | "manual";

export interface SunsamVoiceConfig {
  mode: SunsamVoiceLanguageMode;
  /** Idioma fijo cuando `mode === "manual"` (código TinyASR, p. ej. "es", "en", "zh-Hans") */
  language: string;
}

export const SUNSAM_VOICE_DEFAULT_CONFIG: SunsamVoiceConfig = {
  mode: "ui",
  language: "en",
};

export interface SunsamVoiceCachedFile {
  file: string;
  sizeBytes: number;
}

export interface SunsamVoiceStatus {
  config: SunsamVoiceConfig;
  cacheDir: string;
  cachedFiles: SunsamVoiceCachedFile[];
  totalCachedBytes: number;
  wasmAvailable: boolean;
}

export interface SunsamVoiceDownloadProgress {
  file: string;
  receivedBytes: number;
  totalBytes: number;
  done?: boolean;
  error?: string;
}

export interface SunsamVoiceSaveResult {
  ok: boolean;
  status?: SunsamVoiceStatus;
  error?: string;
}

export interface SunsamVoiceDownloadResult {
  ok: boolean;
  status?: SunsamVoiceStatus;
  error?: string;
}

export interface SunsamVoiceBridge {
  status: () => Promise<SunsamVoiceStatus>;
  save: (config: SunsamVoiceConfig) => Promise<SunsamVoiceSaveResult>;
  download: (params: { language?: string; includeLid?: boolean }) => Promise<SunsamVoiceDownloadResult>;
  clearCache: () => Promise<SunsamVoiceStatus>;
  onDownloadProgress: (listener: (progress: SunsamVoiceDownloadProgress) => void) => () => void;
}

export function findTinyAsrModelPackForLanguage(lang: string): TinyAsrModelPack | undefined {
  const trimmed = lang.trim();
  if (!trimmed) return undefined;
  const exact = TINYASR_MODEL_PACKS.find((pack) => pack.langs.includes(trimmed));
  if (exact) return exact;
  const lower = trimmed.toLowerCase();
  return TINYASR_MODEL_PACKS.find((pack) =>
    pack.langs.some((candidate) => candidate.toLowerCase() === lower),
  );
}

/**
 * Resuelve cualquier locale de UI o código de idioma (`es-ES`, `es`, `zh-CN`, `zh-TW`, `pt-BR`, ...)
 * al código de idioma exacto que espera `tinyasr_session_new`. Si no hay coincidencia, cae a `"en"`.
 */
export function resolveTinyAsrLanguageForLocale(localeOrLang: string | undefined): string {
  const raw = localeOrLang?.trim();
  if (!raw) return "en";
  if (TINYASR_UI_LOCALE_TO_LANG[raw]) return TINYASR_UI_LOCALE_TO_LANG[raw];
  const exactPack = findTinyAsrModelPackForLanguage(raw);
  if (exactPack) {
    const exactMatch = exactPack.langs.find((l) => l.toLowerCase() === raw.toLowerCase());
    if (exactMatch) return exactMatch;
  }
  const normalized = raw.replaceAll("_", "-");
  const lower = normalized.toLowerCase();
  if (lower.startsWith("zh-tw") || lower.startsWith("zh-hk") || lower.startsWith("zh-hant")) {
    return "zh-Hant";
  }
  if (lower.startsWith("zh")) return "zh-Hans";
  const base = lower.split("-")[0] ?? "";
  const overridden = LID_CODE_OVERRIDES[base];
  if (overridden && findTinyAsrModelPackForLanguage(overridden)) return overridden;
  const basePack = findTinyAsrModelPackForLanguage(base);
  if (basePack) {
    const match = basePack.langs.find((l) => l.toLowerCase() === base);
    if (match) return match;
  }
  for (const pack of TINYASR_MODEL_PACKS) {
    const prefix = pack.langs.find((l) => l.toLowerCase().split("-")[0] === base);
    if (prefix) return prefix;
  }
  return "en";
}

/**
 * Mapea una etiqueta devuelta por `tinylid` (`en`, `es`, `zh`, `nn`, `kmr`, ...) al paquete y
 * código de idioma reconocible por TinyASR. Devuelve `undefined` si no existe modelo para ese idioma.
 */
export function resolveTinyAsrTargetForLid(
  lidLang: string,
): { pack: TinyAsrModelPack; langCode: string } | undefined {
  const trimmed = lidLang.trim();
  if (!trimmed || trimmed === "other") return undefined;
  const mapped = LID_CODE_OVERRIDES[trimmed] ?? trimmed;
  const pack = findTinyAsrModelPackForLanguage(mapped);
  if (!pack) return undefined;
  const langCode = pack.langs.find((l) => l.toLowerCase() === mapped.toLowerCase()) ?? mapped;
  return { pack, langCode };
}

export function normalizeSunsamVoiceConfig(raw: unknown): SunsamVoiceConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ...SUNSAM_VOICE_DEFAULT_CONFIG };
  }
  const record = raw as Record<string, unknown>;
  const mode: SunsamVoiceLanguageMode =
    record.mode === "ui" || record.mode === "auto" || record.mode === "manual"
      ? record.mode
      : "ui";
  const rawLang = typeof record.language === "string" ? record.language.trim() : "";
  const baseLang = rawLang.replaceAll("_", "-").toLowerCase().split("-")[0] ?? "";
  const isKnownLang = Boolean(
    rawLang &&
      (findTinyAsrModelPackForLanguage(rawLang) ||
        TINYASR_UI_LOCALE_TO_LANG[rawLang] ||
        baseLang === "zh" ||
        findTinyAsrModelPackForLanguage(baseLang)),
  );
  const language = isKnownLang
    ? resolveTinyAsrLanguageForLocale(rawLang)
    : SUNSAM_VOICE_DEFAULT_CONFIG.language;
  return { mode, language };
}

export function getTinyAsrLanguageNativeName(code: string): string {
  const option = TINYASR_LANGUAGE_OPTIONS.find((item) => item.code === code);
  if (option) return option.nativeName;
  return code;
}

/**
 * Determina el idioma y paquete efectivos para una sesión de dictado según la configuración
 * guardada y el idioma actual de la interfaz.
 */
export function resolveEffectiveTinyAsrSession(
  config: SunsamVoiceConfig,
  uiLocaleOrLang: string | undefined,
): { langCode: string; pack: TinyAsrModelPack; autoDetect: boolean } {
  const fallbackPack = TINYASR_MODEL_PACKS[0]!;
  if (config.mode === "manual") {
    const langCode = resolveTinyAsrLanguageForLocale(config.language);
    return {
      langCode,
      pack: findTinyAsrModelPackForLanguage(langCode) ?? fallbackPack,
      autoDetect: false,
    };
  }
  const uiLang = resolveTinyAsrLanguageForLocale(uiLocaleOrLang);
  return {
    langCode: uiLang,
    pack: findTinyAsrModelPackForLanguage(uiLang) ?? fallbackPack,
    autoDetect: config.mode === "auto",
  };
}
